const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.resolve(__dirname, '..', 'dist');

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.xml': 'application/xml',
    '.txt': 'text/plain',
};

const server = http.createServer(async (req, res) => {
    // En producción lo resuelve worker/index.mjs con este mismo módulo
    if (req.url.split('?')[0] === '/api/estado') {
        const { leerEstado } = await import('../worker/estado.mjs');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(await leerEstado()));
        return;
    }

    let filePath = path.join(ROOT, req.url === '/' ? 'index.html' : req.url.split('?')[0]);

    if (!fs.existsSync(filePath)) {
        // Igual que en producción: las rutas inexistentes muestran 404.html
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end(fs.readFileSync(path.join(ROOT, '404.html')));
        return;
    }

    if (fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(500);
            res.end('Error interno');
            return;
        }
        res.writeHead(200, { 'Content-Type': mimeType });
        res.end(data);
    });
});

server.listen(PORT, () => {
    console.log(`\n  Servidor activo en: http://localhost:${PORT}\n`);
});
