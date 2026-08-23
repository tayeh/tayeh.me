// ---------------------------------------------------------------------------
// Theme management
// ---------------------------------------------------------------------------
const themes = ['default', 'light', 'matrix', 'retro'];
let currentThemeIndex = 0;

// Theme-colour keeps the mobile browser chrome in step with the page.
const themeColors = {
    default: '#0d1017',
    light: '#eceff4',
    matrix: '#050805',
    retro: '#0a0a0a'
};

function applyTheme(name) {
    document.body.setAttribute('data-theme', name);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && themeColors[name]) meta.setAttribute('content', themeColors[name]);
}

function updateThemeLabel() {
    const btn = document.querySelector('.theme-toggle');
    if (btn) btn.textContent = `$ theme --${themes[(currentThemeIndex + 1) % themes.length]}`;
}

function cycleTheme() {
    currentThemeIndex = (currentThemeIndex + 1) % themes.length;
    applyTheme(themes[currentThemeIndex]);
    updateThemeLabel();
    try {
        localStorage.setItem('terminal-theme', themes[currentThemeIndex]);
    } catch (e) { /* storage blocked — theme is still applied for this visit */ }
}

try {
    const savedTheme = localStorage.getItem('terminal-theme');
    if (savedTheme && themes.includes(savedTheme)) {
        currentThemeIndex = themes.indexOf(savedTheme);
        applyTheme(savedTheme);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        // No stored choice — follow the OS rather than forcing dark on everyone.
        currentThemeIndex = themes.indexOf('light');
        applyTheme('light');
    }
} catch (e) { /* storage blocked */ }

// ---------------------------------------------------------------------------
// Motion preference
// ---------------------------------------------------------------------------
const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------
// Smooth scrolling
// ---------------------------------------------------------------------------
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        history.replaceState(null, '', href);
    });
});

// ---------------------------------------------------------------------------
// Nav scrollspy — highlight the section currently in view
// ---------------------------------------------------------------------------
const navLinks = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));
const navTargets = navLinks
    .map(link => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter(entry => entry.section);

if (navTargets.length && 'IntersectionObserver' in window) {
    const visible = new Set();

    const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                visible.add(entry.target);
            } else {
                visible.delete(entry.target);
            }
        });

        // The topmost visible section wins.
        const active = navTargets
            .filter(entry => visible.has(entry.section))
            .sort((a, b) =>
                a.section.getBoundingClientRect().top - b.section.getBoundingClientRect().top)[0];

        navLinks.forEach(link => link.classList.remove('active'));
        if (active) active.link.classList.add('active');
    }, { rootMargin: '-20% 0px -60% 0px', threshold: 0 });

    navTargets.forEach(entry => spy.observe(entry.section));
}

// ---------------------------------------------------------------------------
// Terminal window buttons
// ---------------------------------------------------------------------------
const redBtn = document.querySelector('.terminal-button.red');
const yellowBtn = document.querySelector('.terminal-button.yellow');
const greenBtn = document.querySelector('.terminal-button.green');

if (redBtn) {
    redBtn.addEventListener('click', () => {
        const container = document.querySelector('.terminal-container');
        if (!container) return;
        // Playful "shutdown" instead of a blocking dialog window.close() can't honour.
        container.style.transition = 'transform 0.35s ease, opacity 0.35s ease';
        container.style.transform = 'scale(0.98)';
        container.style.opacity = '0.15';
        setTimeout(() => {
            container.style.transform = 'scale(1)';
            container.style.opacity = '1';
        }, 450);
    });
}

if (yellowBtn) {
    yellowBtn.addEventListener('click', () => {
        const container = document.querySelector('.terminal-container');
        if (!container) return;
        container.style.transform = 'scale(0.9)';
        container.style.filter = 'brightness(0.8)';
        setTimeout(() => {
            container.style.transform = 'scale(1)';
            container.style.filter = 'brightness(1)';
        }, 300);
    });
}

if (greenBtn) {
    greenBtn.addEventListener('click', () => {
        const doc = document.documentElement;
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
        } else if (doc.requestFullscreen) {
            doc.requestFullscreen().catch(() => {});
        }
    });
}

// ---------------------------------------------------------------------------
// Scroll-driven reveal
// Sections animate as they enter the viewport instead of all firing on load,
// so nothing below the fold plays its animation to an empty room.
// ---------------------------------------------------------------------------
const revealables = Array.from(document.querySelectorAll('.reveal'));

function revealAll() {
    revealables.forEach(el => el.classList.add('is-visible'));
}

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealAll();
} else {
    const revealObserver = new IntersectionObserver((entries, obs) => {
        // Stagger only within a single batch, so a fast scroll never queues a long wait.
        entries
            .filter(entry => entry.isIntersecting)
            .forEach((entry, i) => {
                entry.target.style.setProperty('--reveal-delay', `${Math.min(i, 4) * 70}ms`);
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    revealables.forEach(el => revealObserver.observe(el));

    // Safety net: anything still hidden after load gets shown regardless.
    window.addEventListener('load', () => {
        setTimeout(() => {
            revealables.forEach(el => {
                const r = el.getBoundingClientRect();
                if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-visible');
            });
        }, 100);
    });
}

// Printing must never capture a half-revealed page.
window.addEventListener('beforeprint', revealAll);

// ---------------------------------------------------------------------------
// Typing effect for the trailing prompt
// ---------------------------------------------------------------------------
document.querySelectorAll('.command:not(.no-cursor)').forEach((cmd, index) => {
    const text = cmd.textContent;
    if (prefersReducedMotion) return;

    cmd.textContent = '';
    setTimeout(() => {
        let i = 0;
        const typeInterval = setInterval(() => {
            if (i < text.length) {
                cmd.textContent += text[i];
                i++;
            } else {
                clearInterval(typeInterval);
            }
        }, 120);
    }, index * 500);
});

// ---------------------------------------------------------------------------
// Mobile navigation
// ---------------------------------------------------------------------------
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

function setNav(open) {
    if (!navToggle || !navMenu) return;
    navMenu.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close section navigation' : 'Open section navigation');
}

if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    // Tapping a destination should dismiss the panel.
    navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setNav(false)));

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') setNav(false);
    });

    document.addEventListener('click', e => {
        if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) setNav(false);
    });
}

// ---------------------------------------------------------------------------
// Resume — the print stylesheet renders this page as a light-theme CV,
// so "save resume.pdf" is just print with everything revealed first.
// ---------------------------------------------------------------------------
function downloadResume() {
    revealAll();
    setNav(false);
    // Let the reveal paint before the print snapshot is taken.
    setTimeout(() => window.print(), 60);
}

// ---------------------------------------------------------------------------
// Copy to clipboard
// ---------------------------------------------------------------------------
function copyToClipboard(text, button) {
    const done = () => {
        button.textContent = 'copied!';
        button.classList.add('copied');
        setTimeout(() => {
            button.textContent = 'copy';
            button.classList.remove('copied');
        }, 2000);
    };

    const fail = () => {
        button.textContent = 'failed';
        setTimeout(() => { button.textContent = 'copy'; }, 2000);
    };

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(fail);
        return;
    }

    // Fallback for insecure contexts / older browsers.
    const scratch = document.createElement('textarea');
    scratch.value = text;
    scratch.setAttribute('readonly', '');
    scratch.style.position = 'fixed';
    scratch.style.opacity = '0';
    document.body.appendChild(scratch);
    scratch.select();
    try {
        document.execCommand('copy') ? done() : fail();
    } catch (e) {
        fail();
    }
    document.body.removeChild(scratch);
}

// ---------------------------------------------------------------------------
// Keyboard shortcut: press "t" to cycle themes
// ---------------------------------------------------------------------------
document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 't' || e.key === 'T') cycleTheme();
});

updateThemeLabel();
