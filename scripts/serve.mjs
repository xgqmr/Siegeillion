// Serves dist/ the way GitHub Pages does: static files, under a subfolder.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const BASE = '/Siegeillion/';
const PORT = Number(process.env.PORT || 3051);
const TYPES = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain' };

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (!pathname.startsWith(BASE)) {
    response.writeHead(302, { Location: BASE }).end();
    return;
  }
  const file = normalize(decodeURIComponent(pathname.slice(BASE.length)) || 'index.html');
  try {
    if (file.startsWith('..')) throw new Error('outside dist');
    const body = await readFile(join('dist', file));
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Siegeillion: http://localhost:${PORT}${BASE}`));
