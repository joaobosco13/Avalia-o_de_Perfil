/**
 * Servidor estático leve em Node.js puro (sem dependências externas)
 * Serve a SPA na porta definida por PORT (padrão 8080) e resolve os bundles
 * locais de jsPDF / html2canvas em /vendor/ a partir de node_modules ou ./vendor.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

const VENDOR_MAP = {
  '/vendor/html2canvas.min.js': [
    path.join(ROOT_DIR, 'vendor', 'html2canvas.min.js'),
    path.join(ROOT_DIR, 'node_modules', 'html2canvas', 'dist', 'html2canvas.min.js')
  ],
  '/vendor/jspdf.umd.min.js': [
    path.join(ROOT_DIR, 'vendor', 'jspdf.umd.min.js'),
    path.join(ROOT_DIR, 'node_modules', 'jspdf', 'dist', 'jspdf.umd.min.js')
  ]
};

function serveFile(filePath, res) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Arquivo não encontrado.');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  if (urlPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (VENDOR_MAP[urlPath]) {
    const found = VENDOR_MAP[urlPath].find((candidate) => fs.existsSync(candidate));
    if (found) {
      serveFile(found, res);
      return;
    }
  }

  const relativePath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const resolvedPath = path.resolve(ROOT_DIR, relativePath);

  if (!resolvedPath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Acesso negado.');
    return;
  }

  if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isFile()) {
    serveFile(resolvedPath, res);
  } else {
    serveFile(path.join(ROOT_DIR, 'index.html'), res);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Servidor da Avaliação Comportamental ativo em http://localhost:${PORT}`);
});
