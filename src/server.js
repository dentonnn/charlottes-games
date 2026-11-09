'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function mimeFor(file) {
  return MIME[path.extname(file)] ?? 'application/octet-stream';
}

function startServer({ port = 8941, hubDir, gameFiles = {} }) {
  const hubRoot = path.resolve(hubDir);
  const gameMap = new Map(Object.entries(gameFiles));

  const server = http.createServer((req, res) => {
    const send = (status, body, type = 'text/plain; charset=utf-8') => {
      res.writeHead(status, {
        'Content-Type': type,
        'Content-Length': Buffer.byteLength(body),
        'Cache-Control': 'no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      });
      res.end(body);
    };

    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);

      if (pathname === '/health') return send(200, 'ok');

      if (gameMap.has(pathname)) {
        const file = gameMap.get(pathname);
        if (!fs.existsSync(file)) {
          return send(
            404,
            '<!doctype html><meta charset="utf-8"><title>Not here</title><body style="font-family:system-ui;padding:10vh 8vw;background:#fbf6ea;color:#3b352b"><h1>That game isn\'t here.</h1><p>Press Esc to go back.</p></body>',
            'text/html; charset=utf-8',
          );
        }
        return send(200, fs.readFileSync(file), mimeFor(file));
      }

      let rel = null;
      if (pathname === '/') rel = 'index.html';
      else if (pathname.startsWith('/hub/')) rel = pathname.slice('/hub/'.length);
      if (!rel) return send(404, 'not found');

      const abs = path.resolve(hubRoot, rel);
      if (abs !== hubRoot && !abs.startsWith(hubRoot + path.sep)) return send(404, 'not found');
      if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) return send(404, 'not found');

      return send(200, fs.readFileSync(abs), mimeFor(abs));
    } catch {
      return send(500, 'Something went wrong.');
    }
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const actual = server.address().port;
      resolve({
        port: actual,
        close: () => new Promise((done) => server.close(() => done())),
      });
    });
  });
}

module.exports = { startServer, MIME };
