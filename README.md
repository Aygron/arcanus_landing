# Web de Arcanus Online

Web oficial de **Arcanus Online**, el MMORPG 2D gratuito basado en Argentum Online y desarrollado por un equipo independiente. Presenta el juego, capturas reales, noticias con enlace propio, wiki, descarga verificada por VirusTotal, guías y página de contribuciones.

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
│   ├── header.html                   # Logo y menú de navegación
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
├── img/                              # Imágenes (ver "Imágenes" más abajo)
├── scripts/
│   ├── build.js                      # Arma la web: partials, datos, páginas de noticias y wiki, sitemap y dist/
│   └── server.js                     # Servidor HTTP estático para vista previa local
│
├── worker/                           # Cloudflare: portada, 404 y /api/estado (servidor online y jugadores)
├── wrangler.jsonc / _headers         # Configuración y encabezados de seguridad en Cloudflare
├── docs/AVANCE.md                    # Cómo vamos: qué está hecho y qué sigue
├── docs/HOSTING.md                   # Cómo se publica en Cloudflare
├── dist/                             # La web lista para publicar (generada por build.js, no va a git)
├── admin/                            # Panel viejo, reemplazado por el backoffice (no va a git)
├── netlify.toml                      # Solo mientras exista Netlify: se borra al cerrarlo
├── sitemap.xml / robots.txt          # SEO (sitemap generado automáticamente por build.js)
├── .github/workflows/archive.yml     # Guarda una copia en Wayback Machine todos los domingos
├── serve.bat                         # Vista previa en Windows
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

La vista previa no incluye el estado del servidor, que sale de Cloudflare.

En Windows, `serve.bat` ejecuta ambos pasos y abre el navegador automáticamente.

## ✏️ Cómo editar contenido

| Qué querés cambiar | Archivo a editar | ¿Requiere `npm run build`? |
|---|---|---|
| Navegación del header o footer | `partials/header.html` / `partials/footer.html` | Sí (actualiza las 11 páginas) |
| Versión, mirrors, VirusTotal o requisitos | `data/descarga.json` | Sí (actualiza home + guía de descarga) |
| Tarjetas de "¿Qué es Arcanus?" | `data/about.json` | Sí |
| Preguntas frecuentes (FAQ + JSON-LD) | `data/faq.json` | Sí |
| Noticias y wiki | Backoffice. Hasta que esté instalado, `data/noticias.json` y `data/wiki.json` | Con el backoffice, no: se publica solo |
| Estilos visuales | `css/style.css` | Sí |

Los cambios en `main` se publican solos en uno o dos minutos.

## 🖼️ Imágenes

| Archivo | Dónde se usa |
|---|---|
| `bosque.webp` / `bosque-mobile.webp` | Fondo de la portada, en PC y en celular |
| `logo-arcanus.webp` / `logo-arcanus.png` | Logo de la portada / logo para los buscadores |
| `icono-a.png` / `icono-a-180.png` | Pestaña y menú / acceso directo en celulares |
| `og-arcanus.jpg` (1200×630) | Vista previa al compartir la web, y las noticias sin tarjeta propia |
| `og-banner.jpg` | Banner anterior. No borrar: lo usan enlaces ya compartidos |
| `piedra.webp`, `madera.webp`, `pergamino.webp` | Texturas |

El ícono en tamaño grande y en `.ico`, para los programas del juego, está en `docs/marca/`. No se publica en la web.

**Si cambiás una imagen ya publicada, guardala con otro nombre** y actualizá las referencias. Los navegadores
la recuerdan durante un año y, con el mismo nombre, seguirían mostrando la vieja.

## 🎨 Estilo

- **Imagen:** medieval y arcana, en pixel art detallado. Colores al principio de `css/style.css`.
- **Textos:** con voseo, cercanos y sin nombrar a otros servidores.

## 🔎 Google y redes

- Cada página tiene su título, descripción, dirección canónica y vista previa. `npm run build` genera las de noticias y wiki.
- El sitemap se genera solo y está cargado en Google Search Console. No lleva fechas de modificación a propósito.
- La dirección de una noticia usa solo su número (`/noticias/ID.html`) y no cambia al editar el título. No reutilizar números.
- Facebook recuerda la vista previa anterior. Para actualizarla: [depurador](https://developers.facebook.com/tools/debug/) > **Volver a extraer**.
