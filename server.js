// Guestbook-style counter: works without a database, and stores visits in PostgreSQL when DATABASE_URL is set.
const http = require('node:http');
const port = Number(process.env.PORT || 3000);
let pool;
if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
}
async function visits() {
    if (!pool) return null;
    await pool.query('CREATE TABLE IF NOT EXISTS visits (id serial PRIMARY KEY, at timestamptz NOT NULL DEFAULT now())');
    await pool.query('INSERT INTO visits DEFAULT VALUES');
    const { rows } = await pool.query('SELECT count(*)::int AS n FROM visits');
    return rows[0].n;
}
http.createServer(async (req, res) => {
    if (req.url === '/healthz') { res.writeHead(200).end('ok'); return; }
    let line = 'ยังไม่ได้ต่อฐานข้อมูล';
    try { const n = await visits(); if (n !== null) line = `มีคนเปิดหน้านี้แล้ว ${n} ครั้ง (เก็บใน PostgreSQL)`; }
    catch (e) { line = `ต่อฐานข้อมูลไม่ได้: ${e.code || e.message}`; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html><meta charset="utf-8"><title>แอปแรกของฉัน</title><h1>แอปแรกของฉัน ออนไลน์แล้ว (รุ่น 2)</h1><p>${line}</p>`);
}).listen(port, '0.0.0.0', () => console.log(`listening on ${port}`));
