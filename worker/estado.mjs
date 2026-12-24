/**
 * Estado del servidor de juego para la portada (/api/estado).
 *
 * Los datos salen de stats.arcanusonline.com. El servidor VB6 le avisa a Stats cada
 * 2 minutos cuántos jugadores hay; si deja de avisar, el juego está caído. Por eso
 * se decide con la antigüedad del último aviso y no con el "online" que declara Stats
 * (la base sigue respondiendo aunque el juego esté apagado).
 */
const STATS = 'https://stats.arcanusonline.com';
const MAX_SIN_AVISOS_MS = 6 * 60 * 1000;

async function pedir(url, traer) {
    const res = await traer(url, { signal: AbortSignal.timeout(6000), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return res.json();
}

/** @returns {{estado: 'online'|'offline'|'desconocido', jugadores: number|null, actualizado: string|null}} */
export async function leerEstado(traer = fetch, ahora = Date.now()) {
    try {
        const [aviso, actual] = await Promise.all([
            pedir(`${STATS}/api/status`, traer),
            pedir(`${STATS}/api/stats/current`, traer),
        ]);
        const ultimo = Date.parse(aviso.last_update);
        if (Number.isNaN(ultimo)) throw new Error('sin fecha del último aviso');
        const online = aviso.server_status === 'online' && ahora - ultimo <= MAX_SIN_AVISOS_MS;
        const jugadores = Number(actual.players_online);
        return {
            estado: online ? 'online' : 'offline',
            jugadores: online && Number.isInteger(jugadores) && jugadores >= 0 ? jugadores : null,
            actualizado: new Date(ultimo).toISOString(),
        };
    } catch {
        // Si no responde Stats no se sabe nada del juego: la web no muestra ni online ni offline.
        return { estado: 'desconocido', jugadores: null, actualizado: null };
    }
}
