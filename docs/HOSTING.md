# Cómo se publica la web

La web está en **Cloudflare Workers con archivos estáticos** desde el 23 de diciembre de 2026. Antes estaba en Netlify.

- Cada cambio en `main` publica la web sola, en uno o dos minutos.
- `scripts/build.js` arma la carpeta `dist/`, que es lo único que se publica.
- `worker/index.mjs` atiende la portada, `/wiki/`, `/noticias/`, las direcciones sin `.html` (las redirige) y `/api/estado`. El plan
  gratis de Workers tiene un límite diario de estos pedidos; el resto de los archivos no cuenta.
- `_headers` tiene los encabezados de seguridad. Mientras exista `netlify.toml`, un cambio va en los dos.

Para saber si un cambio salió: Cloudflare > **Workers & Pages** > `arcanus-web`, o en GitHub, el control
**Workers Builds: arcanus-web** del último cambio de `main`.

**Si algo salió mal:** en `arcanus-web` > **Deployments**, volvé a la versión anterior. Después corregí `main`,
porque el próximo cambio publica otra vez lo que haya ahí.

## Configuración

| Qué | Valor |
|---|---|
| Proyecto | `arcanus-web` (tiene que ser exactamente ese) |
| Repositorio | `Aygron/arcanus_landing`, conectado desde **Settings** > **Build** |
| Rama de producción | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Dominio | `arcanusonline.com`, en **Settings** > **Domains & Routes** |
| `www` | Registro DNS **AAAA** `100::` con la nube naranja, y la regla **Redirect from WWW to root** |

En el DNS, no toques `stats`, los registros de correo (MX, TXT) ni los del túnel.

## Vista previa de los pull requests

El control **Workers Builds: arcanus-web** viene fallando en los pull requests, aunque después `main` se publica bien.
No se sabe la causa: el detalle está en el registro de esa compilación, en Cloudflare. No impide unir los cambios.

Mientras Netlify siga abierto, su vista previa funciona (**Deploy Preview**), sin el estado del servidor.
Sin Netlify, se revisa en la PC con `npm run build` y `npm run start`.

## Cerrar Netlify

Desde el 30 de diciembre de 2026, si la web siguió bien:

1. Borrá el sitio en Netlify.
2. Borrá el archivo `netlify.toml` y sacá sus menciones de esta página y del `README.md`.

## Por qué Cloudflare

| | Netlify gratis | Cloudflare gratis |
|---|---|---|
| Publicaciones | Cada una gasta 15 de 300 créditos: unas 20 por mes. Sin créditos, la web se pausa | 3.000 minutos de compilación por mes |
| Visitas | También gastan créditos | Los archivos de la web no tienen límite |
| Dominio | Aparte | Ya está en Cloudflare |

Además conserva las direcciones terminadas en `.html`, que son las que conoce Google. Cloudflare Pages las redirige.

## Estado del servidor

`worker/estado.mjs` consulta `stats.arcanusonline.com`. El servidor de juego le avisa a Stats cada 2 minutos.

| Situación | Qué muestra la portada |
|---|---|
| Hubo aviso en los últimos 6 minutos | Servidor online y cantidad de jugadores (sin el número si no hay nadie) |
| Pasaron más de 6 minutos | Servidor offline |
| Stats no responde | Nada, porque no se puede saber |

La página vuelve a consultar cada minuto. Si el juego se cae, tarda hasta unos 7 minutos en decir offline.

Fuentes: [compilaciones](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/),
[archivos estáticos](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/),
[dominios](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/),
[créditos de Netlify](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/).
