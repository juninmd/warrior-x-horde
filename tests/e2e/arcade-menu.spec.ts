import { test, expect, Page } from '@playwright/test';

const isNoise = (text: string) => /ERR_CERT|ERR_NAME|ERR_INTERNET|Failed to load resource/.test(text);

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !isNoise(msg.text())) errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

async function expectCleanMenu(page: Page) {
  await expect(page.locator('#arcade-menu')).toBeVisible();
  await expect(page.locator('.game-card')).toHaveCount(3);
  await expect(page.locator('#arcade-back-btn')).toBeHidden();
  expect(await page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    styles: document.querySelectorAll('style[data-arcade-style]').length,
    view: document.documentElement.dataset.arcadeView,
  }))).toEqual({ canvases: 0, styles: 0, view: 'menu' });
}

async function openFromMenu(page: Page, id: string) {
  await page.locator(`.game-card[data-game="${id}"]`).click();
  await expect(page.locator('#arcade-game-root')).toHaveAttribute('data-game', id);
  await expect(page.locator('#arcade-back-btn')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-arcade-game', id);
}

test.describe('Unified arcade menu', () => {
  test('root route renders the game chooser with all three games', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await expect(page.locator('.arcade-title')).toContainText('ESCOLHA SUA ARENA');
    await expect(page.locator('.game-card[data-game="warrior-x-horde"]')).toContainText('Warrior x Horde');
    await expect(page.locator('.game-card[data-game="tower-defense"]')).toContainText('Tower Defense');
    await expect(page.locator('.game-card[data-game="agar"]')).toContainText('Agar');
    await expectCleanMenu(page);
    expect(errors).toEqual([]);
  });

  test('opens each game from the menu, returns cleanly and avoids ghost input', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');

    // Warrior x Horde
    await openFromMenu(page, 'warrior-x-horde');
    await expect(page.locator('#startScreen')).toBeVisible();
    await page.locator('#startBtnOverlay').click();
    await page.waitForFunction(() => (window as any).__wxh?.isStarted(), null, { timeout: 15000 });
    await page.locator('#arcade-back-btn').click();
    await expectCleanMenu(page);
    expect(await page.evaluate(() => '__wxh' in window)).toBe(false);
    await page.keyboard.press('Space');

    // Tower Defense (Neon Defense)
    await openFromMenu(page, 'tower-defense');
    await expect(page.getByRole('heading', { name: 'NEON DEFENSE' })).toBeVisible();
    await page.getByRole('button', { name: /INICIAR DEFESA/i }).click();
    await expect(page.locator('canvas').first()).toBeVisible();
    await page.locator('#arcade-back-btn').click();
    await expectCleanMenu(page);

    // Agar (Kernel.io / Neon-Phage)
    await openFromMenu(page, 'agar');
    await expect(page.locator('#start-screen')).toBeVisible();
    await page.locator('#start-btn').click();
    await page.waitForFunction(() => (window as any).game?.gameRunning === true, null, { timeout: 10000 });
    await page.locator('#arcade-back-btn').click();
    await expectCleanMenu(page);
    expect(await page.evaluate(() => ({ game: 'game' in window, body: document.body.className })))
      .toEqual({ game: false, body: '' });
    await page.keyboard.press('Space');

    expect(errors).toEqual([]);
  });

  test('switching between games cancels the previous game loop', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await openFromMenu(page, 'tower-defense');
    await page.getByRole('button', { name: /INICIAR DEFESA/i }).click();
    await page.waitForTimeout(300);

    await page.evaluate(() => {
      const original = window.requestAnimationFrame.bind(window);
      (window as any).__rafCount = 0;
      window.requestAnimationFrame = (cb: FrameRequestCallback) => {
        (window as any).__rafCount++;
        return original(cb);
      };
    });

    // Leave Tower Defense and enter Agar directly through history.
    await page.locator('#arcade-back-btn').click();
    await expectCleanMenu(page);
    const afterLeave = await page.evaluate(() => (window as any).__rafCount as number);
    await page.waitForTimeout(350);
    expect(await page.evaluate(() => (window as any).__rafCount as number)).toBe(afterLeave);

    await openFromMenu(page, 'agar');
    await expect(page.locator('#start-screen')).toBeVisible();
    await page.locator('#arcade-back-btn').click();
    await expectCleanMenu(page);
    expect(errors).toEqual([]);
  });

  test('deep links support hash and query while root stays on the menu', async ({ page }) => {
    await page.goto('/?game=tower-defense');
    await expect(page.locator('.game-card')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'NEON DEFENSE' })).toBeVisible();
    await expect(page.locator('#arcade-back-btn')).toBeVisible();

    await page.locator('#arcade-back-btn').click();
    await expectCleanMenu(page);

    await page.goto('/#agar');
    await expect(page.locator('#start-screen')).toBeVisible();
    await page.locator('#arcade-back-btn').click();
    await expectCleanMenu(page);
  });

  test('menu layout fits desktop and mobile viewports', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.locator('.game-card')).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.game-card')).toHaveCount(3);
    expect(await page.evaluate(() => ({
      fitsWidth: document.documentElement.scrollWidth <= window.innerWidth,
      fitsHeight: document.documentElement.scrollHeight <= window.innerHeight + 1,
    }))).toEqual({ fitsWidth: true, fitsHeight: true });
  });
});
