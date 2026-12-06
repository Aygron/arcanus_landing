/**
 * Build script for Arcanus Online Landing Page
 *
 * 1. Injects shared header and footer partials across all root HTML pages.
 * 2. Reads JSON data files in data/ and injects pre-rendered SEO-friendly HTML into index.html.
 * 3. Keeps version metadata synchronized from data/descarga.json.
 *
 * Usage: node scripts/build.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(ROOT, 'index.html');
const DATA_DIR = path.join(ROOT, 'data');
const PARTIALS_DIR = path.join(ROOT, 'partials');

const NEWS_VISIBLE_LIMIT = 3;

const SITE_PAGES = [
    'index.html',
    'wiki.html',
    'colaborar.html',
    'reglamento.html',
    'terminos.html',
    'privacidad.html',
    'politica-contribucion.html',
    'agradecimiento.html',
];

function loadJSON(filename) {
    const filepath = path.join(DATA_DIR, filename);
    return JSON.parse(fs.readFileSync(filepath, 'utf-8'));
}

function loadPartial(filename) {
    return fs.readFileSync(path.join(PARTIALS_DIR, filename), 'utf-8').trimEnd();
}

function escapeHtml(text) {
    return String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatStaticDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    if (Number.isNaN(date.getTime())) return escapeHtml(dateStr);
    const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function getClientVersion(descargaData) {
    if (descargaData.version) return descargaData.version;
    const primary = descargaData.downloads && descargaData.downloads[0];
    const match = primary && String(primary.detail || '').match(/v\d+\.\d+\.\d+\.\d+/i);
    return match ? match[0] : 'Última versión';
}

// --- Shared Header / Footer ---

function renderHeaderForPage(headerTemplate, pageFilename) {
    if (pageFilename === 'index.html') {
        return headerTemplate;
    }
    const targetHref = `href="${pageFilename}"`;
    return headerTemplate.replace(
        targetHref,
        `${targetHref} class="active" aria-current="page"`
    );
}

function injectSharedPartials(html, pageFilename, headerTemplate, footerTemplate) {
    const headerContent = renderHeaderForPage(headerTemplate, pageFilename);

    // Header: replace existing BUILD:HEADER block or raw <header>...</header>
    const builtHeaderRegex = /    <!-- BUILD:HEADER -->[\s\S]*?    <!-- \/BUILD:HEADER -->/;
    const rawHeaderRegex = /(?:[ \t]*<a class="skip-link"[\s\S]*?<\/a>\r?\n)?[ \t]*<header>[\s\S]*?<\/header>/;
    const wrappedHeader = `    <!-- BUILD:HEADER -->\n${headerContent}\n    <!-- /BUILD:HEADER -->`;

    if (builtHeaderRegex.test(html)) {
        html = html.replace(builtHeaderRegex, wrappedHeader);
    } else if (rawHeaderRegex.test(html)) {
        html = html.replace(rawHeaderRegex, wrappedHeader);
    }

    // Footer: replace existing BUILD:FOOTER block or raw <footer>...</footer>
    const builtFooterRegex = /    <!-- BUILD:FOOTER -->[\s\S]*?    <!-- \/BUILD:FOOTER -->/;
    const rawFooterRegex = /[ \t]*<footer>[\s\S]*?<\/footer>/;
    const wrappedFooter = `    <!-- BUILD:FOOTER -->\n${footerTemplate}\n    <!-- /BUILD:FOOTER -->`;

    if (builtFooterRegex.test(html)) {
        html = html.replace(builtFooterRegex, wrappedFooter);
    } else if (rawFooterRegex.test(html)) {
        html = html.replace(rawFooterRegex, wrappedFooter);
    }

    // Ensure <main> has id="main-content" for skip-link target
    html = html.replace(/<main(?![^>]*\bid=)(\s|>)/, '<main id="main-content"$1');

    return html;
}

// --- Section generators for index.html ---

function buildHeroCta(descargaData) {
    const version = escapeHtml(getClientVersion(descargaData));
    return `                <div class="hero-cta">
                    <a href="#descarga" class="btn btn-large download-btn github-btn"
                        aria-label="Descargar Arcanus Online ${version}">
                        <i class="fas fa-download" aria-hidden="true"></i>
                        <span class="download-info">
                            <strong>Descargar Gratis</strong><br>
                            <small>${version} - Windows - 100% Seguro</small>
                        </span>
                    </a>
                    <a href="https://discord.com/invite/DYFFeHKyw7" target="_blank" rel="noopener noreferrer"
                        class="btn btn-large discord-button"
                        aria-label="Unirse al servidor de Discord de Arcanus Online">
                        <i class="fab fa-discord" aria-hidden="true"></i> Unirse al Discord
                    </a>
                </div>`;
}

function buildAboutSection(data) {
    const sectionsHTML = data.sections.map(s => `
                    <h3>${s.heading}</h3>
                    <p>${s.content}</p>`).join('\n');

    return `        <!-- 2. ¿QUÉ ES? - Explica el juego -->
        <section id="about" class="container">
            <header class="section-header">
                <h2>${data.title}</h2>
                <p>${data.subtitle}</p>
            </header>
            <div class="about-content">
                <article class="about-text">${sectionsHTML}
                </article>
            </div>
        </section>`;
}

function buildNoticiasGrid(noticias) {
    const cards = noticias.map((noticia, index) => {
        const fecha = formatStaticDate(noticia.fecha);
        const hasImage = noticia.imagen && noticia.imagen.trim() !== '';
        const hiddenClass = index >= NEWS_VISIBLE_LIMIT ? ' news-card-hidden' : '';

        return `                <article class="news-card${hiddenClass}" data-news-id="${noticia.id}" tabindex="0" role="button" aria-label="Leer noticia: ${escapeHtml(noticia.titulo)}">
                    ${hasImage ? `<div class="news-card-image"><img src="${escapeHtml(noticia.imagen)}" alt="${escapeHtml(noticia.titulo)}" loading="lazy"></div>` : ''}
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
                </article>`;
    }).join('\n');

    let showMoreBtn = '';
    if (noticias.length > NEWS_VISIBLE_LIMIT) {
        const hiddenCount = noticias.length - NEWS_VISIBLE_LIMIT;
        showMoreBtn = `\n                <button type="button" class="news-show-more" id="news-show-more">
                    <i class="fas fa-newspaper" aria-hidden="true"></i> Ver noticias anteriores (${hiddenCount} más)
                </button>`;
    }

    return `${cards}${showMoreBtn}`;
}

function buildFAQSection(data) {
    const itemsHTML = data.items.map(item => `
                <div class="faq-item">
                    <button type="button" class="faq-question" aria-expanded="false">
                        <span>${item.question}</span>
                        <i class="fas fa-chevron-down" aria-hidden="true"></i>
                    </button>
                    <div class="faq-answer">
                        <p>${item.answer}</p>
                    </div>
                </div>`).join('');

    return `        <!-- 5. FAQ - Resolver dudas -->
        <section id="faq" class="container">
            <header class="section-header">
                <h2>${data.title}</h2>
                <p>${data.subtitle}</p>
            </header>
            <div class="faq-container">${itemsHTML}
            </div>
        </section>`;
}

function buildFAQSchema(data) {
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: data.items.map(item => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
            },
        })),
    };

    return `    <!-- Schema.org FAQPage para Rich Snippets -->
    <script type="application/ld+json">
    ${JSON.stringify(schema, null, 6).split('\n').map((line, i) => (i === 0 ? line : '    ' + line)).join('\n')}
    </script>`;
}

function buildDescargaSection(data) {
    const downloadsHTML = data.downloads.map(dl => `
                    <a href="${dl.url}"
                        class="btn btn-large download-btn ${dl.class}" target="_blank" rel="noopener noreferrer"
                        aria-label="${dl.ariaLabel}">
                        <i class="${dl.icon}" aria-hidden="true"></i>
                        <span class="download-info">
                            <strong>${dl.label}</strong><br>
                            <small>${dl.detail}</small>
                        </span>
                        <i class="fas fa-download" aria-hidden="true"></i>
                    </a>`).join('\n');

    const virusTotalHTML = data.virusTotal.map(vt => `
                        <a href="${vt.url}"
                            target="_blank" rel="noopener noreferrer" class="security-btn virustotal-btn"
                            aria-label="${vt.ariaLabel}">
                            <i class="fas fa-virus" aria-hidden="true"></i>
                            <span>
                                <strong>${vt.label}</strong><br>
                                <small>${vt.detail}</small>
                            </span>
                            <i class="fas fa-external-link-alt" aria-hidden="true"></i>
                        </a>`).join('\n');

    const reqMinHTML = data.requisitos.minimos.specs.map(s =>
        `                        <li><strong>${s.key}:</strong> ${s.value}</li>`).join('\n');

    const reqRecHTML = data.requisitos.recomendados.specs.map(s =>
        `                        <li><strong>${s.key}:</strong> ${s.value}</li>`).join('\n');

    return `        <!-- 6. DESCARGA + REQUISITOS - CTA principal -->
        <section id="descarga" class="container">
            <header class="section-header">
                <h2>${data.title}</h2>
                <p>${data.subtitle}</p>
            </header>

            <div class="download-section-main">
                <div class="security-notice">
                    <i class="fas fa-shield-alt" aria-hidden="true"></i>
                    <span>${data.securityNotice}</span>
                </div>

                <div class="download-buttons">${downloadsHTML}
                </div>

                <div class="security-buttons">
                    <h3><i class="fas fa-shield-virus" aria-hidden="true"></i> Verificación de Seguridad</h3>
                    <p>Comprueba la seguridad de nuestros archivos en VirusTotal:</p>
                    <div class="security-grid">${virusTotalHTML}
                    </div>
                </div>
            </div>

            <div class="section-divider"></div>

            <header class="section-header">
                <h2>${data.requisitos.title}</h2>
                <p>${data.requisitos.subtitle}</p>
            </header>
            <div class="requirements-grid">
                <article class="req-card">
                    <h3><i class="${data.requisitos.minimos.icon}" aria-hidden="true"></i> ${data.requisitos.minimos.heading}</h3>
                    <ul>
${reqMinHTML}
                    </ul>
                </article>
                <article class="req-card">
                    <h3><i class="${data.requisitos.recomendados.icon}" aria-hidden="true"></i> ${data.requisitos.recomendados.heading}</h3>
                    <ul>
${reqRecHTML}
                    </ul>
                </article>
            </div>
            <div class="req-note">
                <i class="fas fa-info-circle" aria-hidden="true"></i>
                <p>${data.requisitos.note}</p>
            </div>
        </section>`;
}

// --- Replace between markers (idempotent) ---

function replaceSection(html, marker, content, indent) {
    const startTag = `${indent}<!-- BUILD:${marker} -->`;
    const endTag = `${indent}<!-- /BUILD:${marker} -->`;

    const builtRegex = new RegExp(
        `${escapeRegex(startTag)}[\\s\\S]*?${escapeRegex(endTag)}`,
        'g'
    );

    if (builtRegex.test(html)) {
        return html.replace(builtRegex, `${startTag}\n${content}\n${endTag}`);
    }
    return html.replace(startTag, `${startTag}\n${content}\n${endTag}`);
}

// --- Main build ---

function build() {
    console.log('🔨 Building Arcanus Online static site...');

    const headerTemplate = loadPartial('header.html');
    const footerTemplate = loadPartial('footer.html');
    const about = loadJSON('about.json');
    const faq = loadJSON('faq.json');
    const descarga = loadJSON('descarga.json');
    const noticias = loadJSON('noticias.json');

    // 1. Update shared header/footer partials across all root HTML pages
    let updatedPages = 0;
    for (const page of SITE_PAGES) {
        const pagePath = path.join(ROOT, page);
        if (!fs.existsSync(pagePath)) continue;

        let html = fs.readFileSync(pagePath, 'utf-8');
        html = injectSharedPartials(html, page, headerTemplate, footerTemplate);

        // 2. Build dynamic data sections on index.html
        if (page === 'index.html') {
            html = replaceSection(html, 'HERO_CTA', buildHeroCta(descarga), '                ');
            html = replaceSection(html, 'ABOUT', buildAboutSection(about), '        ');
            html = replaceSection(html, 'NOTICIAS', buildNoticiasGrid(noticias), '                ');
            html = replaceSection(html, 'FAQ', buildFAQSection(faq), '        ');
            html = replaceSection(html, 'DESCARGA', buildDescargaSection(descarga), '        ');
            html = replaceSection(html, 'FAQ_SCHEMA', buildFAQSchema(faq), '    ');
        }

        fs.writeFileSync(pagePath, html, 'utf-8');
        updatedPages++;
    }

    console.log('✅ Build completed successfully!');
    console.log(`   - Pages synced with shared header/footer: ${updatedPages}`);
    console.log(`   - Client version: ${getClientVersion(descarga)}`);
    console.log(`   - About: ${about.sections.length} sections`);
    console.log(`   - Noticias: ${noticias.length} items`);
    console.log(`   - FAQ: ${faq.items.length} items`);
    console.log(`   - Downloads: ${descarga.downloads.length} links`);
}

build();
