import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface Icon { src: string; sizes: string; type: string; purpose?: string }
const { icons } = JSON.parse(readFileSync('public/manifest.json', 'utf8')) as { icons: Icon[] };
const html = readFileSync('index.html', 'utf8');

/** Width and height live at a fixed place in the PNG header. */
function pngSize(file: string): string {
  const data = readFileSync(file);
  expect(data.subarray(1, 4).toString()).toBe('PNG');
  return `${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`;
}

describe('app icons', () => {
  it.each(icons)('$src ($purpose) really has the size declared in the manifest', ({ src, sizes }) => {
    expect(pngSize(`public/${src}`)).toBe(sizes);
  });

  it('offers what browsers need to install the app', () => {
    const has = (sizes: string, purpose: string) => icons.some(i => i.sizes === sizes && i.purpose === purpose);
    expect([has('192x192', 'any'), has('512x512', 'any'), has('512x512', 'maskable')]).toEqual([true, true, true]);
  });

  it('only links icons that are published, and shares an absolute image address', () => {
    const links = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon)"[^>]*href="([^"]+)"/g)].map(m => m[1]);
    expect(links.length).toBeGreaterThan(1);
    for (const href of links) expect(existsSync(`public/${href}`), href).toBe(true);
    const image = /property="og:image" content="(https:[^"]+)"/.exec(html)![1];
    expect(existsSync(`public/${image.split('/').pop()}`)).toBe(true);
  });
});
