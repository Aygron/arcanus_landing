# Pasar la web de Netlify a Cloudflare

Usamos **Cloudflare Workers con archivos estáticos**. Es lo que Cloudflare recomienda hoy en lugar de Pages.

| | Netlify gratis | Cloudflare gratis |
|---|---|---|
| Publicaciones | Cada una gasta 15 de 300 créditos: unas 20 por mes. Sin créditos, la web se pausa | 3.000 minutos de compilación por mes |
| Visitas | También gastan créditos | Los archivos de la web no tienen límite |
| Dominio | Aparte | Ya está en Cloudflare |

Además conserva las direcciones terminadas en `.html`, que son las que conoce Google. Pages las redirige.

La web no se corta: Netlify sigue funcionando hasta el paso 3.

## 1. Subir los cambios

Unir a `main` el PR de la rama `arreglos-web`. Netlify también lo publica; lo único que ahí no
se ve es el estado del servidor.

## 2. Crear el proyecto

1. Cloudflare > **Workers & Pages** > **Create application** > **GitHub** > autorizá solo el repositorio `arcanus_landing`.
   Tiene que quedar conectado a **`Aygron/arcanus_landing`**. No uses la opción de clonar desde una dirección:
   crea una copia del repositorio, y los cambios que se suben acá no llegan a la web.
   Se revisa en `arcanus-web` > **Settings** > **Build**.
2. Completá:
   - Nombre: `arcanus-web` (tiene que ser exactamente ese)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy` (ya viene)
   - Rama de producción: `main`
3. **Save and Deploy**.
4. Abrí la dirección terminada en `workers.dev` y revisá: portada con el estado del servidor, noticias, wiki,
   reglamento y descarga.

Si algo se ve mal, no sigas: la web verdadera todavía no cambió.

## 3. Pasar el dominio

1. Cloudflare > `arcanusonline.com` > **DNS**. **Sacale una captura a la lista completa**: sirve para volver atrás.
2. Borrá solo el registro `arcanusonline.com` (o `@`) que apunta a Netlify. No toques `stats`, los de correo (MX, TXT) ni los del túnel.
3. Enseguida: **Workers & Pages** > `arcanus-web` > **Settings** > **Domains & Routes** > **Add** > **Custom Domain** > `arcanusonline.com`.
4. Abrí `https://arcanusonline.com` y `https://arcanusonline.com/api/estado`. La segunda tiene que mostrar un texto con `"estado"`.
5. Para `www`: en DNS, cambiá el registro `www` por uno tipo **AAAA**, contenido `100::`, con la nube naranja.
   Después, **Rules** > **Redirect Rules** > plantilla **Redirect from WWW to root** > **Deploy**.

Entre el 2 y el 3 la web puede dejar de verse un momento. Hacelo en un horario tranquilo.

**Para volver atrás:** quitá el Custom Domain y cargá otra vez el registro de la captura.

## 4. Cerrar Netlify

Esperá una semana. Después borrá el sitio en Netlify y el archivo `netlify.toml`.

## Cómo queda

- Cada cambio en `main` publica la web sola.
- `scripts/build.js` arma la carpeta `dist/`, que es lo único que se publica.
- `worker/index.mjs` atiende la portada, `/wiki/` y `/api/estado`. El plan gratis de Workers tiene un límite diario de
  estos pedidos; el resto de los archivos no cuenta.
- `_headers` tiene los encabezados de seguridad. Mientras exista `netlify.toml`, un cambio va en los dos.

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
