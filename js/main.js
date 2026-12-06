// Arcanus Online - Main Client Script (strict CSP compatible, no inline handlers)
(function () {
    'use strict';

    let noticiasData = [];
    let activeNewsId = null;
    const NEWS_VISIBLE_LIMIT = 3;

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text == null ? '' : String(text);
        return div.innerHTML;
    }

    function formatDate(dateStr) {
        const date = new Date(dateStr + 'T00:00:00');
        if (Number.isNaN(date.getTime())) return String(dateStr || '');
        const now = new Date();
        const diff = now - date;
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (hours >= 0 && hours < 24) return 'hace ' + hours + ' horas';
        if (days >= 0 && days < 7) return 'hace ' + days + ' días';

        const options = { day: 'numeric', month: 'short', year: 'numeric' };
        return date.toLocaleDateString('es-AR', options).toUpperCase();
    }

    // --- Noticias (with shareable #noticia-ID links) ---

    function renderNoticias(noticias) {
        const grid = document.getElementById('news-grid');
        if (!grid) return;

        const cards = noticias.map((noticia, index) => {
            const fecha = formatDate(noticia.fecha);
            const hasImage = noticia.imagen && noticia.imagen.trim() !== '';
            const hiddenClass = index >= NEWS_VISIBLE_LIMIT ? ' news-card-hidden' : '';
            const isBanner = hasImage && noticia.imagen.includes('fondo_banner');
            const dims = isBanner ? ' width="1568" height="896"' : ' width="400" height="400"';

            return `
                <article class="news-card${hiddenClass}" data-news-id="${noticia.id}" tabindex="0" role="button" aria-label="Leer noticia: ${escapeHtml(noticia.titulo)}">
                    ${hasImage ? `<div class="news-card-image"><img src="${escapeHtml(noticia.imagen)}" alt="${escapeHtml(noticia.titulo)}"${dims} loading="lazy" decoding="async"></div>` : ''}
                    <div class="news-card-body">
                        <div class="news-card-top">
                            <span class="news-card-category">${escapeHtml(noticia.categoria)}</span>
                            <span class="news-card-date">${fecha}</span>
                        </div>
                        <h3 class="news-card-title">${escapeHtml(noticia.titulo)}</h3>
                        <p class="news-card-excerpt">${escapeHtml(noticia.resumen)}</p>
                        <div class="news-card-footer">
                            <span class="news-card-author">por ${escapeHtml(noticia.autor)}</span>
                            <span class="news-card-readmore">Leer más &rarr;</span>
                        </div>
                    </div>
                </article>
            `;
        }).join('');

        let showMoreBtn = '';
        if (noticias.length > NEWS_VISIBLE_LIMIT) {
            const hiddenCount = noticias.length - NEWS_VISIBLE_LIMIT;
            showMoreBtn = `<button type="button" class="news-show-more" id="news-show-more">
                <i class="fas fa-newspaper" aria-hidden="true"></i> Ver noticias anteriores (${hiddenCount} más)
            </button>`;
        }

        grid.innerHTML = cards + showMoreBtn;
    }

    function openNewsFromHash() {
        const match = window.location.hash.match(/^#noticia-(\d+)$/);
        if (match) {
            openNewsModal(match[1], false);
        }
    }

    function loadNoticias() {
        const grid = document.getElementById('news-grid');
        if (!grid) return;

        fetch('data/noticias.json')
            .then((response) => {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.json();
            })
            .then((data) => {
                noticiasData = data;
                const preRenderedCount = grid.querySelectorAll('.news-card').length;
                if (preRenderedCount === 0 || preRenderedCount !== data.length) {
                    renderNoticias(data);
                }
                openNewsFromHash();
            })
            .catch((err) => {
                console.error('Error cargando noticias:', err);
                if (!grid.querySelector('.news-card')) {
                    grid.innerHTML = '<p style="text-align:center;color:#888;">No se pudieron cargar las noticias.</p>';
                }
            });
    }

    function showAllNoticias() {
        document.querySelectorAll('.news-card-hidden').forEach((card) => {
            card.classList.remove('news-card-hidden');
        });
        const btn = document.getElementById('news-show-more');
        if (btn) btn.remove();
    }

    function openNewsModal(id, updateHash = true) {
        const numericId = Number(id);
        const noticia = noticiasData.find((n) => Number(n.id) === numericId);
        if (!noticia) return;

        const modal = document.getElementById('news-modal');
        if (!modal) return;
        activeNewsId = numericId;
        const hasImage = noticia.imagen && noticia.imagen.trim() !== '';

        document.getElementById('modal-category').textContent = noticia.categoria;
        document.getElementById('modal-date').textContent = formatDate(noticia.fecha);
        document.getElementById('modal-title').textContent = noticia.titulo;
        document.getElementById('modal-body').innerHTML = noticia.contenido;
        document.getElementById('modal-author').textContent = 'por ' + noticia.autor;

        const copyBtn = document.getElementById('news-copy-link');
        if (copyBtn) {
            const label = copyBtn.querySelector('span');
            if (label) label.textContent = 'Copiar enlace';
        }

        const imageWrap = document.getElementById('modal-image-wrap');
        const image = document.getElementById('modal-image');
        if (hasImage) {
            image.src = noticia.imagen;
            image.alt = noticia.titulo;
            imageWrap.classList.remove('hidden');
        } else {
            imageWrap.classList.add('hidden');
            image.src = '';
        }

        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        if (updateHash && window.location.hash !== `#noticia-${numericId}`) {
            history.replaceState(null, '', `#noticia-${numericId}`);
        }
    }

    function closeNewsModal() {
        const modal = document.getElementById('news-modal');
        if (!modal) return;
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        activeNewsId = null;

        if (/^#noticia-\d+$/.test(window.location.hash)) {
            history.replaceState(null, '', window.location.pathname + window.location.search);
        }
    }

    function copyActiveNewsLink(button) {
        if (!activeNewsId) return;
        const shareUrl = `${window.location.origin}${window.location.pathname}#noticia-${activeNewsId}`;
        const label = button.querySelector('span');

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareUrl).then(() => {
                if (label) label.textContent = '¡Enlace copiado!';
                setTimeout(() => {
                    if (label) label.textContent = 'Copiar enlace';
                }, 2200);
            }).catch(() => {});
        }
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

    // --- Header height CSS var ---

    function updateHeaderHeightVar() {
        const header = document.querySelector('header');
        if (!header) return;
        document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
    }

    window.addEventListener('load', updateHeaderHeightVar);
    window.addEventListener('resize', updateHeaderHeightVar);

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

    // --- Bootstrap ---

    document.addEventListener('DOMContentLoaded', function () {
        updateHeaderHeightVar();
        loadNoticias();
        showSlides(slideIndex);

        window.addEventListener('hashchange', openNewsFromHash);

        // Delegated click handlers (FAQ, News cards/modal, Lightbox)
        document.addEventListener('click', function (e) {
            const faqBtn = e.target.closest('.faq-question');
            if (faqBtn) {
                toggleFAQ(faqBtn);
                return;
            }

            if (e.target.closest('#news-show-more')) {
                showAllNoticias();
                return;
            }

            const copyBtn = e.target.closest('#news-copy-link');
            if (copyBtn) {
                copyActiveNewsLink(copyBtn);
                return;
            }

            const newsCard = e.target.closest('[data-news-id]');
            if (newsCard) {
                openNewsModal(newsCard.dataset.newsId);
                return;
            }

            if (e.target.closest('[data-news-close]')) {
                closeNewsModal();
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

        // Keyboard support for news cards, modals & lightbox
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                const activeCard = document.activeElement && document.activeElement.closest('[data-news-id]');
                if (activeCard) {
                    e.preventDefault();
                    openNewsModal(activeCard.dataset.newsId);
                    return;
                }
            }

            const newsModal = document.getElementById('news-modal');
            const lightbox = document.getElementById('myLightbox');

            if (e.key === 'Escape') {
                if (newsModal && newsModal.classList.contains('active')) {
                    closeNewsModal();
                    return;
                }
                if (lightbox && lightbox.style.display === 'block') {
                    closeLightbox();
                }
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
    });
})();
