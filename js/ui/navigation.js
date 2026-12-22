// @ts-check
import { prefersReducedMotion } from '../utils/dom.js';

// Scroll Reveal Intersection Observer
export function initScrollReveal() {
    const targets = document.querySelectorAll('.scroll-reveal');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
    });

    targets.forEach((el) => observer.observe(el));
}

// Mobile Navigation Drawer Toggle
export function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const menu = document.getElementById('mobile-menu');
    const menuIcon = document.getElementById('mobile-menu-icon');
    if (!toggleBtn || !menu) return;

    const btnEl = toggleBtn;
    const menuEl = menu;

    /**
     * @param {boolean} [forceClose=false]
     */
    function toggleMenu(forceClose = false) {
        const isExpanded = forceClose ? false : menuEl.classList.contains('hidden');
        if (isExpanded) {
            menuEl.classList.remove('hidden');
            menuEl.classList.add('flex');
            btnEl.setAttribute('aria-expanded', 'true');
            if (menuIcon) menuIcon.textContent = 'close';
        } else {
            menuEl.classList.add('hidden');
            menuEl.classList.remove('flex');
            btnEl.setAttribute('aria-expanded', 'false');
            if (menuIcon) menuIcon.textContent = 'menu';
        }
    }

    btnEl.addEventListener('click', () => toggleMenu());

    // Auto-close menu when tapping any link
    menuEl.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => toggleMenu(true));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || menuEl.classList.contains('hidden')) return;
        toggleMenu(true);
        btnEl.focus();
    });

    // Close when pressing anywhere outside the menu; the toggle button handles its own click
    document.addEventListener('pointerdown', (e) => {
        if (menuEl.classList.contains('hidden') || !(e.target instanceof Node)) return;
        if (!menuEl.contains(e.target) && !btnEl.contains(e.target)) toggleMenu(true);
    });

    // Close on resize to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth >= 640 && !menuEl.classList.contains('hidden')) {
            toggleMenu(true);
        }
    }, { passive: true });
}

// A page opened from a #section link jumps there at once, and lines up again as web fonts land and move the section,
// until the page has loaded or the visitor takes over. Smooth scrolling starts only after that: a smooth scroll still
// running while the layout changes keeps heading for the old position and ends up past the heading.
export function initHashLanding() {
    const enableSmoothScroll = () => document.documentElement.classList.add('scroll-smooth');

    const target = document.getElementById(window.location.hash.slice(1));
    // On reload and back/forward the browser restores the visitor's own scroll position
    const [entry] = performance.getEntriesByType('navigation');
    const isRestored = entry instanceof PerformanceNavigationTiming && entry.type !== 'navigate';
    if (!target || isRestored) {
        enableSmoothScroll();
        return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    signal.addEventListener('abort', enableSmoothScroll, { once: true });
    const align = () => {
        if (!signal.aborted) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    };
    const settle = () => {
        document.fonts.ready.then(() => {
            align();
            controller.abort();
        });
    };

    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => {
        window.addEventListener(type, () => controller.abort(), { passive: true, signal });
    });
    document.fonts.addEventListener('loadingdone', align, { signal });
    if (document.readyState === 'complete') settle();
    else window.addEventListener('load', settle, { once: true, signal });
}

// Navigation highlighting with RAF throttling and Home top-scroll handler
export function initNavScroll() {
    document.querySelectorAll('header a[data-path="overview"]').forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            // Drop a leftover #section so a copied or reloaded URL opens at the top
            if (window.location.hash) {
                window.history.pushState(null, '', window.location.pathname + window.location.search);
            }
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion() ? 'instant' : 'smooth',
            });
        });
    });

    const desktopLinks = document.querySelectorAll('header nav:not(#mobile-menu) a[data-path]');
    const mobileLinks = document.querySelectorAll('#mobile-menu a[data-path]');
    const sections = Array.from(desktopLinks)
        .map((a) => document.getElementById(a.getAttribute('data-path') || ''))
        .filter(
            /** @returns {el is HTMLElement} */
            (el) => el instanceof HTMLElement
        );

    /**
     * @param {Element} link
     * @param {boolean} isActive
     */
    const setCurrent = (link, isActive) => {
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    };

    /** @type {string | null} */
    let lastActive = null;
    const update = () => {
        let current = '';

        if (window.scrollY < 300) {
            current = 'overview';
        } else if (Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 20) {
            current = sections[sections.length - 1]?.id || '';
        } else {
            for (let i = sections.length - 1; i >= 0; i--) {
                if (sections[i].getBoundingClientRect().top <= 200) {
                    current = sections[i].id;
                    break;
                }
            }
        }

        // Skip class writes when the active section hasn't changed
        if (current === lastActive) return;
        lastActive = current;

        desktopLinks.forEach((link) => {
            const isActive = link.getAttribute('data-path') === current;
            link.classList.toggle('text-primary', isActive);
            link.classList.toggle('text-on-surface-variant', !isActive);
            setCurrent(link, isActive);
        });

        mobileLinks.forEach((link) => {
            const isActive = link.getAttribute('data-path') === current;
            link.classList.toggle('text-primary', isActive);
            // Active gets the solid fill; others a lighter one on hover, so the two never look alike
            link.classList.toggle('bg-surface-container', isActive);
            link.classList.toggle('hover:bg-surface-container/50', !isActive);
            link.classList.toggle('text-on-surface-variant', !isActive);
            setCurrent(link, isActive);
        });
    };

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                update();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', update, { passive: true });

    // The page can open mid-scroll (a #section link or restored position), so mark the section in view now
    update();
}
