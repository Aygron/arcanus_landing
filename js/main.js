// Arcanus Online - Main Client Script (strict CSP compatible, zero forced reflows)
(function () {
    'use strict';

    // Activate non-blocking external stylesheets (Font Awesome) in next frame to avoid long main-thread task
    requestAnimationFrame(() => {
        document.querySelectorAll('link[data-async-css]').forEach((link) => {
            link.media = 'all';
        });
    });

    // Los enlaces viejos (/#noticia-4) abrían una ventana en la portada; ahora cada noticia tiene su página
    function openNewsFromHash() {
        const match = window.location.hash.match(/^#noticia-(\d+)$/);
        if (match) window.location.replace('/noticias/' + match[1] + '.html');
    }

    // --- FAQ Accordion (event delegation + aria-expanded) ---

    function toggleFAQ(button) {
        const faqItem = button.closest('.faq-item');
        if (!faqItem) return;
        const container = faqItem.parentElement || document;
        const allItems = container.querySelectorAll('.faq-item');

        allItems.forEach((item) => {
            if (item !== faqItem) {
                item.classList.remove('active');
                const otherBtn = item.querySelector('.faq-question');
                if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            }
        });

        const isActive = faqItem.classList.toggle('active');
        button.setAttribute('aria-expanded', String(isActive));
    }

    // --- Header height CSS var via ResizeObserver (zero forced reflow) ---

    function observeHeaderHeight() {
        const header = document.querySelector('header');
        if (!header) return;

        let lastHeight = 0;
        const applyHeight = (height) => {
            const rounded = Math.round(height);
            if (rounded > 0 && rounded !== lastHeight) {
                lastHeight = rounded;
                document.documentElement.style.setProperty('--header-height', rounded + 'px');
            }
        };

        if (typeof ResizeObserver === 'function') {
            const ro = new ResizeObserver((entries) => {
                for (const entry of entries) {
                    const box = entry.borderBoxSize && entry.borderBoxSize[0];
                    applyHeight(box ? box.blockSize : entry.contentRect.height);
                }
            });
            ro.observe(header);
        } else {
            const measure = () => requestAnimationFrame(() => applyHeight(header.getBoundingClientRect().height));
            measure();
            window.addEventListener('resize', measure, { passive: true });
        }
    }

    // --- Lightbox ---

    let slideIndex = 1;

    function showSlides(n) {
        const slides = document.getElementsByClassName('mySlides');
        if (slides.length === 0) return;
        if (n > slides.length) slideIndex = 1;
        else if (n < 1) slideIndex = slides.length;
        else slideIndex = n;

        for (let i = 0; i < slides.length; i++) {
            slides[i].style.display = 'none';
        }
        slides[slideIndex - 1].style.display = 'block';
    }

    function openLightbox(index) {
        const lightbox = document.getElementById('myLightbox');
        if (!lightbox) return;
        if (index) showSlides(Number(index));
        else showSlides(slideIndex);
        lightbox.style.display = 'block';
        document.body.style.overflow = 'hidden';
        lightbox.focus();
    }

    function closeLightbox() {
        const lightbox = document.getElementById('myLightbox');
        if (!lightbox) return;
        lightbox.style.display = 'none';
        document.body.style.overflow = '';
    }

    // --- Estado del servidor de juego ---

    const ESTADO_CADA_MS = 60 * 1000;

    function initEstado() {
        const el = document.getElementById('estado');
        if (!el) return;

        function actualizar() {
            if (document.hidden) return;
            fetch('/api/estado')
                .then((res) => (res.ok ? res.json() : Promise.reject(new Error('HTTP ' + res.status))))
                .then((data) => {
                    let texto = '';
                    if (data.estado === 'offline') {
                        texto = 'Servidor offline';
                    } else if (data.estado === 'online') {
                        texto = 'Servidor online';
                        if (data.jugadores > 0) {
                            texto += data.jugadores === 1 ? ': 1 jugador conectado' : ': ' + data.jugadores + ' jugadores conectados';
                        }
                    }
                    el.hidden = !texto;
                    if (el.textContent !== texto) el.textContent = texto;
                    el.classList.toggle('estado-offline', data.estado === 'offline');
                })
                .catch(() => { el.hidden = true; });
        }

        actualizar();
        setInterval(actualizar, ESTADO_CADA_MS);
        document.addEventListener('visibilitychange', actualizar);
    }

    // --- Buscador de la wiki ---

    function initWikiSearch() {
        const input = document.getElementById('wiki-buscar');
        if (!input) return;
        const normalizar = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const items = [...document.querySelectorAll('[data-buscar]')].map((el) => ({ el, texto: normalizar(el.dataset.buscar) }));

        input.addEventListener('input', () => {
            const palabras = normalizar(input.value).split(/\s+/).filter(Boolean);
            items.forEach(({ el, texto }) => { el.hidden = !palabras.every((p) => texto.includes(p)); });
            document.querySelectorAll('.wiki-categoria').forEach((c) => { c.hidden = !c.querySelector('li:not([hidden])'); });
            document.getElementById('wiki-nada').hidden = items.some(({ el }) => !el.hidden);
        });
    }

    // --- Bootstrap ---

    function init() {
        observeHeaderHeight();
        initEstado();
        initWikiSearch();

        openNewsFromHash();
        window.addEventListener('hashchange', openNewsFromHash);

        // Delegated click handlers (FAQ, copy link, Lightbox)
        document.addEventListener('click', function (e) {
            const faqBtn = e.target.closest('.faq-question');
            if (faqBtn) {
                toggleFAQ(faqBtn);
                return;
            }

            const copyBtn = e.target.closest('[data-copiar]');
            if (copyBtn) {
                navigator.clipboard.writeText(copyBtn.dataset.copiar)
                    .then(() => { copyBtn.textContent = '¡Enlace copiado!'; })
                    .catch(() => { window.prompt('Copiá el enlace:', copyBtn.dataset.copiar); });
                return;
            }

            const shotBtn = e.target.closest('[data-lightbox-index]');
            if (shotBtn) {
                openLightbox(shotBtn.dataset.lightboxIndex);
                return;
            }

            if (e.target.closest('[data-lightbox-close]')) {
                closeLightbox();
                return;
            }

            const stepBtn = e.target.closest('[data-lightbox-step]');
            if (stepBtn) {
                showSlides(slideIndex + Number(stepBtn.dataset.lightboxStep));
                return;
            }

            const lightbox = document.getElementById('myLightbox');
            if (lightbox && e.target === lightbox) {
                closeLightbox();
            }
        });

        // Keyboard support for lightbox
        document.addEventListener('keydown', function (e) {
            const lightbox = document.getElementById('myLightbox');

            if (e.key === 'Escape' && lightbox && lightbox.style.display === 'block') {
                closeLightbox();
            }

            if (lightbox && lightbox.style.display === 'block') {
                if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                    e.preventDefault();
                }
                if (e.key === 'ArrowLeft') {
                    showSlides(slideIndex - 1);
                } else if (e.key === 'ArrowRight') {
                    showSlides(slideIndex + 1);
                }
            }
        });

        // Smooth Scroll for in-page anchor links
        document.querySelectorAll('a[href^="#"], a[href^="/#"]').forEach((anchor) => {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (!href || href === '#') return;
                const isHome = window.location.pathname === '/' || window.location.pathname.endsWith('/index.html');
                if (href.startsWith('/#') && !isHome) return;

                const hash = href.startsWith('/#') ? href.slice(1) : href;
                const target = document.querySelector(hash);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        // Mobile menu hamburger
        const menuToggle = document.querySelector('.menu-toggle');
        const mainMenu = document.getElementById('main-menu');
        if (menuToggle && mainMenu) {
            const icon = menuToggle.querySelector('i');

            function updateMenuState(isOpen) {
                menuToggle.setAttribute('aria-expanded', String(isOpen));
                menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
                if (icon) {
                    icon.classList.toggle('fa-bars', !isOpen);
                    icon.classList.toggle('fa-xmark', isOpen);
                }
            }

            menuToggle.addEventListener('click', function () {
                const isOpen = mainMenu.classList.toggle('nav-open');
                updateMenuState(isOpen);
            });

            mainMenu.querySelectorAll('a').forEach((link) => {
                link.addEventListener('click', function () {
                    mainMenu.classList.remove('nav-open');
                    updateMenuState(false);
                });
            });

            document.addEventListener('click', function (e) {
                if (!mainMenu.classList.contains('nav-open')) return;
                if (!mainMenu.contains(e.target) && !menuToggle.contains(e.target)) {
                    mainMenu.classList.remove('nav-open');
                    updateMenuState(false);
                }
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
