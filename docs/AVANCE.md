# Cómo vamos

Registro del trabajo en la web y el backoffice. Empezá por acá para retomar.
Este repositorio es público: no anotar claves, nombres de GM ni datos de la VPS.

**Última actualización:** 28 de diciembre de 2026

## Dónde quedamos

La web está publicada en Cloudflare con la estética nueva: cada cambio en `main` sale solo. El backoffice está hecho,
al día con la web y sin instalar.

## Próximos pasos

- [x] Unir la web nueva a `main`
- [x] Pasar el dominio a Cloudflare: [HOSTING.md](HOSTING.md)
- [x] Confirmar la publicación automática desde `main` y la redirección de `www`
- [ ] Cerrar Netlify desde el 30 de diciembre, si la web siguió bien
- [x] Guardar el backoffice en un repositorio **privado**
- [ ] Instalar el backoffice, después de cerrar la prueba del login (26 y 27 de diciembre):
      `PUESTA-EN-MARCHA.md` del proyecto `ArcanusTDS_Backoffice`
- [ ] Publicar la primera noticia y confirmar que salga en la web y en Discord
- [ ] Actualizar la vista previa de la web en Facebook ([README](../README.md#-google-y-redes))
- [ ] Ampliar la wiki: clases, hechizos, mapas y objetos
- [ ] Volver a mirar el rendimiento en Search Console, a fines de enero de 2027
- [ ] Averiguar por qué falla la vista previa de Cloudflare en los pull requests: [HOSTING.md](HOSTING.md#vista-previa-de-los-pull-requests)

## Hecho

### Web

- [x] Rediseño estilo MMORPG clásico, para PC y celular
- [x] Estética nueva: logo, bosque arcano, íconos, colores y textos más cercanos
- [x] Noticias corregidas, con una página por noticia (`/noticias/ID.html`). Los enlaces viejos `/#noticia-ID` siguen andando
- [x] Botones para compartir y vista previa grande en redes
- [x] Wiki recuperada, con una página por artículo y enlaces entre ellos
- [x] Estado del servidor y jugadores conectados (sin el número cuando no hay nadie)
- [x] Página de error 404 y botón de arrepentimiento
- [x] Publicada en Cloudflare, con `www` redirigido
- [x] Google Search Console revisado: sin errores ni sanciones, sitemap correcto

### Backoffice (proyecto aparte, sin instalar)

- [x] Entrada con el usuario de GM del juego
- [x] Noticias, con anuncio en Discord y tarjeta propia para compartir
- [x] Wiki
- [x] Tema claro u oscuro, recordado para cada GM
- [x] Registro de actividad
- [x] SuperAdmin > Accesos: qué sección ve cada GM

Se probó con copias y simuladores. Falta probarlo con GitHub y Discord reales.

## Ideas para más adelante

- Soporte a jugadores
- Administración de jugadores
- Cuentas y tienda, solo con beneficios estéticos
- Noticias de parches
- Más contenido para la web

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Estética | Logo nuevo, bosque arcano de noche, runas violetas y celestes. Pixel art detallado, no de 8 bits |
| Textos | Con voseo y cercanos, sin nombrar a otros servidores |
| Enlaces de noticias | Solo con el número, para que no cambien al editar el título |
| Hosting | Cloudflare Workers, en lugar de Netlify |
| Noticias y wiki | Cuando el backoffice esté instalado, se editan solo ahí |
| Accesos | Los Administradores ven todo; los demás GM, solo lo que se les habilite |
| Pay to win | No: las contribuciones dan solo beneficios estéticos |
