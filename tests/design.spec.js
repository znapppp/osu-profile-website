// @ts-check
const { test, expect } = require('./fixture');

const box = async (locator) => {
    const b = await locator.boundingBox();
    if (!b) throw new Error('element has no box');
    return b;
};

test.describe('overlay video when the browser refuses autoplay', () => {
    test.use({
        configPatch: `
            SITE_CONFIG.overlays.items[0].previewVideo = 'picture/overlay/vdo/preview_vdo.mp4';
            SITE_CONFIG.overlays.items[0].previewImg = 'picture/overlay/preview_poster.webp';
        `,
    });
    const blockAutoplay = (page) => page.addInitScript(() => {
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function () {
            return navigator.userActivation.isActive
                ? play.call(this)
                : Promise.reject(new DOMException('blocked', 'NotAllowedError'));
        };
    });

    test('shows the poster with a play button that starts it', async ({ page }) => {
        await blockAutoplay(page);
        await page.goto('/#overlays');
        const video = page.locator('#overlay-preview-video-0');
        await expect(video).toHaveAttribute('poster', /preview_poster/);
        const play = page.getByRole('button', { name: 'Play video: Fixture Overlay' });
        await play.click();
        await expect(play).toBeHidden();
        expect(await video.evaluate((v) => v instanceof HTMLVideoElement && !v.paused)).toBe(true);
    });

    test('has no play button while it plays by itself', async ({ page }) => {
        await page.goto('/#overlays');
        await expect.poll(() => page.locator('#overlay-preview-video-0').evaluate((v) => v instanceof HTMLVideoElement && v.currentTime > 0)).toBe(true);
        await expect(page.locator('[data-play-video]')).toBeHidden();
    });
});

test.describe('long driver name', () => {
    test.use({ configPatch: `SITE_CONFIG.tablet.driverName = 'OpenTabletDriver v0.6.7';` });

    test('never breaks in the middle of a word', async ({ page }) => {
        await page.goto('/');
        // Without the web font the icon shows as its long ligature name; give it the real icon's size
        await page.addStyleTag({ content: '.material-symbols-outlined { width: 16px; flex: none; overflow: hidden; }' });
        for (const width of [320, 390, 640, 768, 820, 880, 1023, 1024, 1280]) {
            await page.setViewportSize({ width, height: 900 });
            const lines = await page.locator('#tablet-driver').evaluate((el) => {
                const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode();
                const range = document.createRange();
                if (!text) return 0;
                range.setStart(text, 0);
                range.setEnd(text, 'OpenTabletDriver'.length);
                return range.getClientRects().length;
            });
            expect(lines, `at ${width}px`).toBe(1);
        }
    });
});

test('the arrow after a numeric value sits level with its unit', async ({ page }) => {
    await page.goto('/');
    const firmware = page.locator('#tablet-firmware');
    const arrow = await box(firmware.locator('.material-symbols-outlined'));
    const unit = await box(firmware.locator('.spec-number + span'));
    expect(Math.abs(arrow.y + arrow.height / 2 - unit.y - unit.height / 2)).toBeLessThanOrEqual(4);
});

test('on a phone the full size view is clearly larger than the page and starts centred', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone layout');
    await page.goto('/');
    const image = page.locator('#tablet-img');
    await image.scrollIntoViewIfNeeded();
    const inline = await box(image);
    await image.tap();
    await expect(page.getByText('Swipe to see the rest')).toBeVisible();
    const view = await page.locator('#lightbox-viewport').evaluate((el) => ({
        content: el.scrollWidth, shown: el.clientWidth, left: el.scrollLeft,
    }));
    expect(view.content).toBeGreaterThan(inline.width * 1.8);
    expect(Math.abs(view.left - (view.content - view.shown) / 2)).toBeLessThan(2);
});

test('skin card controls sit under the screenshot, not on it', async ({ page }) => {
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto('/');
        const card = page.locator('.skin-card').first();
        await card.scrollIntoViewIfNeeded();
        const media = await box(card.locator('.skin-card-media'));
        const next = await box(card.locator('[data-slide-step="1"]'));
        const download = await box(card.locator('.btn-secondary'));
        expect(next.y, `at ${width}px`).toBeGreaterThanOrEqual(media.y + media.height);
        expect(download.x + download.width, `at ${width}px`).toBeLessThanOrEqual(media.x + media.width);
    }
});

test('header and footer line up with the page content on both sides', async ({ page, isMobile }) => {
    await page.goto('/');
    const rule = await box(page.locator('#hardware .section-rule'));
    const avatar = await box(page.locator('#header-avatar'));
    expect(Math.abs(avatar.x - rule.x)).toBeLessThanOrEqual(1);
    if (isMobile) {
        const menu = await box(page.locator('#mobile-menu-toggle'));
        expect(Math.abs(menu.x + menu.width - rule.x - rule.width)).toBeLessThanOrEqual(1);
    } else {
        const right = await page.locator('#footer-tiktok').evaluate((el) =>
            el.getBoundingClientRect().right - parseFloat(getComputedStyle(el).paddingRight));
        expect(Math.abs(right - rule.x - rule.width)).toBeLessThanOrEqual(1);
    }
});

test('the bright hero crosses stay clear of the wordmark', async ({ page }) => {
    for (const [width, height] of [[390, 844], [768, 1024], [1024, 768], [1366, 650], [1440, 900], [1920, 1080]]) {
        await page.setViewportSize({ width, height });
        await page.goto('/');
        await page.addStyleTag({ content: '*, *::before { animation: none !important; }' });
        const overlapping = await page.evaluate(() => {
            const letters = Array.from(document.querySelectorAll('.wordmark-reveal g')).map((g) => g.getBoundingClientRect());
            return Array.from(document.querySelectorAll('.hero-cluster use'))
                .filter((use) => Number(use.getAttribute('opacity') || 0) > 0.5)
                .filter((use) => {
                    const a = use.getBoundingClientRect();
                    return a.width && letters.some((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top);
                })
                .map((use) => use.getAttribute('transform'));
        });
        expect(overlapping, `at ${width}x${height}`).toEqual([]);
    }
});
