/**
 * Build script for Arcanus Online Landing Page
 *
 * 1. Injects shared header and footer partials across all root HTML pages.
 * 2. Reads JSON data files in data/ and injects pre-rendered SEO-friendly HTML into index.html
 *    and descargar-argentum-online.html.
 * 3. Keeps version metadata synchronized from data/descarga.json.
 * 4. Generates a clean, valid sitemap.xml without invalid #fragment URLs.
 * 5. Writes the publishable site to dist/, including the wiki (data/wiki.json) and news (data/noticias.json) pages.
 *
 * Usage: node scripts/build.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const PARTIALS_DIR = path.join(ROOT, 'partials');
const DIST_DIR = path.join(ROOT, 'dist');
// Lo único que se publica: scripts, partials, docs y README quedan afuera
const PUBLIC_DIRS = ['css', 'js', 'img', 'data'];
const PUBLIC_FILES = ['robots.txt', 'sitemap.xml', '_headers'];
const BASE_URL = 'https://arcanusonline.com';

const NEWS_VISIBLE_LIMIT = 3;

const SITE_PAGES = [
    'index.html',
    'servidores-argentum-online.html',
    'descargar-argentum-online.html',
    'colaborar.html',
    'reglamento.html',
    'terminos.html',
    'privacidad.html',
    'politica-contribucion.html',
    'agradecimiento.html',
    'arrepentimiento.html',
    '404.html',
];

const SITEMAP_PAGES = [
    { file: 'index.html', loc: '/', changefreq: 'weekly', priority: '1.0', includeImages: true },
    { file: 'descargar-argentum-online.html', loc: '/descargar-argentum-online.html', changefreq: 'weekly', priority: '0.9' },
    { file: 'servidores-argentum-online.html', loc: '/servidores-argentum-online.html', changefreq: 'monthly', priority: '0.9' },
    { file: 'colaborar.html', loc: '/colaborar.html', changefreq: 'monthly', priority: '0.7' },
    { file: 'reglamento.html', loc: '/reglamento.html', changefreq: 'monthly', priority: '0.6' },
    { file: 'terminos.html', loc: '/terminos.html', changefreq: 'yearly', priority: '0.4' },
    { file: 'privacidad.html', loc: '/privacidad.html', changefreq: 'yearly', priority: '0.4' },
    { file: 'politica-contribucion.html', loc: '/politica-contribucion.html', changefreq: 'yearly', priority: '0.4' },
    { file: 'arrepentimiento.html', loc: '/arrepentimiento.html', changefreq: 'yearly', priority: '0.3' },
];

const ABOUT_ICONS = [
    'fas fa-crown',
    'fas fa-crosshairs',
    'fas fa-tachometer-alt',
    'fas fa-users',
    'fas fa-compass',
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

function minifyCSS(css) {
    // Preserve strings while stripping comments and collapsing whitespace safely
    const strings = [];
    let out = css.replace(/(["'])(?:\\.|(?!\1).)*\1/g, (m) => {
        strings.push(m);
        return `__CSS_STR_${strings.length - 1}__`;
    });

    out = out
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\s+/g, ' ')
        .replace(/\s*([{};,>~])\s*/g, '$1')
        // El espacio previo a ':' se conserva: '.a :is(b)' no es lo mismo que '.a:is(b)'
        .replace(/:\s+/g, ':')
        .replace(/;}/g, '}')
        .replace(/@media\s*\(/g, '@media (')
        .replace(/\band\(/g, 'and (')
        .replace(/\bor\(/g, 'or (')
        .replace(/(?<!:)\bnot\(/g, 'not (')
        .trim();

    return out.replace(/__CSS_STR_(\d+)__/g, (_, i) => strings[Number(i)]);
}

function fileHash(filepath) {
    return crypto.createHash('sha256').update(fs.readFileSync(filepath)).digest('hex').slice(0, 8);
}

function optimizeHeadAndScripts(html, hashes) {
    // 1. Point to minified CSS with content-hash cache busting
    html = html.replace(
        /href="(\/?)css\/style(?:\.min)?\.css(?:\?v=[a-f0-9]+)?"/g,
        `href="$1css/style.min.css?v=${hashes.css}"`
    );

    // 2. Ensure local scripts use defer + content-hash cache busting
    html = html.replace(
        /<script src="(\/?)js\/(main|colaborar)\.js(?:\?v=[a-f0-9]+)?"(?:\s+defer)?><\/script>/g,
        (_, slash, name) => `<script src="${slash}js/${name}.js?v=${hashes[name]}" defer></script>`
    );

    // 3. Make Font Awesome non-render-blocking (idempotent, CSP-safe via data-async-css)
    html = html.replace(
        /(?<!<noscript>)<link rel="stylesheet" href="(https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome\/[^"]+)"([^>]*?)\s*\/?>/g,
        (full, url, rest) => {
            if (rest.includes('data-async-css')) return full;
            const cleanRest = rest.replace(/\s*media="[^"]*"/g, '');
            return `<link rel="stylesheet" href="${url}"${cleanRest} media="print" data-async-css>\n    <noscript><link rel="stylesheet" href="${url}"${cleanRest}></noscript>`;
        }
    );

    // 4. Keep Google Fonts as a normal preconnected stylesheet (prevents late swap CLS on Hero H1)
    html = html.replace(
        /<link href="(https:\/\/fonts\.googleapis\.com\/css2\?[^"]+)" rel="stylesheet" media="print" data-async-css>\r?\n[ \t]*<noscript><link href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]+" rel="stylesheet"><\/noscript>/g,
        '<link href="$1" rel="stylesheet">'
    );

    return html;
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
    const targetHref = `href="/${pageFilename}"`;
    return headerTemplate.replace(
        targetHref,
        `${targetHref} class="active" aria-current="page"`
    );
}

function injectSharedPartials(html, pageFilename, headerTemplate, footerTemplate) {
    const headerContent = renderHeaderForPage(headerTemplate, pageFilename);

    const builtHeaderRegex = /    <!-- BUILD:HEADER -->[\s\S]*?    <!-- \/BUILD:HEADER -->/;
    const rawHeaderRegex = /(?:[ \t]*<a class="skip-link"[\s\S]*?<\/a>\r?\n)?[ \t]*<header>[\s\S]*?<\/header>/;
    const wrappedHeader = `    <!-- BUILD:HEADER -->\n${headerContent}\n    <!-- /BUILD:HEADER -->`;

    if (builtHeaderRegex.test(html)) {
        html = html.replace(builtHeaderRegex, () => wrappedHeader);
    } else if (rawHeaderRegex.test(html)) {
        html = html.replace(rawHeaderRegex, () => wrappedHeader);
    }

    const builtFooterRegex = /    <!-- BUILD:FOOTER -->[\s\S]*?    <!-- \/BUILD:FOOTER -->/;
    const rawFooterRegex = /[ \t]*<footer>[\s\S]*?<\/footer>/;
    const wrappedFooter = `    <!-- BUILD:FOOTER -->\n${footerTemplate}\n    <!-- /BUILD:FOOTER -->`;

    if (builtFooterRegex.test(html)) {
        html = html.replace(builtFooterRegex, () => wrappedFooter);
    } else if (rawFooterRegex.test(html)) {
        html = html.replace(rawFooterRegex, () => wrappedFooter);
    }

    html = html.replace(/<main(?![^>]*\bid=)(\s|>)/, '<main id="main-content"$1');

    return html;
}

// --- Section generators ---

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
    const cardsHTML = data.sections.map((s, idx) => {
        const icon = ABOUT_ICONS[idx % ABOUT_ICONS.length];
        const spanClass = idx === data.sections.length - 1 && data.sections.length % 2 === 1 ? ' about-pillar-wide' : '';
        return `                <article class="about-pillar-card${spanClass}">
                    <div class="about-pillar-icon" aria-hidden="true"><i class="${icon}"></i></div>
                    <h3>${s.heading}</h3>
                    <p>${s.content}</p>
                </article>`;
    }).join('\n');

    return `        <!-- 2. ¿QUÉ ES? - Explica el juego en tarjetas escaneables -->
        <section id="about" class="container">
            <header class="section-header">
                <h2>${data.title}</h2>
                <p>${data.subtitle}</p>
            </header>
            <div class="about-cards-grid">
${cardsHTML}
            </div>
            <div class="about-guide-strip">
                <p>¿Buscás un <strong>servidor activo de Argentum Online en 2026</strong> sin lag ni Pay-to-Win?</p>
                <a href="servidores-argentum-online.html" class="about-guide-link">
                    Conocé qué hace diferente a Arcanus Online <i class="fas fa-arrow-right" aria-hidden="true"></i>
                </a>
            </div>
        </section>`;
}

function buildNoticiasGrid(noticias) {
    const cards = noticias.slice(0, NEWS_VISIBLE_LIMIT).map((noticia) => {
        const fecha = formatStaticDate(noticia.fecha);
        const hasImage = noticia.imagen && noticia.imagen.trim() !== '';
        const isBanner = hasImage && noticia.imagen.includes('fondo_banner');
        const dims = isBanner ? ' width="1568" height="896"' : ' width="400" height="400"';

        return `                <article class="news-card">
                    ${hasImage ? `<div class="news-card-image"><img src="${escapeHtml(noticia.imagen)}" alt="${escapeHtml(noticia.titulo)}"${dims} loading="lazy" decoding="async"></div>` : ''}
                    <div class="news-card-body">
                        <div class="news-card-top">
                            <span class="news-card-category">${escapeHtml(noticia.categoria)}</span>
                            <span class="news-card-date">${fecha}</span>
                        </div>
                        <h3 class="news-card-title"><a href="${newsPath(noticia)}">${escapeHtml(noticia.titulo)}</a></h3>
                        <p class="news-card-excerpt">${escapeHtml(noticia.resumen)}</p>
                        <div class="news-card-footer">
                            <span class="news-card-author">por ${escapeHtml(noticia.autor)}</span>
                            <span class="news-card-readmore" aria-hidden="true">Leer más &rarr;</span>
                        </div>
                    </div>
                </article>`;
    }).join('\n');

    return `${cards}
                <a href="/noticias/" class="news-show-more"><i class="fas fa-newspaper" aria-hidden="true"></i> Ver todas las noticias</a>`;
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
    const [primaryDl, ...mirrorDls] = data.downloads;

    const primaryHTML = primaryDl ? `                <div class="download-primary-wrap">
                    <span class="download-recommended-tag"><i class="fas fa-star" aria-hidden="true"></i> Recomendado &middot; Descarga directa oficial</span>
                    <a href="${primaryDl.url}"
                        class="btn btn-large download-btn download-btn-primary ${primaryDl.class}" target="_blank" rel="noopener noreferrer"
                        aria-label="${primaryDl.ariaLabel}">
                        <i class="${primaryDl.icon}" aria-hidden="true"></i>
                        <span class="download-info">
                            <strong>${primaryDl.label}</strong><br>
                            <small>${primaryDl.detail}</small>
                        </span>
                        <i class="fas fa-download" aria-hidden="true"></i>
                    </a>
                </div>` : '';

    const mirrorsHTML = mirrorDls.length ? `                <div class="download-mirrors-wrap">
                    <p class="download-mirrors-label">Mirrors alternativos</p>
                    <div class="download-buttons download-mirrors-grid">
${mirrorDls.map(dl => `                        <a href="${dl.url}"
                            class="btn download-btn download-btn-mirror ${dl.class}" target="_blank" rel="noopener noreferrer"
                            aria-label="${dl.ariaLabel}">
                            <i class="${dl.icon}" aria-hidden="true"></i>
                            <span class="download-info">
                                <strong>${dl.label}</strong><br>
                                <small>${dl.detail}</small>
                            </span>
                            <i class="fas fa-download" aria-hidden="true"></i>
                        </a>`).join('\n')}
                    </div>
                </div>` : '';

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

${primaryHTML}
${mirrorsHTML}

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

// --- Wiki ---

function wikiEntries(wiki) {
    return wiki.categories.flatMap(c => c.entries.map(e => ({ ...e, category: c })));
}

function plainText(html, max) {
    const text = String(html)
        // Un enlace o una negrita no separan palabras: "<a>guías</a>, ..." no lleva espacio antes de la coma
        .replace(/<\/?(?:a|b|em|i|span|strong|u)\b[^>]*>/g, '')
        .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (text.length <= max) return text;
    return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
}

// Página completa con el formato de la wiki: contenido y menú lateral
function buildPortalPage({ file, title, description, image, head = '', body, asideLabel, aside }, { hashes, headerTemplate, footerTemplate, externalCss }) {
    const url = `${BASE_URL}/${file.replace(/index\.html$/, '')}`;
    const html = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title.page)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${url}">
    <meta property="og:site_name" content="Arcanus Online">
    <meta property="og:locale" content="es_AR">
    <meta property="og:type" content="article">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${escapeHtml(title.short)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:image" content="${escapeHtml(image || `${BASE_URL}/img/og-arcanus.jpg`)}">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" type="image/png" href="/img/favicon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${externalCss}
    <link rel="stylesheet" href="/css/style.min.css">
    <script src="/js/main.js"></script>${head}
</head>
<body>
    <!-- BUILD:HEADER -->
    <!-- /BUILD:HEADER -->

    <main class="portal container wiki">
        <article class="legal-content">
${body}
        </article>
        <aside class="side" aria-label="${asideLabel}">
            <nav class="side-panel" aria-label="${asideLabel}">
${aside}
            </nav>
        </aside>
    </main>

    <!-- BUILD:FOOTER -->
    <!-- /BUILD:FOOTER -->
</body>
</html>
`;
    return optimizeHeadAndScripts(injectSharedPartials(html, file.replace(/index\.html$/, ''), headerTemplate, footerTemplate), hashes);
}

const PLAY_CTA = `            <p class="wiki-jugar">¿Todavía no jugás? <a href="/descargar-argentum-online.html">Descargá Arcanus Online gratis</a> y mirá <a href="/wiki/como-empezar.html">cómo empezar</a>.</p>`;

function buildWikiPage(wiki, entry, shared) {
    const title = entry ? entry.title : wiki.title;
    const description = entry ? plainText(entry.content, 155) : wiki.subtitle;

    const menu = wiki.categories.map(c => `                <h2>${escapeHtml(c.title)}</h2>
                <ul class="side-menu">
${c.entries.map(e => `                    <li><a href="/wiki/${e.slug}.html"${entry && e.slug === entry.slug ? ' aria-current="page"' : ''}>${escapeHtml(e.title)}</a></li>`).join('\n')}
                </ul>`).join('\n');

    const body = entry
        ? `            <p class="wiki-ruta"><a href="/wiki/">Wiki</a> / ${escapeHtml(entry.category.title)}</p>
            <h1>${escapeHtml(entry.title)}</h1>
            <div class="wiki-texto">
${entry.content}
            </div>
${PLAY_CTA}`
        : `            <h1>${escapeHtml(wiki.title)}</h1>
            <p>${escapeHtml(wiki.subtitle)}</p>
            <label class="wiki-buscar">Buscar en la wiki
                <input type="search" id="wiki-buscar" autocomplete="off">
            </label>
${wiki.categories.map(c => `            <section class="wiki-categoria">
                <h2>${escapeHtml(c.title)}</h2>
                <ul>
${c.entries.map(e => `                    <li data-buscar="${escapeHtml(`${e.title} ${plainText(e.content, 4000)}`)}"><a href="/wiki/${e.slug}.html">${escapeHtml(e.title)}</a><br>${escapeHtml(plainText(e.content, 120))}</li>`).join('\n')}
                </ul>
            </section>`).join('\n')}
            <p id="wiki-nada" role="status" hidden>No encontramos nada con esas palabras.</p>`;

    return buildPortalPage({
        file: `wiki/${entry ? entry.slug : 'index'}.html`,
        title: { page: entry ? `${title} | Wiki de Arcanus Online` : title, short: title },
        description,
        body,
        asideLabel: 'Temas de la wiki',
        aside: menu,
    }, shared);
}

// --- Noticias: una página por noticia ---

// La dirección usa solo el id: corregir un título no rompe los enlaces ya compartidos
function newsPath(noticia) {
    if (!/^\d+$/.test(noticia.id)) throw new Error(`Id de noticia inválido: ${noticia.id}`);
    return `/noticias/${noticia.id}.html`;
}

// En data/ las imágenes propias son relativas a la portada (img/...)
function fromRoot(src) {
    return /^(?:[a-z]+:|\/)/i.test(src) ? src : `/${src}`;
}

function newsDate(noticia) {
    return `<time datetime="${escapeHtml(noticia.fecha)}">${formatStaticDate(noticia.fecha).toLowerCase()}</time>`;
}

function buildShareLinks(noticia) {
    const url = encodeURIComponent(BASE_URL + newsPath(noticia));
    const texto = encodeURIComponent(noticia.titulo);
    const redes = [
        ['WhatsApp', 'fab fa-whatsapp', `https://wa.me/?text=${texto}%20${url}`],
        ['Facebook', 'fab fa-facebook-f', `https://www.facebook.com/sharer/sharer.php?u=${url}`],
        ['X', 'fab fa-twitter', `https://x.com/intent/post?text=${texto}&amp;url=${url}`],
    ];
    return `            <div class="compartir">
                <strong>Compartir:</strong>
${redes.map(([red, icono, href]) => `                <a href="${href}" target="_blank" rel="noopener noreferrer"><i class="${icono}" aria-hidden="true"></i> ${red}</a>`).join('\n')}
                <button type="button" data-copiar="${BASE_URL}${newsPath(noticia)}">Copiar enlace</button>
            </div>`;
}

function buildNewsPage(noticias, noticia, shared) {
    const others = noticias.filter(n => n !== noticia).slice(0, 5);
    const imagen = (noticia.imagen || '').trim();
    const imageUrl = imagen ? new URL(fromRoot(imagen), BASE_URL).href : '';
    const contenido = noticia.contenido.replace(/((?:src|href)=")(?=(?:img|data)\/)/g, '$1/');
    const resumen = noticia.resumen || '';
    // Algunas noticias empiezan repitiendo el resumen
    const lead = resumen && !plainText(contenido, Infinity).startsWith(resumen) ? `            <p>${escapeHtml(resumen)}</p>\n` : '';
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: noticia.titulo,
        datePublished: noticia.fecha,
        author: { '@type': 'Person', name: noticia.autor },
        publisher: { '@type': 'Organization', name: 'Arcanus Online', url: `${BASE_URL}/` },
        ...(imageUrl && { image: imageUrl }),
        mainEntityOfPage: BASE_URL + newsPath(noticia),
    };

    return buildPortalPage({
        file: newsPath(noticia).slice(1),
        title: { page: `${noticia.titulo} | Arcanus Online`, short: noticia.titulo },
        description: plainText(`${lead} ${contenido}`, 155),
        // Las imágenes de las noticias suelen ser capturas chicas, que al compartir salen como miniatura. Para la
        // vista previa se usa la tarjeta de 1200 px que dibuja el backoffice o, si no hay, el banner general.
        image: noticia.tarjeta ? new URL(fromRoot(noticia.tarjeta), BASE_URL).href : '',
        head: `\n    <meta property="article:published_time" content="${escapeHtml(noticia.fecha)}">` +
             `\n    <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`,
        body: `            <p class="wiki-ruta"><a href="/noticias/">Noticias</a> / ${escapeHtml(noticia.categoria)}</p>
            <h1>${escapeHtml(noticia.titulo)}</h1>
            <p class="noticia-datos">${newsDate(noticia)} · por ${escapeHtml(noticia.autor)}</p>
${imagen ? `            <img class="noticia-imagen" src="${escapeHtml(fromRoot(imagen))}" alt="">\n` : ''}${lead}            <div class="wiki-texto">
${contenido}
            </div>
${buildShareLinks(noticia)}
${PLAY_CTA}`,
        asideLabel: 'Más noticias',
        aside: `                <h2>Más noticias</h2>
                <ul class="side-menu">
${others.map(n => `                    <li><a href="${newsPath(n)}">${escapeHtml(n.titulo)}</a></li>`).join('\n')}
                    <li><a href="/noticias/">Ver todas</a></li>
                </ul>`,
    }, shared);
}

function buildNewsIndex(noticias, shared) {
    return buildPortalPage({
        file: 'noticias/index.html',
        title: { page: 'Noticias de Arcanus Online', short: 'Noticias de Arcanus Online' },
        description: 'Novedades, eventos, notas del parche y actualizaciones de Arcanus Online, el servidor de Argentum Online del staff de Tierras del Sur.',
        body: `            <h1>Noticias de Arcanus Online</h1>
            <p>Novedades, eventos y actualizaciones del juego.</p>
            <div class="wiki-categoria">
                <ul>
${noticias.map(n => `                    <li><a href="${newsPath(n)}">${escapeHtml(n.titulo)}</a><br><span class="noticia-datos">${escapeHtml(n.categoria)} · ${newsDate(n)}</span><br>${escapeHtml(n.resumen)}</li>`).join('\n')}
                </ul>
            </div>`,
        asideLabel: 'Para empezar',
        aside: `                <h2>Para empezar</h2>
                <ul class="side-menu">
                    <li><a href="/descargar-argentum-online.html">Descargar el juego</a></li>
                    <li><a href="/wiki/como-empezar.html">Cómo empezar a jugar</a></li>
                    <li><a href="/wiki/">Wiki</a></li>
                </ul>`,
    }, shared);
}

// --- Automated Sitemap Generator (zero #fragment URLs) ---

// Sin <lastmod>: Google solo lo usa si la fecha es real para cada página
function buildSitemap(generatedPages) {
    const homeImages = [
        { loc: `${BASE_URL}/img/og-arcanus.jpg`, title: 'Arcanus Online - MMORPG Argentino basado en Argentum Online', caption: 'Banner oficial de Arcanus Online, sucesor de Tierras del Sur con motor gráfico renovado a +150 FPS' },
        { loc: `${BASE_URL}/img/1.webp`, title: 'Combate PvP en Arcanus Online', caption: 'Agite PvP clásico entre jugadores en Arcanus Online' },
        { loc: `${BASE_URL}/img/2.webp`, title: 'Batalla multitudinaria en Arcanus Online', caption: 'Batallas masivas fluidas estilo Argentum Online y Tierras del Sur' },
        { loc: `${BASE_URL}/img/3.webp`, title: 'Mazmorras de Arcanus Online', caption: 'Exploración de mazmorras y tesoros en Arcanus Online' },
        { loc: `${BASE_URL}/img/4.webp`, title: 'Eventos oficiales de la comunidad', caption: 'Staff y comunidad reunidos en eventos de Arcanus Online' },
        { loc: `${BASE_URL}/img/6.webp`, title: 'Magia y combate clásico en Arcanus Online', caption: 'Hechizos, intervalos clásicos y drop en combate PvP' },
        { loc: `${BASE_URL}/img/8.webp`, title: 'Mundo abierto de Arcanus Online', caption: 'Exploración de mapas clásicos en Arcanus Online' },
    ];

    const pages = [...SITEMAP_PAGES.filter(p => fs.existsSync(path.join(ROOT, p.file))), ...generatedPages];
    const urlsXml = pages.map(page => {
        const fullLoc = `${BASE_URL}${page.loc}`;
        const hreflang = page.loc === '/' || page.loc.includes('argentum-online')
            ? `\n    <xhtml:link rel="alternate" hreflang="es" href="${fullLoc}"/>\n    <xhtml:link rel="alternate" hreflang="es-AR" href="${fullLoc}"/>`
            : '';
        const imagesXml = page.includeImages
            ? homeImages.map(img => `
    <image:image>
      <image:loc>${img.loc}</image:loc>
      <image:title>${escapeHtml(img.title)}</image:title>
      <image:caption>${escapeHtml(img.caption)}</image:caption>
    </image:image>`).join('')
            : '';

        return `  <url>
    <loc>${fullLoc}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>${hreflang}${imagesXml}
  </url>`;
    }).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlsXml}
</urlset>
`;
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
        // Con función: un "$" en una noticia no se interpreta como comodín
        return html.replace(builtRegex, () => `${startTag}\n${content}\n${endTag}`);
    }
    return html.replace(startTag, () => `${startTag}\n${content}\n${endTag}`);
}

// --- Main build ---

function build() {
    console.log('🔨 Building Arcanus Online static site...');

    const headerTemplate = loadPartial('header.html');
    const footerTemplate = loadPartial('footer.html');
    const sidebarTemplate = loadPartial('sidebar.html');
    const about = loadJSON('about.json');
    const faq = loadJSON('faq.json');
    const descarga = loadJSON('descarga.json');
    const noticias = loadJSON('noticias.json');

    const wiki = loadJSON('wiki.json');
    const articulos = wikiEntries(wiki);

    // Minify css/style.css -> css/style.min.css
    const rawCssPath = path.join(ROOT, 'css', 'style.css');
    const minCssPath = path.join(ROOT, 'css', 'style.min.css');
    const rawCss = fs.readFileSync(rawCssPath, 'utf-8');
    const minCss = minifyCSS(rawCss);
    fs.writeFileSync(minCssPath, minCss, 'utf-8');

    const hashes = {
        css: fileHash(minCssPath),
        main: fileHash(path.join(ROOT, 'js', 'main.js')),
        colaborar: fileHash(path.join(ROOT, 'js', 'colaborar.js')),
    };

    let updatedPages = 0;
    for (const page of SITE_PAGES) {
        const pagePath = path.join(ROOT, page);
        if (!fs.existsSync(pagePath)) continue;

        let html = fs.readFileSync(pagePath, 'utf-8');
        html = injectSharedPartials(html, page, headerTemplate, footerTemplate);
        html = optimizeHeadAndScripts(html, hashes);

        if (page === 'index.html') {
            html = replaceSection(html, 'HERO_CTA', buildHeroCta(descarga), '                ');
            html = replaceSection(html, 'SIDEBAR', sidebarTemplate.replace('{{VERSION}}', escapeHtml(getClientVersion(descarga))), '        ');
            html = replaceSection(html, 'ABOUT', buildAboutSection(about), '        ');
            html = replaceSection(html, 'NOTICIAS', buildNoticiasGrid(noticias), '                ');
            html = replaceSection(html, 'FAQ', buildFAQSection(faq), '        ');
            html = replaceSection(html, 'DESCARGA', buildDescargaSection(descarga), '        ');
            html = replaceSection(html, 'FAQ_SCHEMA', buildFAQSchema(faq), '    ');
        } else if (page === 'descargar-argentum-online.html') {
            html = replaceSection(html, 'DESCARGA', buildDescargaSection(descarga), '        ');
        }

        fs.writeFileSync(pagePath, html, 'utf-8');
        updatedPages++;
    }

    const wikiPages = [null, ...articulos].map(e => ({ loc: `/wiki/${e ? `${e.slug}.html` : ''}`, changefreq: 'monthly', priority: e ? '0.6' : '0.7' }));
    const newsPages = [
        { loc: '/noticias/', changefreq: 'weekly', priority: '0.7' },
        ...noticias.map(n => ({ loc: newsPath(n), changefreq: 'yearly', priority: '0.5' })),
    ];
    fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), buildSitemap([...wikiPages, ...newsPages]), 'utf-8');

    // dist/: la web lista para publicar
    // Se vacía sin borrar la carpeta: la vista previa puede tenerla abierta
    fs.mkdirSync(DIST_DIR, { recursive: true });
    for (const name of fs.readdirSync(DIST_DIR)) fs.rmSync(path.join(DIST_DIR, name), { recursive: true, force: true });
    for (const dir of ['wiki', 'noticias']) fs.mkdirSync(path.join(DIST_DIR, dir));
    for (const dir of PUBLIC_DIRS) fs.cpSync(path.join(ROOT, dir), path.join(DIST_DIR, dir), { recursive: true });
    for (const file of [...SITE_PAGES, ...PUBLIC_FILES]) fs.copyFileSync(path.join(ROOT, file), path.join(DIST_DIR, file));

    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
    const externalCss = indexHtml.match(/(?:<noscript>)?<link[^>]*(?:fonts\.googleapis\.com\/css2|font-awesome)[^>]*>(?:<\/noscript>)?/g).join('\n');
    const shared = { hashes, headerTemplate, footerTemplate, externalCss };
    for (const entry of [null, ...articulos]) {
        if (entry && !/^[a-z0-9-]+$/.test(entry.slug)) throw new Error(`Dirección de wiki inválida: ${entry.slug}`);
        const html = buildWikiPage(wiki, entry, shared);
        fs.writeFileSync(path.join(DIST_DIR, 'wiki', `${entry ? entry.slug : 'index'}.html`), html, 'utf-8');
    }
    fs.writeFileSync(path.join(DIST_DIR, 'noticias', 'index.html'), buildNewsIndex(noticias, shared), 'utf-8');
    for (const noticia of noticias) fs.writeFileSync(path.join(DIST_DIR, newsPath(noticia)), buildNewsPage(noticias, noticia, shared), 'utf-8');

    console.log('✅ Build completed successfully!');
    console.log(`   - CSS minified: ${(rawCss.length / 1024).toFixed(1)} KB -> ${(minCss.length / 1024).toFixed(1)} KB`);
    console.log(`   - Pages synced with shared header/footer: ${updatedPages}`);
    console.log(`   - Client version: ${getClientVersion(descarga)}`);
    console.log(`   - About: ${about.sections.length} pillar cards`);
    console.log(`   - Noticias: ${noticias.length} items`);
    console.log(`   - Wiki: ${articulos.length} articles`);
    console.log(`   - FAQ: ${faq.items.length} items`);
    console.log(`   - Downloads: ${descarga.downloads.length} links`);
    console.log(`   - Sitemap generated: ${SITEMAP_PAGES.length + wikiPages.length + newsPages.length} canonical URLs`);
}

build();
