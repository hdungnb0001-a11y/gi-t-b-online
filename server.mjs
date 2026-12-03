// Cầu nối TikTok LIVE -> game. Chạy: node server.mjs <tên_tiktok>   (hoặc: node server.mjs --demo)
// Game mở tại http://localhost:8790/index.html và nhận sự kiện qua /events (Server-Sent Events).
// iPhone cùng Wi-Fi mở bằng địa chỉ IP in ra khi khởi động. Chạy trên đám mây: đặt biến
// TIKTOK_USER và ACCESS_KEY (xem HUONG-DAN-IPHONE.md).
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const startDemoMode = args.includes('--demo') || process.env.DEMO === '1';
const cleanUser = (s) => String(s || '').trim().replace(/^@/, '');
const firstUser = cleanUser(args.find((a) => !a.startsWith('--')) || process.env.TIKTOK_USER);
const ACCESS_KEY = String(args.find((a) => a.startsWith('--key='))?.slice(6) || process.env.ACCESS_KEY || '').trim();
const PORT = Number(process.env.PORT) || 8790;

// ---------- Lưu dữ liệu nhân vật (giữ qua các buổi live; đám mây miễn phí có thể bị xoá khi khởi động lại) ----------
const DATA_DIR = process.env.DATA_DIR || path.join(root, 'data');
const DATA_FILE = path.join(DATA_DIR, 'players.json');
const num = (v) => (Number.isFinite(+v) ? +v : 0);
const cleanRec = (d) => ({ id: String(d.id || '').slice(0, 60), name: String(d.name || '').slice(0, 60), fem: d.fem ? 1 : 0, pts: num(d.pts), steals: num(d.steals), wins: num(d.wins) });
function readPlayers() { try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { return { t: 0, players: [] }; } }
function writePlayers(arr) {
  try { fs.mkdirSync(DATA_DIR, { recursive: true }); const tmp = DATA_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify({ t: Date.now(), players: arr })); fs.renameSync(tmp, DATA_FILE); return true; }
  catch (e) { console.error('[lưu dữ liệu]', e.message); return false; }
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json; charset=utf-8' };
const clients = new Set();
let status = { type: 'status', state: 'idle', message: 'Chưa kết nối TikTok' };
let currentUser = '';
let demoTimer = null;

// ---------- Phát sự kiện, nhớ lại một ít để điện thoại nối lại không bị mất quà ----------
const BOOT = Date.now().toString(36);
const history = [];
let seq = 0;
function broadcast(obj) {
  const n = ++seq;
  const line = `id: ${BOOT}-${n}\ndata: ${JSON.stringify(obj)}\n\n`;
  history.push({ n, at: Date.now(), line });
  while (history.length > 500 || (history.length && Date.now() - history[0].at > 180000)) history.shift();
  for (const res of clients) res.write(line);
}
function setStatus(s) {
  status = { type: 'status', ...s };
  for (const res of clients) res.write(`data: ${JSON.stringify(status)}\n\n`);
  console.log('[trạng thái]', s.message || s.state);
}

// ---------- Quyền truy cập ----------
// Máy trong nhà (không qua proxy) được vào thẳng khi chưa đặt mã. Truy cập từ Internet bắt buộc có mã.
const PRIVATE = /^(::1$|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|f[cd][0-9a-f]{2}:|fe80:)/i;
function fromHome(req) {
  if (req.headers['x-forwarded-for'] || req.headers.forwarded) return false;
  return PRIVATE.test(String(req.socket.remoteAddress || '').replace(/^::ffff:/, ''));
}
function allowed(req, url) {
  if (ACCESS_KEY) return url.searchParams.get('key') === ACCESS_KEY;

  const host = String(req.headers.host || '').toLowerCase();
  const origin = String(req.headers.origin || '');

  if (origin && host) {
    try {
      if (new URL(origin).host.toLowerCase() === host) return true;
    } catch {}
  }

  if (req.headers['sec-fetch-site'] === 'same-origin') return true;

  return fromHome(req);
}

// Ứng dụng cài trên điện thoại chạy ở địa chỉ riêng (capacitor://localhost, https://localhost) nên cần CORS.
// Có ACCESS_KEY thì mở cho mọi nơi (đã có mã bảo vệ); chưa có mã thì chỉ cho ứng dụng điện thoại và chính máy chủ.
const APP_ORIGINS = /^(capacitor|ionic):\/\/localhost$|^https?:\/\/localhost(:\d+)?$/;
function corsFor(req) {
  const o = req.headers.origin; if (!o) return {};
  let same = false; try { same = new URL(o).host === req.headers.host; } catch { /* bỏ qua */ }
  if (!ACCESS_KEY && !same && !APP_ORIGINS.test(o)) return {};
  return { 'Access-Control-Allow-Origin': ACCESS_KEY ? '*' : o, Vary: 'Origin', 'Access-Control-Allow-Headers': 'X-HHT, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
}
const json = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(res.cors || {}) }); res.end(JSON.stringify(body)); };

const server = http.createServer((req, res) => {
  let url, p;
  try { url = new URL(req.url, 'http://localhost'); p = decodeURIComponent(url.pathname); }
  catch { res.writeHead(400); res.end(); return; }
  res.cors = corsFor(req);
  if (req.method === 'OPTIONS') { res.writeHead(204, { ...res.cors, 'Access-Control-Max-Age': '600' }); res.end(); return; }

  if (p === '/healthz') {
    const ok = allowed(req, url);
    json(res, 200, { app: 'gbo', needKey: !!ACCESS_KEY, authorized: ok, user: ok ? currentUser : '', demo: !!demoTimer, state: status.state });
    return;
  }
  if (p === '/events') {
    if (!allowed(req, url)) { json(res, 401, { error: 'Sai hoặc thiếu mã truy cập' }); return; }
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no', ...(res.cors || {}) });
    res.write('retry: 2000\n\n');
    res.write(`data: ${JSON.stringify(status)}\n\n`);
    const [boot, n] = String(req.headers['last-event-id'] || url.searchParams.get('last') || '').split('-');
    if (boot === BOOT && Number(n) >= 0) for (const h of history) if (h.n > Number(n) && Date.now() - h.at <= 180000) res.write(h.line);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  if (p === '/api/players') {
    if (!allowed(req, url)) { json(res, 401, { error: 'Sai hoặc thiếu mã truy cập' }); return; }
    if (req.method === 'GET') { json(res, 200, readPlayers()); return; }
    if (req.method === 'POST' && req.headers['x-hht'] === '1') {
      const chunks = []; let size = 0;
      req.on('data', (c) => { size += c.length; if (size > 2e6) req.destroy(); else chunks.push(c); });
      req.on('end', () => {
        try { const arr = JSON.parse(Buffer.concat(chunks).toString('utf8')); if (!Array.isArray(arr)) throw new Error('x'); json(res, 200, { ok: writePlayers(arr.slice(0, 2000).map(cleanRec).filter((d) => d.id)) }); }
        catch { json(res, 400, { error: 'Dữ liệu không hợp lệ' }); }
      });
      return;
    }
    json(res, 405, { error: 'Không hỗ trợ' }); return;
  }
  if (p === '/api/selftest') {
    // phát vài sự kiện thử qua đúng đường mà bình luận thật đi, để game tự kiểm tra
    if (req.method !== 'POST' || req.headers['x-hht'] !== '1') { json(res, 405, { error: 'Không hỗ trợ' }); return; }
    if (!allowed(req, url)) { json(res, 401, { error: 'Sai hoặc thiếu mã truy cập' }); return; }
    const t = { id: 'kiem_tra', name: 'Kiểm Tra' };
    broadcast({ type: 'join', user: t });
    setTimeout(() => broadcast({ type: 'chat', user: t, text: 'bàn 2' }), 250);
    setTimeout(() => broadcast({ type: 'gift', user: t, giftName: 'Rose', diamonds: 1, repeat: 1 }), 500);
    setTimeout(() => broadcast({ type: 'chat', user: t, text: 'Chào cả nhà' }), 750);
    json(res, 200, { ok: true }); return;
  }
  if (p === '/api/connect') {
    // đòi tiêu đề riêng để trang web lạ không tự gọi được
    if (req.method !== 'POST' || req.headers['x-hht'] !== '1') { json(res, 405, { error: 'Không hỗ trợ' }); return; }
    if (!allowed(req, url)) { json(res, 401, { error: 'Sai hoặc thiếu mã truy cập' }); return; }
    const user = cleanUser(url.searchParams.get('user'));
    if (!/^[A-Za-z0-9._]{2,30}$/.test(user)) { json(res, 400, { error: 'ID TikTok không hợp lệ' }); return; }
    stopDemo(); startTikTok(user);
    json(res, 200, { ok: true, user });
    return;
  }
  if (p === '/iphone') { res.writeHead(302, { Location: '/index.html?phone=1' + (url.search ? '&' + url.search.slice(1) : '') }); res.end(); return; }

  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(root, p));
  const ext = path.extname(file).toLowerCase();
  const rel = path.relative(root, file);
  if (rel.startsWith('..') || rel.split(path.sep).includes('node_modules') || rel.split(path.sep)[0] === 'data' || !MIME[ext] || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Không tìm thấy');
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[ext], 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
});
setInterval(() => { for (const res of clients) res.write('event: ping\ndata: 1\n\n'); }, 10000);

// ---------- Chuẩn hóa sự kiện TikTok (hỗ trợ cả v1 phẳng và v2 lồng trong data.user) ----------
function who(d) {
  const u = d.user ?? d;
  const id = u.uniqueId ?? d.uniqueId ?? u.userId ?? d.userId ?? 'khach';
  const name = u.nickname ?? d.nickname ?? id;
  const pic = u.profilePictureUrl ?? u.profilePicture?.urls?.[0] ?? u.profilePicture?.url?.[0] ?? u.avatarThumb?.urlList?.[0] ?? d.profilePictureUrl;
  return { id: String(id), name: String(name), avatar: typeof pic === 'string' ? pic : '' };
}

let generation = 0, activeConn = null, retryTimer = null;
function stopTikTok() {
  generation++;
  clearTimeout(retryTimer);
  const c = activeConn; activeConn = null;
  if (c) { try { Promise.resolve(c.disconnect()).catch(() => {}); } catch { /* bỏ qua */ } }
}
async function startTikTok(user) {
  stopTikTok();
  const gen = generation;
  currentUser = user;
  let lib;
  try {
    lib = await import('tiktok-live-connector');
  } catch (err) {
    console.error('[LỖI NẠP TIKTOK CONNECTOR]', err);
    if (gen === generation) {
      setStatus({
        state: 'error',
        message: 'Lỗi nạp thư viện TikTok: ' + (err?.message ?? err)
      });
    }
    return;
  }
  if (gen !== generation) return;
;
  const Conn = lib.TikTokLiveConnection ?? lib.WebcastPushConnection;
  const later = (ms) => { clearTimeout(retryTimer); retryTimer = setTimeout(connect, ms); };
  function connect() {
    if (gen !== generation) return;
    let conn;
    try { conn = new Conn(user, {}); } // bản 2.x của thư viện bắt buộc có tham số thứ hai
    catch (err) { if (gen === generation) { setStatus({ state: 'error', message: 'Không khởi tạo được kết nối TikTok: ' + (err?.message ?? err) }); later(15000); } return; }
    activeConn = conn;
    const live = () => gen === generation && activeConn === conn;
    const on = (name, make) => conn.on(name, (d) => { if (!live()) return; const ev = make(d); if (ev && !(ev.user && ev.user.id === 'khach')) broadcast(ev); });
    on('chat', (d) => ({ type: 'chat', user: who(d), text: d.comment ?? '' }));
    on('like', (d) => ({ type: 'like', user: who(d), count: d.likeCount ?? 1 }));
    on('member', (d) => ({ type: 'join', user: who(d) }));
    on('follow', (d) => ({ type: 'follow', user: who(d) }));
    on('share', (d) => ({ type: 'share', user: who(d) }));
    on('gift', (d) => {
      const det = d.giftDetails ?? {};
      const type = det.giftType ?? d.giftType;
      if (type === 1 && !d.repeatEnd) return null; // quà liên tiếp: chỉ tính khi kết thúc chuỗi
      return { type: 'gift', user: who(d), giftName: det.giftName ?? d.giftName ?? 'Quà', diamonds: det.diamondCount ?? d.diamondCount ?? 1, repeat: d.repeatCount ?? 1 };
    });
    conn.on('roomUser', (d) => { if (!live()) return; const list = (d?.topViewers ?? []).map((v) => who(v)).filter((x) => x.id && x.id !== 'khach'); if (list.length) broadcast({ type: 'present', users: list.slice(0, 50) }); });
    let retry = true;
    conn.on('streamEnd', () => { if (!live()) return; retry = false; broadcast({ type: 'end' }); setStatus({ state: 'error', message: 'Phiên live đã kết thúc' }); });
    conn.on('disconnected', () => { if (live() && retry) { setStatus({ state: 'wait', message: 'Mất kết nối TikTok, thử lại sau 5 giây' }); later(5000); } });
    conn.on('error', (e) => console.error('[lỗi]', e?.message ?? e));
    conn.connect()
      .then((st) => { if (live()) setStatus({ state: 'connected', room: user, message: 'Đã kết nối @' + user, roomId: st?.roomId }); })
      .catch((err) => { if (!live()) return; setStatus({ state: 'error', message: 'Không vào được live của @' + user + ': ' + (err?.message ?? err) }); later(15000); });
  }
  setStatus({ state: 'wait', message: 'Đang kết nối @' + user + '...' });
  connect();
}

// ---------- Chế độ demo: tự phát sự kiện giả để thử đường truyền ----------
function stopDemo() { clearInterval(demoTimer); demoTimer = null; }
function startDemo() {
  const names = ['Cố Thanh Vũ', 'trinhlinh', 'Huỳnh Bảo', 'CNee', 'Nhật Hạ', 'Khải Phong', 'An Nhiên', 'Tử Y', 'Thiên Lam', 'Mây Trắng', 'Hoàng Long', 'Gia Hân'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  setStatus({ state: 'demo', message: 'Demo: sự kiện giả từ máy chủ' });
  demoTimer = setInterval(() => {
    const n = pick(names); const user = { id: n.toLowerCase().replace(/\s+/g, '_'), name: n };
    const r = Math.random();
    if (r < 0.3) broadcast({ type: 'chat', user, text: pick(['nam', 'nữ', 'bàn 2', 'trái', 'phải 2', 'cầu hôn', 'đồng ý', 'ngồi']) });
    else if (r < 0.5) broadcast({ type: 'like', user, count: 1 + Math.floor(Math.random() * 20) });
    else if (r < 0.65) broadcast({ type: 'join', user });
    else if (r < 0.9) broadcast({ type: 'gift', user, giftName: pick(['Rose', 'Finger Heart', 'Doughnut', 'TikTok']), diamonds: pick([1, 5, 30]), repeat: 1 });
    else broadcast({ type: 'leave', user });
  }, 350);
}

// một lỗi lạ từ thư viện TikTok không được làm sập máy chủ giữa buổi live
process.on('uncaughtException', (e) => console.error('[lỗi chưa bắt]', e?.message ?? e));
process.on('unhandledRejection', (e) => console.error('[lỗi chưa bắt]', e?.message ?? e));

server.listen(PORT, () => {
  console.log(`Mở game trên máy này: http://localhost:${PORT}/index.html`);
  const q = ACCESS_KEY ? '?key=' + encodeURIComponent(ACCESS_KEY) : '';
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list ?? []) if (a.family === 'IPv4' && !a.internal && PRIVATE.test(a.address)) console.log(`Trên iPhone (cùng Wi-Fi): http://${a.address}:${PORT}/iphone${q}`);
  }
  if (!ACCESS_KEY) console.log('Chưa đặt ACCESS_KEY: chỉ máy trong cùng mạng được kết nối.');
  if (startDemoMode) startDemo();
  else if (firstUser) startTikTok(firstUser);
  else console.log('Chưa có tên TikTok. Nhập trên điện thoại, hoặc chạy: node server.mjs <tên_tiktok>  /  node server.mjs --demo');
});
