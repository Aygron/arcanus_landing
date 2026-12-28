# Arcanus Online — Landing Page

Landing page oficial de **Arcanus Online**, el MMORPG 2D gratuito basado en Argentum Online y desarrollado por referentes de Tierras del Sur. Presenta el juego, capturas reales, noticias compartibles, descarga verificada por VirusTotal, guías SEO de ecosistema AO/descarga y página de contribuciones.

**[Ver el sitio en vivo](https://arcanusonline.com/)**

---

## 📁 Estructura del proyecto

```
arcanus_landing/
├── index.html                        # Página principal (hero, about, noticias, galería, faq, descarga)
├── descargar-argentum-online.html    # Guía de descarga e instalación en Windows (sincronizada con descarga.json)
├── servidores-argentum-online.html   # Guía sobre servidores de Argentum Online y diferenciales de Arcanus
├── colaborar.html                    # Página de contribuciones/donaciones
├── reglamento.html                   # Reglamento del servidor
├── terminos.html                     # Términos de servicio
├── privacidad.html                   # Política de privacidad
├── politica-contribucion.html        # Política de contribuciones
├── agradecimiento.html               # Página post-donación (noindex)
├── arrepentimiento.html              # Botón de arrepentimiento
├── 404.html                          # Página de error
│
├── partials/                         # Componentes compartidos inyectados en todas las páginas
│   ├── header.html                   # Skip-link + navbar optimizada
│   ├── sidebar.html                  # Menú lateral de la portada
│   └── footer.html                   # Footer unificado con enlaces SEO y legales
│
├── css/style.css                     # Estilos globales del sitio
├── js/
│   ├── main.js                       # FAQ, enlaces viejos de noticias (#noticia-ID), lightbox y menú móvil
│   └── colaborar.js                  # Lógica interactiva de contribuciones
│
├── data/                             # Contenido editable sin tocar HTML/JS
│   ├── about.json                    # Tarjetas de "¿Qué es Arcanus Online?"
│   ├── descarga.json                 # Versión del cliente + mirrors + requisitos + VirusTotal
│   ├── faq.json                      # Preguntas frecuentes (+ Schema.org FAQPage)
│   ├── noticias.json                 # Noticias: genera /noticias/ y una página por noticia, /noticias/ID.html (las escribe el backoffice)
│   └── wiki.json                     # Wiki: genera /wiki/ y una página por artículo (la escribe el backoffice)
│
├── img/                              # Imágenes optimizadas (.webp, og-arcanus.jpg 1200×630, favicon.png 64×64)
├── scripts/
│   ├── build.js                      # Inyecta partials/JSON en HTML y genera sitemap.xml limpio
│   └── server.js                     # Servidor HTTP estático para vista previa local
│
├── worker/                           # Cloudflare: portada, 404 y /api/estado (servidor online y jugadores)
├── wrangler.jsonc / _headers         # Configuración y encabezados de seguridad en Cloudflare
├── docs/AVANCE.md                    # Cómo vamos: qué está hecho y qué sigue
├── docs/HOSTING.md                   # Cómo se publica y cómo pasar de Netlify a Cloudflare
├── dist/                             # La web lista para publicar (generada por build.js, no va a git)
├── admin/                            # Panel viejo, reemplazado por el backoffice (ignorado en git)
├── netlify.toml                      # Headers de seguridad HTTP (CSP sin 'unsafe-inline' en scripts)
├── sitemap.xml / robots.txt          # SEO (sitemap generado automáticamente por build.js)
└── package.json
```

> Las noticias y la wiki se administran desde el backoffice (proyecto `ArcanusTDS_Backoffice`), que guarda los cambios en `data/`. Publicación y dominio: [docs/HOSTING.md](docs/HOSTING.md).

## 🚀 Desarrollo local

Requiere únicamente [Node.js](https://nodejs.org/) (sin `npm install`).

```bash
# 1. Compilar partials, datos JSON y sitemap.xml
npm run build

# 2. Levantar vista previa local en http://localhost:3000
npm run start
```

En Windows, `serve.bat` ejecuta ambos pasos y abre el navegador automáticamente.

## ✏️ Cómo editar contenido

| Qué querés cambiar | Archivo a editar | ¿Requiere `npm run build`? |
|---|---|---|
| Navegación del header o footer | `partials/header.html` / `partials/footer.html` | Sí (actualiza las 11 páginas) |
| Versión, mirrors, VirusTotal o requisitos | `data/descarga.json` | Sí (actualiza home + guía de descarga) |
| Tarjetas de "¿Qué es Arcanus?" | `data/about.json` | Sí |
| Preguntas frecuentes (FAQ + JSON-LD) | `data/faq.json` | Sí |
| Noticias y wiki | Backoffice | No: se publica solo |
| Estilos visuales | `css/style.css` | Sí |
