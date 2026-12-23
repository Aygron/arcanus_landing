/**
 * Cloudflare sirve los archivos de dist/ directamente. Este código corre solo cuando
 * la dirección pedida no es un archivo: la portada, /wiki/, /api/estado y los 404.
 */
import { leerEstado } from './estado.mjs';

const SEGUNDOS_CACHE = 30;

async function estado(request, ctx) {
    const cache = caches.default;
    const clave = new Request(new URL('/api/estado', request.url));
    const guardado = await cache.match(clave);
    if (guardado) return guardado;

    const res = Response.json(await leerEstado(), {
        headers: { 'Cache-Control': `public, max-age=${SEGUNDOS_CACHE}`, 'X-Content-Type-Options': 'nosniff' },
    });
    ctx.waitUntil(cache.put(clave, res.clone()));
    return res;
}

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        if (url.pathname === '/api/estado') return estado(request, ctx);

        const archivo = (ruta) => env.ASSETS.fetch(new Request(new URL(ruta, url), request));

        if (url.pathname.endsWith('/')) return archivo(`${url.pathname}index.html`);

        // /wiki -> /wiki/ y /reglamento -> /reglamento.html
        if (!url.pathname.split('/').pop().includes('.')) {
            for (const [ruta, destino] of [[`${url.pathname}/index.html`, `${url.pathname}/`], [`${url.pathname}.html`, `${url.pathname}.html`]]) {
                if ((await archivo(ruta)).ok) return Response.redirect(new URL(destino + url.search, url), 301);
            }
        }
        return archivo(url.pathname);
    },
};
