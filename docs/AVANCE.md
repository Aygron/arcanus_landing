# Cómo vamos

Registro del trabajo en la web y el backoffice. Empezá por acá para retomar.
Este repositorio es público: no anotar claves, nombres de GM ni datos de la VPS.

**Última actualización:** 28 de diciembre de 2026

## Dónde quedamos

La web nueva está publicada en Cloudflare: cada cambio en `main` sale solo. El backoffice está hecho y probado en la PC, sin instalar.

## Próximos pasos

- [x] Unir la web nueva a `main`
- [x] Pasar el dominio a Cloudflare: [HOSTING.md](HOSTING.md)
- [x] Confirmar la publicación automática desde `main` y la redirección de `www`
- [ ] Cerrar Netlify desde el 30 de diciembre, si la web siguió bien
- [x] Guardar el backoffice en un repositorio **privado**
- [ ] Instalar el backoffice, después de cerrar la prueba del login (26 y 27 de diciembre):
      `PUESTA-EN-MARCHA.md` del proyecto `ArcanusTDS_Backoffice`
- [ ] Publicar la primera noticia y confirmar que salga en la web y en Discord

## Hecho

### Web

- [x] Rediseño estilo MMORPG clásico, para PC y celular
- [x] Noticias corregidas, con una página por noticia (`/noticias/ID.html`). Los enlaces viejos `/#noticia-ID` siguen andando
- [x] Wiki recuperada, con una página por artículo
- [x] Estado del servidor y jugadores conectados (sin el número cuando no hay nadie)
- [x] Página de error 404 y botón de arrepentimiento
- [x] Publicada en Cloudflare, con `www` redirigido

### Backoffice (proyecto aparte, sin instalar)

- [x] Entrada con el usuario de GM del juego
- [x] Noticias, con anuncio en Discord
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
| Textos | Con voseo y cercanos. Guiños al origen del juego, sin nombrar a otros servidores |
| Hosting | Cloudflare Workers, en lugar de Netlify |
| Noticias y wiki | Cuando el backoffice esté instalado, se editan solo ahí |
| Accesos | Los Administradores ven todo; los demás GM, solo lo que se les habilite |
| Pay to win | No: las contribuciones dan solo beneficios estéticos |
