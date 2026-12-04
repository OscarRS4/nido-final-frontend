const fs = require('node:fs');
const path = require('node:path');
const raw = (process.env.BACKEND_URL || '').trim();
if (!raw) throw new Error('Falta BACKEND_URL');
const url = new URL(raw);
if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') throw new Error('BACKEND_URL debe ser el origen HTTPS del backend, sin /api');
fs.writeFileSync(path.join(__dirname, '../src/app/app.settings.ts'), `export class AppSettings { public static API_ENDPOINT = ${JSON.stringify(url.origin + '/api')}; }\n`);
