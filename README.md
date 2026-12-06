# Arcanus Online — Landing Page

Landing page oficial de **Arcanus Online**, un MMORPG 2D gratuito basado en Argentum Online y desarrollado por referentes de Tierras del Sur. El sitio funciona como puerta de entrada para nuevos jugadores: presenta el juego, muestra capturas reales, centraliza noticias, permite descargar el cliente verificado, aloja la wiki de mecánicas y gestiona las contribuciones de la comunidad.

**[Ver el sitio en vivo](https://arcanusonline.com/)**

---

## 📁 Estructura del proyecto

```
arcanus_landing/
├── index.html                   # Página principal (hero, about, noticias, galería, faq, descarga)
├── wiki.html                    # Wiki del juego (contenido dinámico vía data/wiki.json)
├── colaborar.html               # Página de contribuciones/donaciones
├── reglamento.html              # Reglamento del servidor
├── terminos.html                # Términos de servicio
├── privacidad.html              # Política de privacidad
├── politica-contribucion.html   # Política de contribuciones
├── agradecimiento.html          # Página de agradecimiento post-donación
│
├── partials/                    # Componentes compartidos inyectados en todas las páginas
│   ├── header.html              # Skip-link + barra de navegación unificada
│   └── footer.html              # Pie de página unificado
│
├── css/
│   └── style.css                # Estilos globales del sitio
│
├── js/
│   ├── main.js                  # Lógica compartida (modal noticias, FAQ, lightbox, menú móvil, CSP estricta)
│   ├── wiki.js                  # Lógica de la wiki (búsqueda, categorías, hash routing)
│   └── colaborar.js             # Lógica interactiva de la página de contribuciones
│
├── data/                        # Contenido editable sin tocar HTML/JS
│   ├── about.json               # Sección "¿Qué es?"
│   ├── descarga.json            # Versión del cliente + mirrors + requisitos + VirusTotal
│   ├── faq.json                 # Preguntas frecuentes (+ Schema.org FAQPage)
│   ├── noticias.json            # Noticias (pre-renderizadas para SEO + modal interactivo)
│   └── wiki.json                # Categorías y entradas de la wiki (guías, mecánicas, clases)
│
├── img/                         # Capturas reales in-game, logo y banner local
│
├── scripts/
│   ├── build.js                 # Inyecta partials y datos JSON en los HTML estáticos
│   └── server.js                # Servidor HTTP estático para vista previa local
│
├── admin/                       # Panel de administración local (ignorado en git)
├── .github/workflows/archive.yml# Archivo semanal en Wayback Machine
├── netlify.toml                 # Headers de seguridad HTTP (CSP sin 'unsafe-inline' en scripts)
├── sitemap.xml / robots.txt     # SEO
├── serve.bat                    # Atajo para Windows: build + servidor local
└── package.json
```

## 🧠 Arquitectura de contenido

El sitio mantiene una arquitectura **estática sin dependencias de runtime** (HTML5 + CSS3 + JS vanilla + Node para tooling):

- **Partials compartidos**: `scripts/build.js` inyecta `partials/header.html` (marcando automáticamente `aria-current="page"` en la página activa) y `partials/footer.html` en las **8 páginas HTML**.
- **Pre-render SEO desde JSON**: `scripts/build.js` compila `data/about.json`, `data/noticias.json`, `data/faq.json` (incluido Schema.org `FAQPage`) y `data/descarga.json` (incluida la versión del botón del Hero) dentro de `index.html`.
- **Wiki dinámica**: `wiki.html` carga `data/wiki.json` vía `js/wiki.js` con búsqueda en vivo y navegación por hash (`wiki.html#guerrero`, `wiki.html#sistema-de-combate`, etc.).
- **CSP estricta**: todos los eventos interactivos se manejan desde `js/*.js` sin scripts ni `onclick` inline, permitiendo `script-src 'self'` en `netlify.toml`.

## 🚀 Desarrollo local

Requiere únicamente [Node.js](https://nodejs.org/) (sin `npm install`).

```bash
# 1. Compilar partials y datos JSON en los HTML
npm run build

# 2. Levantar vista previa local en http://localhost:3000
npm run start
```

En Windows, `serve.bat` ejecuta ambos pasos y abre el navegador automáticamente.

## ✏️ Cómo editar contenido

| Qué querés cambiar | Archivo a editar | ¿Requiere `npm run build`? |
|---|---|---|
| Navegación del header o footer | `partials/header.html` / `partials/footer.html` | Sí (actualiza las 8 páginas) |
| Versión, mirrors, VirusTotal o requisitos | `data/descarga.json` | Sí |
| Sección "¿Qué es Arcanus?" | `data/about.json` | Sí |
| Preguntas frecuentes (FAQ + JSON-LD) | `data/faq.json` | Sí |
| Noticias | `data/noticias.json` | Sí (para SEO estático) |
| Entradas de la Wiki (clases, guías, facciones) | `data/wiki.json` | No |
| Estilos visuales | `css/style.css` | No |

## 🌐 Deploy

Se despliega de forma estática en [Netlify](https://netlify.com) directamente desde los HTML compilados, con headers de seguridad definidos en `netlify.toml`.
