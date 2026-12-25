import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { injectPrecache } from '../sw-precache';

const SOURCE = readFileSync('public/sw.js', 'utf8');
const ORIGIN = 'https://example.test';

class FakeCache {
  store = new Map<string, Response>();
  match = async (key: string) => this.store.get(new URL(key, ORIGIN).href)?.clone();
  put = async (key: string, res: Response) => { this.store.set(new URL(key, ORIGIN).href, res); };
  requested: { url: string; cache?: string }[] = [];
  addAll = async (files: { url: string; cache?: string }[]) => {
    this.requested.push(...files);
    for (const { url } of files) await this.put(url, new Response(`cached ${url}`));
  };
}

function loadWorker(network: (url: string) => Promise<Response>, source = SOURCE) {
  const caches = new Map<string, FakeCache>();
  const handlers: Record<string, (e: any) => void> = {};
  const open = async (name: string) => { if (!caches.has(name)) caches.set(name, new FakeCache()); return caches.get(name)!; };
  const fetch = vi.fn(async (req: string | { url: string }) => network(typeof req === 'string' ? req : req.url));
  const self = {
    location: { origin: ORIGIN },
    clients: { claim: vi.fn() },
    addEventListener: (type: string, fn: (e: any) => void) => { handlers[type] = fn; },
  };
  const cacheStorage = {
    open,
    keys: async () => [...caches.keys()],
    delete: async (k: string) => caches.delete(k),
    match: async (k: string, { cacheName }: { cacheName: string }) => (await open(cacheName)).match(k),
  };
  class FakeRequest { cache?: string; constructor(public url: string, init: { cache?: string }) { this.cache = init.cache; } }
  new Function('self', 'caches', 'fetch', 'Request', source)(self, cacheStorage, fetch, FakeRequest);
  const run = async (type: string) => { let p; handlers[type]({ waitUntil: (x: Promise<unknown>) => { p = x; } }); await p; };
  const request = async (path: string, { range, mode = 'no-cors', method = 'GET' }: { range?: string; mode?: string; method?: string } = {}) => {
    let p: Promise<Response> | undefined;
    const headers = new Headers(range ? { range } : {});
    handlers.fetch({ request: { url: new URL(path, ORIGIN).href, method, mode, headers }, respondWith: (x: Promise<Response>) => { p = x; } });
    return p;
  };
  return { caches, open, fetch, run, request };
}

const basic = (body: BodyInit, init?: ResponseInit) => {
  const res = new Response(body, init);
  Object.defineProperty(res, 'type', { value: 'basic' });
  return res;
};
const offline = async () => { throw new TypeError('offline'); };

describe('service worker', () => {
  it.each([
    ['bytes=0-3', 206, '0123', 'bytes 0-3/10'],
    ['bytes=4-', 206, '456789', 'bytes 4-9/10'],
    ['bytes=-2', 206, '89', 'bytes 8-9/10'],
    ['bytes=8-99', 206, '89', 'bytes 8-9/10'],
    ['bytes=10-', 416, '', 'bytes */10'],
    ['items=0-3', 200, '0123456789', null],
  ])('answers the audio range %s with %i', async (range, status, body, contentRange) => {
    const sw = loadWorker(async () => basic('0123456789', { headers: { 'Content-Type': 'audio/mpeg' } }));
    const res = (await sw.request('/audio/music.mp3', { range }))!;
    expect(res.status).toBe(status);
    expect(await res.text()).toBe(body);
    expect(res.headers.get('Content-Range')).toBe(contentRange);
  });

  it('downloads a song once and replays it offline', async () => {
    let online = true;
    const sw = loadWorker(async () => (online ? basic('song') : offline()));
    await sw.request('/audio/music.mp3', { range: 'bytes=0-' });
    online = false;
    const res = (await sw.request('/audio/music.mp3', { range: 'bytes=0-1' }))!;
    expect(await res.text()).toBe('so');
    expect(sw.fetch).toHaveBeenCalledTimes(1);
  });

  it('does not keep failed responses', async () => {
    const sw = loadWorker(async () => basic('nope', { status: 404 }));
    expect((await sw.request('/assets/old.js'))!.status).toBe(404);
    await sw.request('/assets/old.js');
    expect(sw.fetch).toHaveBeenCalledTimes(2);
  });

  it('opens the page from the network, and from the cache when offline', async () => {
    let online = true;
    const sw = loadWorker(async () => (online ? basic('new page') : offline()));
    await sw.run('install');
    expect(await (await sw.request('/', { mode: 'navigate' }))!.text()).toBe('new page');
    online = false;
    expect(await (await sw.request('/?game=agar', { mode: 'navigate' }))!.text()).toBe('cached ./');
  });

  it('removes only its own old caches, not the ones of other sites on the same origin', async () => {
    const sw = loadWorker(offline);
    await sw.open('crowd-runner-v4');
    await sw.open('another-project-v1');
    await sw.run('install');
    await sw.run('activate');
    expect([...sw.caches.keys()].sort()).toEqual(['another-project-v1', 'crowd-runner-dev']);
  });

  it('asks the server again when it fills the cache, so an old page is never stored with new files', async () => {
    const sw = loadWorker(offline);
    await sw.run('install');
    expect(sw.caches.get('crowd-runner-dev')!.requested).toEqual([{ url: './', cache: 'no-cache' }]);
  });

  it('does not store the polling of the multiplayer relay', async () => {
    const sw = loadWorker(async () => basic('0{"sid":"a"}'));
    expect(await sw.request('/socket.io/?EIO=4&transport=polling&t=abc')).toBeUndefined();
    expect(sw.caches.size).toBe(0);
  });

  it('leaves other origins and non-GET requests alone', async () => {
    const sw = loadWorker(offline);
    expect(await sw.request('https://fonts.example/font.woff2')).toBeUndefined();
    expect(await sw.request('/score', { method: 'POST' })).toBeUndefined();
  });
});

describe('precache list', () => {
  let dir: string;
  const write = (file: string, body: string) => writeFileSync(join(dir, file), body);
  const version = () => /VERSION = '(\w+)'/.exec(readFileSync(join(dir, 'sw.js'), 'utf8'))![1];

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'sw-'));
    for (const d of ['assets', 'audio', 'sprites']) mkdirSync(join(dir, d));
    write('sw.js', SOURCE); write('index.html', '<html>'); write('assets/index-abc.js', 'a');
    write('assets/index-abc.js.map', '{}'); write('audio/music.mp3', 'm'); write('sprites/hero.png', 'h');
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('lists the published files, without audio, maps or the worker itself', () => {
    expect(injectPrecache(dir)).toEqual(['assets/index-abc.js', 'sprites/hero.png']);
    expect(readFileSync(join(dir, 'sw.js'), 'utf8')).toContain('const PRECACHE = ["./assets/index-abc.js","./sprites/hero.png"];');
  });

  it('changes the version when any file changes, even with the same name', () => {
    injectPrecache(dir);
    const first = version();
    write('sw.js', SOURCE);
    injectPrecache(dir);
    expect(version()).toBe(first);
    write('sw.js', SOURCE); write('sprites/hero.png', 'other');
    injectPrecache(dir);
    expect(version()).not.toBe(first);
  });

  it('fails the build when the placeholders are gone', () => {
    write('sw.js', SOURCE.replace('const PRECACHE = [];', 'const PRECACHE = [ ];'));
    expect(() => injectPrecache(dir)).toThrow(/placeholders/);
  });
});
