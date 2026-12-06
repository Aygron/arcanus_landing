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
│
├── partials/                         # Componentes compartidos inyectados en todas las páginas
│   ├── header.html                   # Skip-link + navbar optimizada (con Wiki "Pronto" para wiki.arcanusonline.com)
│   └── footer.html                   # Footer unificado con enlaces SEO y legales
│
├── css/style.css                     # Estilos globales del sitio
├── js/
│   ├── main.js                       # Modal noticias (#noticia-ID), FAQ, lightbox y menú móvil
│   └── colaborar.js                  # Lógica interactiva de contribuciones
│
├── data/                             # Contenido editable sin tocar HTML/JS
│   ├── about.json                    # Tarjetas de "¿Qué es Arcanus Online?"
│   ├── descarga.json                 # Versión del cliente + mirrors + requisitos + VirusTotal
│   ├── faq.json                      # Preguntas frecuentes (+ Schema.org FAQPage)
│   └── noticias.json                 # Noticias (pre-renderizadas para SEO + modal compartible)
│
├── img/                              # Imágenes optimizadas (.webp, og-banner.jpg 1200×630, favicon.png 64×64)
├── scripts/
│   ├── build.js                      # Inyecta partials/JSON en HTML y genera sitemap.xml limpio
│   └── server.js                     # Servidor HTTP estático para vista previa local
│
├── admin/                            # Panel de administración local (ignorado en git)
├── netlify.toml                      # Headers de seguridad HTTP (CSP sin 'unsafe-inline' en scripts)
├── sitemap.xml / robots.txt          # SEO (sitemap generado automáticamente por build.js)
└── package.json
```

> **Nota sobre la Wiki:** la Wiki oficial vivirá en un proyecto/subdominio separado (`wiki.arcanusonline.com`), por lo que la navegación muestra un indicador de *"Próximamente"*.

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
| Navegación del header o footer | `partials/header.html` / `partials/footer.html` | Sí (actualiza las 9 páginas) |
| Versión, mirrors, VirusTotal o requisitos | `data/descarga.json` | Sí (actualiza home + guía de descarga) |
| Tarjetas de "¿Qué es Arcanus?" | `data/about.json` | Sí |
| Preguntas frecuentes (FAQ + JSON-LD) | `data/faq.json` | Sí |
| Noticias | `data/noticias.json` | Sí (pre-render SEO) |
| Estilos visuales | `css/style.css` | No |
