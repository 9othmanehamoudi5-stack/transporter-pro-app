// Serveur statique léger pour les tests Playwright (T9).
// Sert le build de production (build/) avec repli SPA (toute route inconnue -> index.html).
// Port fixe 4321 pour éviter les collisions.
const http = require('http');
const fs = require('fs');
const path = require('path');

const buildDir = path.join(__dirname, '..', 'build');
const PORT = 4321;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.mp4': 'video/mp4',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json',
};

const server = http.createServer((req, res) => {
  const raw = req.url || '/';
  // Mode "serveur injoignable" : toute requête API est renvoyée 503 pour forcer
  // l'application en mode démonstration (T4 / T9 scénario 5).
  if (raw.includes('/api/') || raw.includes('undefined/api')) {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end('{"detail":"backend injoignable (test)"}');
    return;
  }
  let urlPath = decodeURIComponent(raw.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';

  let filePath = path.normalize(path.join(buildDir, urlPath));
  // Sécurité : on ne sert que ce qui est dans build/
  if (!filePath.startsWith(buildDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const isAsset = ext !== '';

  if (!fs.existsSync(filePath)) {
    // Repli SPA : les routes applicatives (sans extension) retournent index.html
    if (!isAsset) {
      filePath = path.join(buildDir, 'index.html');
    } else {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
  }

  // Le Content-Type est recalculé SUR LE FICHIER FINAL (sinon, au repli SPA,
  // une route /nexum serait servie en octet-stream et le navigateur la
  // traiterait comme un téléchargement au lieu d'une page web).
  const finalExt = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[finalExt] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('[tests] serveur statique Transporter-Pro sur http://127.0.0.1:' + PORT);
});
