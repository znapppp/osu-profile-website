// @ts-check
const { test, expect } = require('./fixture');

const sectionTop = (page, id) =>
    page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top));

test.describe('opening a #section link', () => {
    /** Holds back the load event, the way a slow web font does, until the returned function is called. */
    const holdLoad = async (page) => {
        /** @type {() => void} */
        let release = () => {};
        const held = new Promise((resolve) => { release = () => resolve(undefined); });
        await page.route('**/favicon.svg?hold', async (route) => {
            await held;
            await route.abort();
        });
        await page.addInitScript(() => {
            document.addEventListener('DOMContentLoaded', () => {
                const img = document.createElement('img');
                img.src = 'favicon.svg?hold';
                document.body.append(img);
            });
        });
        return release;
    };
    /** Content above the section changing height, as a font swap does. */
    const shiftLayout = (page) => page.evaluate(() => {
        document.documentElement.style.overflowAnchor = 'none';
        const gear = document.getElementById('hardware');
        if (gear) gear.style.paddingBottom = '400px';
    });

    test('still lands on the section when the page above it changes height while loading', async ({ page }) => {
        const release = await holdLoad(page);
        await page.goto('/#skins', { waitUntil: 'domcontentloaded' });
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
        await shiftLayout(page);
        release();
        await expect.poll(() => sectionTop(page, 'skins')).toBe(0);
    });

    test('never pulls back a visitor who has started scrolling', async ({ page }) => {
        const release = await holdLoad(page);
        await page.goto('/#skins', { waitUntil: 'domcontentloaded' });
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
        await page.keyboard.press('Shift');
        // Scroll anchoring would nudge the position by itself as sections settle
        await page.evaluate(() => {
            document.documentElement.style.overflowAnchor = 'none';
            window.scrollTo({ top: 100, behavior: 'instant' });
        });
        release();
        await page.waitForLoadState('load');
        await page.waitForTimeout(300);
        expect(await page.evaluate(() => window.scrollY)).toBe(100);
    });
});

test('links inside the page scroll smoothly once it has loaded', async ({ page }) => {
    for (const path of ['/', '/#skins']) {
        await page.goto('about:blank');
        await page.goto(path);
        await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
    }
});

test('tabbing backwards never leaves the focused control under the header', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard');
    await page.goto('/');
    await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' });
    const headerHeight = await page.locator('#site-header').evaluate((el) => el.offsetHeight);
    await page.locator('#footer-tiktok').focus();
    let checked = 0;
    for (let i = 0; i < 60; i++) {
        await page.keyboard.press('Shift+Tab');
        const focused = await page.evaluate(() => {
            const el = document.activeElement;
            return {
                inPage: Boolean(el?.closest('.sheet')),
                top: el ? el.getBoundingClientRect().top : 0,
                name: el?.getAttribute('aria-label') || el?.textContent?.trim(),
            };
        });
        if (!focused.inPage) break;
        checked++;
        expect(focused.top, `${focused.name}`).toBeGreaterThanOrEqual(headerHeight);
    }
    expect(checked).toBeGreaterThan(10);
});

test.describe('mobile menu', () => {
    test.beforeEach(async ({ page, isMobile }) => {
        test.skip(!isMobile, 'mobile menu');
        await page.goto('/');
        await page.locator('#mobile-menu-toggle').tap();
        await expect(page.locator('#mobile-menu')).toBeVisible();
    });

    test('closes with Escape and gives focus back to its button', async ({ page }) => {
        await page.keyboard.press('Escape');
        await expect(page.locator('#mobile-menu')).toBeHidden();
        await expect(page.locator('#mobile-menu-toggle')).toHaveAttribute('aria-expanded', 'false');
        await expect(page.locator('#mobile-menu-toggle')).toBeFocused();
    });

    test('closes when tapping outside it, and its button still toggles it', async ({ page }) => {
        await page.touchscreen.tap(200, 700);
        await expect(page.locator('#mobile-menu')).toBeHidden();
        await page.locator('#mobile-menu-toggle').tap();
        await expect(page.locator('#mobile-menu')).toBeVisible();
        await page.locator('#mobile-menu-toggle').tap();
        await expect(page.locator('#mobile-menu')).toBeHidden();
    });
});

test('the featured skin thumbnails stay inside the frame on a 320px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/');
    const gap = await page.locator('.skin-featured').evaluate((frame) => {
        const last = Array.from(frame.querySelectorAll('[data-featured-slide]')).pop();
        return last ? frame.getBoundingClientRect().right - last.getBoundingClientRect().right : -1;
    });
    expect(gap).toBeGreaterThanOrEqual(12);
});

test('the page keeps its h1 for screen readers after the hero is scrolled past', async ({ page }) => {
    await page.goto('/#skins');
    await expect(page.locator('body')).toHaveClass(/hero-past/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('.wordmark-reveal')).toBeHidden();
});

test('button names contain the text shown on them', async ({ page }) => {
    await page.goto('/');
    const mismatched = await page.locator('.btn-primary, .btn-secondary').evaluateAll((buttons) =>
        buttons
            .map((button) => ({
                name: (button.getAttribute('aria-label') || '').toLowerCase(),
                shown: (button.querySelector('span:not([aria-hidden])')?.textContent || '').trim().toLowerCase(),
            }))
            .filter(({ name, shown }) => name && !name.includes(shown))
    );
    expect(mismatched).toEqual([]);
});

test('the Discord buttons show the ID when the browser has no clipboard access', async ({ page }) => {
    /** @type {string[]} */
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
    await page.goto('/');
    for (const id of ['#dock-discord', '#footer-discord']) {
        await page.evaluate(() => { const t = document.getElementById('toast'); if (t) t.textContent = ''; });
        await page.locator(id).click();
        await expect(page.locator('#toast')).toHaveText(/Unable to copy Discord ID: .+/);
    }
    expect(errors).toEqual([]);
});

test('Home clears the #section from the address, and Back returns to it', async ({ page, isMobile }) => {
    await page.goto('/#skins');
    if (isMobile) await page.locator('#mobile-menu-toggle').tap();
    await page.locator('header a[data-path="overview"]:visible').click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    expect(new URL(page.url()).hash).toBe('');
    await page.goBack();
    expect(new URL(page.url()).hash).toBe('#skins');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
});
