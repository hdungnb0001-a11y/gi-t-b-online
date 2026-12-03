/* ================= TRANH VẼ: LỄ ĐƯỜNG, NHÂN VẬT, BIỂU TƯỢNG (tự vẽ bằng canvas) ================= */
const GOLD = '#f2c14e', GOLD2 = '#b8801f', RED = '#c4161c', RED2 = '#8f0f17', RED3 = '#5c0a10';
const PI2 = Math.PI * 2;
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function lg(g, x0, y0, x1, y1, stops) { const l = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => l.addColorStop(s[0], s[1])); return l; }
function heartP(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s * 1.1, y - s * 0.4, x - s * 0.5, y - s * 1.1, x, y - s * 0.45); g.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s * 1.1, y - s * 0.4, x, y + s * 0.35); g.closePath(); }
function xiEmblem(g, x, y, r) { // "song hỷ" vẽ bằng hình: vòng vàng + hai trái tim đan nhau
  g.save(); g.translate(x, y);
  g.fillStyle = lg(g, 0, -r, 0, r, [[0, '#ffe59a'], [1, GOLD2]]); g.beginPath(); g.arc(0, 0, r, 0, PI2); g.fill();
  g.fillStyle = RED2; g.beginPath(); g.arc(0, 0, r * 0.8, 0, PI2); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = r * 0.06; for (let i = 0; i < 12; i++) { const a = i / 12 * PI2; g.beginPath(); g.arc(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, r * 0.07, 0, PI2); g.stroke(); }
  g.fillStyle = GOLD; heartP(g, -r * 0.27, 0, r * 0.5); g.fill(); g.fillStyle = '#ffe9a8'; heartP(g, r * 0.27, 0, r * 0.5); g.fill();
  g.strokeStyle = RED2; g.lineWidth = r * 0.05; heartP(g, -r * 0.27, 0, r * 0.5); g.stroke(); heartP(g, r * 0.27, 0, r * 0.5); g.stroke();
  g.restore();
}
function flowerCluster(g, x, y, r, seed) {
  const cols = ['#ffb3c7', '#ffe0ea', '#ff8fb0', '#fff', '#ffd0dc']; let s = seed;
  const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#2f6b3a'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(x + (R() - .5) * r * 2.2, y + (R() - .3) * r, r * .5, r * .22, R() * 3, 0, PI2); g.fill(); }
  for (let i = 0; i < 16; i++) { const px = x + (R() - .5) * r * 2, py = y + (R() - .5) * r * 1.3, pr = r * (.25 + R() * .25); g.fillStyle = cols[i % 5]; g.beginPath(); g.arc(px, py, pr, 0, PI2); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(px - pr * .2, py - pr * .2, pr * .35, 0, PI2); g.fill(); }
}
function pillar(g, x, y0, y1, w) {
  g.fillStyle = lg(g, x, 0, x + w, 0, [[0, RED3], [.3, '#b01820'], [.55, '#d4262c'], [1, RED3]]); g.fillRect(x, y0, w, y1 - y0);
  g.fillStyle = GOLD2; g.fillRect(x - 2, y0, w + 4, 6); g.fillRect(x - 2, y1 - 8, w + 4, 8);
  g.strokeStyle = GOLD; g.lineWidth = 2.2; g.lineCap = 'round'; // rồng vàng cuộn
  g.beginPath(); for (let y = y0 + 14; y < y1 - 14; y += 4) { const u = (y - y0) / 26; g.lineTo(x + w / 2 + Math.sin(u) * (w * .36), y); } g.stroke();
  g.fillStyle = GOLD; for (let y = y0 + 24; y < y1 - 20; y += 34) { g.beginPath(); g.arc(x + w / 2 + Math.sin((y - y0) / 26) * (w * .36), y, 2.2, 0, PI2); g.fill(); }
}
function lantern(g, x, y, r, t, ph) {
  const sw = Math.sin(t * 1.3 + ph) * 0.06; g.save(); g.translate(x, y); g.rotate(sw);
  g.strokeStyle = GOLD2; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -y); g.lineTo(0, 0); g.stroke();
  const gl = g.createRadialGradient(0, r, 1, 0, r, r * 3); gl.addColorStop(0, 'rgba(255,170,60,.45)'); gl.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gl; g.fillRect(-r * 3, -r * 2, r * 6, r * 6);
  g.fillStyle = GOLD2; g.fillRect(-r * .45, 0, r * .9, 3);
  g.fillStyle = lg(g, -r, 0, r, 0, [[0, '#a40f16'], [.5, '#ff4a3a'], [1, '#a40f16']]); g.beginPath(); g.ellipse(0, r + 3, r, r * 1.05, 0, 0, PI2); g.fill();
  g.strokeStyle = 'rgba(255,210,120,.55)'; g.lineWidth = 1; for (let i = -1; i <= 1; i++) { g.beginPath(); g.ellipse(0, r + 3, r * Math.abs(i) * .7 + .01, r * 1.05, 0, 0, PI2); g.stroke(); }
  g.fillStyle = GOLD2; g.fillRect(-r * .45, r * 2 + 2, r * .9, 3);
  g.strokeStyle = GOLD; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, r * 2 + 5); g.lineTo(0, r * 2 + 15); g.stroke(); g.fillStyle = '#e03030'; g.fillRect(-2, r * 2 + 12, 4, 7);
  g.restore();
}

/* ---------- Lễ đường (dựng một lần, vẽ lại khi đổi cỡ) ---------- */
function buildHall(S) {
  const c = document.createElement('canvas'); c.width = Math.round(400 * S); c.height = Math.round(700 * S);
  const g = c.getContext('2d'); g.scale(S, S);
  // tường
  g.fillStyle = lg(g, 0, 0, 0, 250, [[0, '#2a0709'], [.3, '#5c0f14'], [1, '#7d1a1f']]); g.fillRect(0, 0, 400, 252);
  g.strokeStyle = 'rgba(242,193,78,.1)'; g.lineWidth = 1; for (let x = 0; x < 400; x += 14) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 250); g.stroke(); } for (let y = 30; y < 250; y += 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(400, y); g.stroke(); }
  // trần & xà
  g.fillStyle = lg(g, 0, 0, 0, 34, [[0, '#1c0507'], [1, '#4a0c10']]); g.fillRect(0, 0, 400, 34);
  g.fillStyle = GOLD2; g.fillRect(0, 31, 400, 4); g.fillStyle = GOLD; g.fillRect(0, 33, 400, 1.5);
  for (let x = 6; x < 400; x += 20) { g.fillStyle = '#7d1a1f'; g.beginPath(); g.arc(x + 4, 14, 6, 0, PI2); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 1; g.stroke(); g.fillStyle = GOLD; g.beginPath(); g.arc(x + 4, 14, 1.8, 0, PI2); g.fill(); }
  // ban công hai bên (tầng 2)
  for (const side of [0, 1]) {
    const x0 = side ? 338 : 0; g.save(); g.translate(x0, 0);
    g.fillStyle = '#1b0508'; g.fillRect(0, 84, 62, 120);
    g.strokeStyle = 'rgba(242,193,78,.35)'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 12, 84); g.lineTo(i * 12, 204); g.stroke(); } for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(0, 90 + j * 24); g.lineTo(62, 90 + j * 24); g.stroke(); }
    g.fillStyle = lg(g, 0, 60, 0, 84, [[0, '#2a0709'], [1, '#8f0f17']]); g.beginPath(); g.moveTo(-4, 84); g.lineTo(66, 84); g.lineTo(60, 64); g.lineTo(2, 64); g.closePath(); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, 84); g.lineTo(66, 84); g.stroke(); g.fillStyle = GOLD2; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 12 + 2, 86, 3, 0, Math.PI); g.fill(); }
    g.fillStyle = RED2; g.fillRect(0, 168, 62, 8); g.fillStyle = GOLD2; g.fillRect(0, 166, 62, 3);
    g.fillStyle = '#c4161c'; for (let i = 0; i < 9; i++) g.fillRect(3 + i * 7, 138, 3, 28); g.fillStyle = GOLD2; g.fillRect(0, 134, 62, 5);
    g.fillStyle = lg(g, 0, 176, 0, 252, [[0, '#a8141b'], [1, '#6b0c12']]); g.fillRect(0, 176, 62, 76);
    for (let i = 0; i < 3; i++) xiEmblem(g, 31, 196 + i * 0 + 0, 0); xiEmblem(g, 31, 214, 12);
    g.strokeStyle = GOLD; g.lineWidth = 1.5; rr(g, 4, 180, 54, 66, 4); g.stroke();
    g.restore();
  }
  // phông sân khấu: màn nhung đỏ
  g.fillStyle = lg(g, 0, 84, 0, 232, [[0, '#7a1019'], [1, '#4a0910']]); g.fillRect(66, 84, 268, 150);
  for (let x = 66; x < 334; x += 9) { g.fillStyle = (x / 9) % 2 ? 'rgba(0,0,0,.18)' : 'rgba(255,120,120,.07)'; g.fillRect(x, 84, 9, 150); }
  g.fillStyle = lg(g, 0, 84, 0, 112, [[0, GOLD2], [1, '#7a1019']]); g.beginPath(); g.moveTo(62, 84); g.lineTo(338, 84); for (let i = 0; i <= 12; i++) g.quadraticCurveTo(338 - i * 23 - 11.5, 118, 338 - (i + 1) * 23, 84); g.fill(); // diềm vàng
  g.fillStyle = GOLD; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(327 - i * 23 + 0, 100, 2.5, 0, PI2); g.fill(); }
  // cổng tròn + song hỷ lớn
  g.fillStyle = 'rgba(255,200,120,.12)'; g.beginPath(); g.arc(200, 150, 50, 0, PI2); g.fill();
  xiEmblem(g, 200, 148, 34);
  // rồng - phượng vàng hai bên (hoa văn cuộn)
  for (const s of [-1, 1]) {
    g.save(); g.translate(200 + s * 76, 150); g.scale(s, 1); g.strokeStyle = GOLD; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-16, 60); g.bezierCurveTo(-20, 20, 10, 30, 6, 0); g.bezierCurveTo(2, -30, -24, -20, -14, -48); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.moveTo(6, 0); g.bezierCurveTo(26, -4, 34, 14, 26, 28); g.stroke(); g.beginPath(); g.moveTo(-14, -48); g.bezierCurveTo(-4, -64, 14, -56, 18, -44); g.stroke();
    g.fillStyle = GOLD; g.beginPath(); g.ellipse(20, -44, 8, 5, .4, 0, PI2); g.fill(); g.fillStyle = RED2; g.beginPath(); g.arc(22, -45, 1.8, 0, PI2); g.fill();
    for (let k = 0; k < 4; k++) { g.fillStyle = GOLD; g.beginPath(); g.ellipse(-6 + k * 4, 40 - k * 28, 5, 2.4, -0.6, 0, PI2); g.fill(); }
    g.restore();
  }
  // hoa trang trí cổng vòm + nến
  for (const s of [-1, 1]) { const bx = 200 + s * 128; for (let i = 0; i < 4; i++) flowerCluster(g, bx - s * 4, 112 + i * 30, 15, 11 + i * 7 + (s > 0 ? 3 : 0)); }
  // trụ hai bên + bảng treo
  pillar(g, 0, 30, 700, 20); pillar(g, 380, 30, 700, 20);
  for (const x of [50, 332]) { g.fillStyle = RED; g.fillRect(x, 84, 18, 130); g.fillStyle = GOLD; g.fillRect(x, 84, 18, 3); g.fillRect(x, 211, 18, 3); heartP(g, x + 9, 104, 6); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 2, 120, 14, 84); g.fillStyle = GOLD; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + 9, 134 + k * 18, 3, 0, PI2); g.fill(); } g.fillStyle = GOLD; for (let k = 0; k < 4; k++) g.fillRect(x + 1 + k * 4.5, 214, 2, 8); }
  // sàn gỗ (phối cảnh)
  g.fillStyle = lg(g, 0, 244, 0, 700, [[0, '#3b1410'], [.5, '#5a2418'], [1, '#2c0f0c']]); g.fillRect(0, 244, 400, 456);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let x = -500; x <= 900; x += 46) { g.beginPath(); g.moveTo(200 + (x - 200) * 0.18, 244); g.lineTo(x, 700); g.stroke(); }
  for (let i = 0, y = 250; y < 700; i++, y += 8 + i * 1.6) { g.strokeStyle = 'rgba(255,170,90,.06)'; g.beginPath(); g.moveTo(0, y); g.lineTo(400, y); g.stroke(); }
  g.fillStyle = 'rgba(255,200,120,.05)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(200, 330 + i * 120, 140, 34, 0, 0, PI2); g.fill(); }
  // thảm đỏ
  g.fillStyle = lg(g, 0, 240, 0, 700, [[0, '#a8101a'], [1, '#c4161c']]); g.beginPath(); g.moveTo(166, 244); g.lineTo(234, 244); g.lineTo(262, 700); g.lineTo(138, 700); g.closePath(); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 2.5; g.beginPath(); g.moveTo(168, 244); g.lineTo(140, 700); g.moveTo(232, 244); g.lineTo(260, 700); g.stroke(); g.strokeStyle = 'rgba(242,193,78,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(172, 244); g.lineTo(147, 700); g.moveTo(228, 244); g.lineTo(253, 700); g.stroke();
  for (let i = 0; i < 4; i++) { const y = 300 + i * 120, k = 1 + (y - 244) / 456 * .7; xiEmblem(g, 200, y, 11 * k); }
  // cánh hoa trên thảm
  for (let i = 0; i < 40; i++) { const y = 260 + Math.random() * 430, hw = 26 + (y - 244) / 456 * 26; g.fillStyle = Math.random() < .5 ? '#ffb3c7' : '#ffe0ea'; g.beginPath(); g.ellipse(200 + (Math.random() - .5) * hw * 1.6, y, 2.3, 1.3, Math.random() * 3, 0, PI2); g.fill(); }
  // ghế đẩu
  for (const tb of GBO_TABLES) for (let k = 0; k < 4; k++) {
    const sp = { x: tb.x + SEAT_OFF[k][0], y: tb.y + SEAT_OFF[k][1] };
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(sp.x, sp.y + 3, 12, 4, 0, 0, PI2); g.fill();
    g.fillStyle = GOLD2; g.fillRect(sp.x - 7, sp.y - 6, 2.5, 9); g.fillRect(sp.x + 4.5, sp.y - 6, 2.5, 9);
    g.fillStyle = lg(g, sp.x - 11, 0, sp.x + 11, 0, [[0, '#8f0f17'], [.5, '#e0343a'], [1, '#8f0f17']]); g.beginPath(); g.ellipse(sp.x, sp.y - 6, 11, 5.5, 0, 0, PI2); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 1.2; g.stroke();
  }
  // ===== lễ đài tròn =====
  const sx = 200, sy = 215;
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(sx, sy + 28, 150, 22, 0, 0, PI2); g.fill();
  g.fillStyle = lg(g, 0, sy, 0, sy + 30, [[0, '#a8101a'], [1, '#5c0a10']]); g.beginPath(); g.ellipse(sx, sy + 20, 140, 34, 0, 0, PI2); g.fill(); g.fillRect(sx - 140, sy - 2, 280, 22);
  g.beginPath(); g.ellipse(sx, sy + 20, 140, 34, 0, 0, Math.PI); g.fill();
  g.fillStyle = GOLD; for (let i = 0; i < 14; i++) { const a = Math.PI * (i + .5) / 14, px = sx + Math.cos(a) * 130, py = sy + 18 + Math.sin(a) * 31; g.beginPath(); g.arc(px, py, 3, 0, PI2); g.fill(); }
  g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.ellipse(sx, sy + 20, 140, 34, 0, 0, Math.PI); g.stroke();
  g.fillStyle = lg(g, 0, sy - 34, 0, sy + 30, [[0, '#f5d58a'], [1, '#c8963a']]); g.beginPath(); g.ellipse(sx, sy - 2, 140, 34, 0, 0, PI2); g.fill();
  g.strokeStyle = GOLD2; g.lineWidth = 3; g.stroke(); g.fillStyle = lg(g, 0, sy - 28, 0, sy + 26, [[0, '#9a1620'], [1, '#c4161c']]); g.beginPath(); g.ellipse(sx, sy - 2, 124, 29, 0, 0, PI2); g.fill();
  g.strokeStyle = 'rgba(242,193,78,.6)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(sx, sy - 2, 106, 24, 0, 0, PI2); g.stroke();
  // bậc thang
  for (let i = 0; i < 3; i++) { const yy = 236 + i * 7, w = 62 + i * 14; g.fillStyle = lg(g, 0, yy, 0, yy + 7, [[0, '#d8a84a'], [1, '#9a6a1c']]); g.beginPath(); g.ellipse(sx, yy, w, 6, 0, 0, Math.PI); g.fill(); g.fillStyle = '#a8101a'; g.fillRect(sx - w, yy - 1, w * 2, 1); }
  g.fillStyle = '#b01820'; g.beginPath(); g.moveTo(sx - 30, 236); g.lineTo(sx + 30, 236); g.lineTo(sx + 44, 262); g.lineTo(sx - 44, 262); g.closePath(); g.fill();
  // nến + hoa hai bên chân đài
  for (const s of [-1, 1]) { const bx = sx + s * 150; flowerCluster(g, bx, 232, 14, 77 + s * 3); g.fillStyle = '#fff2c8'; g.fillRect(bx - 2, 214, 4, 12); g.fillStyle = '#ffd45a'; g.beginPath(); g.ellipse(bx, 211, 2.4, 4, 0, 0, PI2); g.fill(); }
  // biển chữ trang trí (cuộn băng rôn) — chữ vẽ động ở drawBanner
  g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, 54, 42, 296, 46, 8); g.fill();
  g.fillStyle = lg(g, 0, 36, 0, 84, [[0, '#d82a30'], [1, '#8f0f17']]); rr(g, 50, 36, 300, 46, 8); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 2.5; rr(g, 53, 39, 294, 40, 6); g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(242,193,78,.6)'; rr(g, 58, 44, 284, 30, 4); g.stroke();
  for (const s of [0, 1]) { const x = s ? 352 : 48; g.fillStyle = GOLD; g.beginPath(); g.arc(x, 59, 7, 0, PI2); g.fill(); g.fillStyle = GOLD2; g.beginPath(); g.arc(x, 59, 3.5, 0, PI2); g.fill(); }
  g.fillStyle = GOLD; heartP(g, 200, 40, 5); g.fill(); // trái tim giữa viền
  // cửa lớn phía dưới
  g.fillStyle = '#1a0507'; g.beginPath(); g.moveTo(148, 700); g.lineTo(148, 660); g.quadraticCurveTo(200, 622, 252, 660); g.lineTo(252, 700); g.closePath(); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,200,120,.15)'; g.beginPath(); g.moveTo(156, 700); g.lineTo(156, 664); g.quadraticCurveTo(200, 634, 244, 664); g.lineTo(244, 700); g.fill();
  // vignette
  const v = g.createRadialGradient(200, 360, 160, 200, 360, 460); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = v; g.fillRect(0, 0, 400, 700);
  return c;
}
function buildTable(S, n) {
  const w = 76, h = 56, c = document.createElement('canvas'); c.width = Math.round(w * S); c.height = Math.round(h * S); const g = c.getContext('2d'); g.scale(S, S); g.translate(w / 2, h / 2 + 4);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 12, 30, 9, 0, 0, PI2); g.fill();
  g.fillStyle = '#7a3a1a'; g.fillRect(-4, 4, 8, 12);
  g.fillStyle = lg(g, -28, 0, 28, 0, [[0, '#9a1019'], [.5, '#d4262c'], [1, '#9a1019']]); g.beginPath(); g.ellipse(0, 4, 28, 15, 0, 0, Math.PI); g.lineTo(28, 0); g.lineTo(-28, 0); g.fill();
  g.fillStyle = lg(g, 0, -15, 0, 12, [[0, '#fff1d0'], [1, '#e8c9a0']]); g.beginPath(); g.ellipse(0, 0, 28, 15, 0, 0, PI2); g.fill(); g.strokeStyle = GOLD2; g.lineWidth = 1.5; g.stroke();
  for (let i = 0; i < 6; i++) { g.fillStyle = GOLD; g.beginPath(); g.arc(-24 + i * 9.6, 11 + Math.sin(i / 5 * Math.PI) * 2, 1.4, 0, PI2); g.fill(); }
  for (const [px, py] of [[-14, -4], [14, -4], [-10, 6], [10, 6]]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(px, py, 5, 2.6, 0, 0, PI2); g.fill(); g.strokeStyle = '#c4161c'; g.lineWidth = .8; g.stroke(); }
  g.fillStyle = '#6b1a1a'; g.beginPath(); g.ellipse(0, -1, 4, 2.2, 0, 0, PI2); g.fill(); g.fillStyle = '#ffd1dc'; g.beginPath(); g.arc(-2, -5, 2.5, 0, PI2); g.arc(2, -6, 2.5, 0, PI2); g.arc(0, -8, 2.5, 0, PI2); g.fill(); g.fillStyle = '#ffb3c7'; g.beginPath(); g.arc(0, -5, 1.3, 0, PI2); g.fill();
  g.fillStyle = RED2; g.beginPath(); g.arc(0, 18, 6, 0, PI2); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 1; g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 18.5);
  return c;
}

/* ---------- Nhân vật chibi (tự thiết kế) ---------- */
const SKINS = [['#ffe3cf', '#f3c4a4'], ['#f8d3b4', '#e5ac84'], ['#eebd98', '#d3956a'], ['#e0a982', '#c0805a']];
const HAIRS = ['#1d1620', '#2e1d17', '#4a2c1b', '#17202e', '#5a3e57', '#7a4a28'];
const OUT = [['#2a9d8f', '#1b6e65'], ['#3a78c9', '#254f8a'], ['#8e5bd0', '#5d3a96'], ['#e08a2c', '#a85e12'], ['#e0609a', '#a8386f'], ['#5aa84a', '#37742c'], ['#f2efe6', '#bdb59d'], ['#3fb8d8', '#2a7e96']];
function look(p) {
  const h = p.h, fem = p.fem;
  return { skin: SKINS[h % 4], hair: HAIRS[(h >>> 3) % HAIRS.length], hs: fem ? ['long', 'bun', 'twin', 'bob', 'pony'][(h >>> 6) % 5] : ['short', 'topknot', 'pony', 'side'][(h >>> 6) % 4], out: OUT[(h >>> 9) % OUT.length], acc: (h >>> 13) % 5 };
}
function drawPerson(g, p, x, y, t, scale) {
  const L = look(p), fem = p.fem, role = p.role, sit = p.state === 'sit', walk = p.state === 'walk' && Math.hypot(p.tx - p.x, p.ty - p.y) > 2;
  const em = p.emote && p.emote.until > G.now ? p.emote.t : null, fight = G.duel && (G.duel.a === p || G.duel.b === p) && G.duel.phase === 'fight';
  const bob = walk ? Math.abs(Math.sin(p.ph * 1.2)) * 2.4 : Math.sin(t * 2 + p.h) * .5;
  let lean = 0; if (fight) { lean = Math.sin(t * 9 + (G.duel.a === p ? 0 : 2)) * 3; }
  const red = p.white ? '#f6f6f6' : role ? '#c4161c' : L.out[0], red2 = p.white ? '#c8ccd2' : role ? '#8f0f17' : L.out[1], dm = p.dmg || 0;
  g.save(); g.translate(x, y); g.scale(scale, scale);
  g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(p.lie ? 0 : 0, 1, p.lie ? 28 : 13, 4, 0, 0, PI2); g.fill();
  if (p.lie) { g.translate(26, -7 - (p.lift || 0) * 8); g.rotate(-Math.PI / 2); }
  const by = (sit ? 6 : 0) - bob;
  g.translate(lean * (G.duel && G.duel.a === p ? 1 : -1), by);
  // tóc sau
  g.fillStyle = L.hair; if (fem && (L.hs === 'long' || role === 'bride')) { rr(g, -14, -44, 28, 40, 10); g.fill(); } else if (L.hs === 'bun' || L.hs === 'twin') { /* sau đầu */ }
  if (role === 'bride') { g.fillStyle = 'rgba(255,60,80,.45)'; g.beginPath(); g.moveTo(-14, -44); g.lineTo(14, -44); g.lineTo(20, -2); g.lineTo(-20, -2); g.closePath(); g.fill(); }
  // chân
  if (!sit) { const s = walk ? Math.sin(p.ph * 1.2) * 3 : 0; g.fillStyle = '#2a1a1e'; const kk = fight ? Math.max(0, Math.sin(t * 13 + (G.duel.a === p ? 0 : 1.7))) : 0; rr(g, -7 + s, -5, 6, 6, 2); g.fill(); rr(g, 1 - s + kk * 9, -5 - kk * 7, 6, 6, 2); g.fill(); }
  // thân
  if (fem) { // váy xòe
    g.fillStyle = lg(g, -14, 0, 14, 0, [[0, red2], [.5, red], [1, red2]]); g.beginPath(); g.moveTo(-8, -24); g.lineTo(8, -24); g.lineTo(sit ? 15 : 14, -1); g.quadraticCurveTo(0, 3, sit ? -15 : -14, -1); g.closePath(); g.fill();
    g.strokeStyle = role ? GOLD : 'rgba(255,255,255,.55)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(sit ? -15 : -14, -2); g.quadraticCurveTo(0, 2, sit ? 15 : 14, -2); g.stroke();
  } else {
    g.fillStyle = lg(g, -10, 0, 10, 0, [[0, red2], [.5, red], [1, red2]]); rr(g, -9, -25, 18, 22, 4); g.fill();
    g.fillStyle = red2; g.fillRect(-9, -9, 18, 3); g.strokeStyle = role ? GOLD : 'rgba(255,255,255,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-9, -5); g.lineTo(9, -5); g.stroke();
  }
  g.fillStyle = role ? GOLD : '#f4efe0'; g.beginPath(); g.moveTo(-5, -25); g.lineTo(0, -17); g.lineTo(5, -25); g.closePath(); g.fill(); // cổ áo chữ V
  g.fillStyle = fem ? red2 : '#3a2a22'; rr(g, -8, -13, 16, 3.2, 1.5); g.fill(); // dây lưng
  if (role) { g.fillStyle = GOLD; g.beginPath(); g.arc(0, -11.4, 2.2, 0, PI2); g.fill(); if (role === 'groom') { g.fillStyle = '#ff3b4a'; g.beginPath(); g.arc(-4, -21, 3.6, 0, PI2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-4, -21, 1.3, 0, PI2); g.fill(); } else { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -17, 2.2, 0, PI2); g.arc(-2.8, -15.4, 1.7, 0, PI2); g.arc(2.8, -15.4, 1.7, 0, PI2); g.fill(); } }
  // tay
  const wave = em === 'wave' || em === 'win', sw = walk ? Math.sin(p.ph * 1.2) * 3 : 0, hit = fight ? Math.sin(t * 9 + (G.duel.a === p ? 0 : 2)) : 0;
  g.fillStyle = red; for (const s of [-1, 1]) {
    let ax = s * 10.5, ay = -21, bx = s * 12.5, byy = -11 + (s > 0 ? sw : -sw);
    if (wave && s > 0) { bx = 13; byy = -30 + Math.sin(t * 10) * 4; } if (em === 'win') { bx = s * 13; byy = -31 + Math.sin(t * 9 + s) * 3; } if (em === 'lose') { byy = -6; bx = s * 8; }
    if (fight && s > 0) { bx = 13 + hit * 5; byy = -22 - Math.abs(hit) * 7; }
    g.strokeStyle = red; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, byy); g.stroke(); g.fillStyle = L.skin[0]; g.beginPath(); g.arc(bx, byy + 1, 2.9, 0, PI2); g.fill();
    if (fight && s > 0) { g.save(); g.translate(bx, byy - 2); g.rotate(-.7 + hit * .8); g.fillStyle = '#ff7aa8'; rr(g, -2, -9, 7, 11, 3); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); g.restore(); }
  }
  // đầu
  g.fillStyle = L.hair; // tóc sau đầu
  if (L.hs === 'bun' || role === 'groom' && L.hs === 'topknot') { g.beginPath(); g.arc(0, -50, 6, 0, PI2); g.fill(); }
  if (L.hs === 'twin') { g.beginPath(); g.arc(-13, -41, 5.5, 0, PI2); g.arc(13, -41, 5.5, 0, PI2); g.fill(); }
  if (L.hs === 'pony') { g.beginPath(); g.ellipse(14, -36, 4, 9, -.5, 0, PI2); g.fill(); }
  g.fillStyle = lg(g, -13, -45, 13, -22, [[0, L.skin[0]], [1, L.skin[1]]]); g.beginPath(); g.ellipse(0, -34, 13.5, 12.5, 0, 0, PI2); g.fill();
  const av = p.avatar && p.avatar.complete && p.avatar.naturalWidth ? p.avatar : null;
  if (av) { g.save(); g.beginPath(); g.ellipse(0, -34, 12, 11, 0, 0, PI2); g.clip(); const s = 26 / Math.min(av.naturalWidth, av.naturalHeight); g.drawImage(av, -av.naturalWidth * s / 2, -34 - av.naturalHeight * s / 2, av.naturalWidth * s, av.naturalHeight * s); g.restore(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, -34, 12, 11, 0, 0, PI2); g.stroke(); }
  else {
    const closed = em === 'lose' ? 0 : (Math.sin(t * 0.9 + p.h) > .985 ? 1 : 0);
    g.fillStyle = 'rgba(255,120,140,.45)'; g.beginPath(); g.ellipse(-8, -30, 3.2, 2, 0, 0, PI2); g.ellipse(8, -30, 3.2, 2, 0, 0, PI2); g.fill();
    g.fillStyle = '#2a1a22'; if (closed) { g.fillRect(-8, -34, 5, 1.2); g.fillRect(3, -34, 5, 1.2); } else { g.beginPath(); g.ellipse(-5.5, -34, 2.1, 2.8, 0, 0, PI2); g.ellipse(5.5, -34, 2.1, 2.8, 0, 0, PI2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-6.2, -35, .8, 0, PI2); g.arc(4.8, -35, .8, 0, PI2); g.fill(); }
    g.strokeStyle = '#a0404c'; g.lineWidth = 1.1; g.beginPath(); if (em === 'lose') g.arc(0, -25, 2.4, Math.PI * 1.1, Math.PI * 1.9); else g.arc(0, -29.5, 2.6, .2, Math.PI - .2); g.stroke();
    if (em === 'lose') { g.fillStyle = '#7ec8ff'; g.beginPath(); g.ellipse(-8.5, -29 + (t * 8 % 5), 1.2, 2, 0, 0, PI2); g.fill(); }
  }
  // vết thương: xước mặt, băng dán, thâm mắt
  if (dm > 0.08 && !av) { g.save(); g.globalAlpha = Math.min(1, dm * 2.2); g.strokeStyle = '#d62839'; g.lineWidth = 1.05; g.lineCap = 'round';
    for (const [x1, y1, x2, y2] of [[-11, -39, -5, -28], [-9.5, -40, -3.5, -30], [-12, -35, -7, -27]]) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    g.beginPath(); g.moveTo(5, -38); g.lineTo(11, -31); g.moveTo(3.5, -36.5); g.lineTo(8, -30); g.stroke();
    if (dm > 0.35) { g.save(); g.translate(8, -28); g.rotate(.5); g.fillStyle = '#f1d7b0'; g.fillRect(-3.5, -1.3, 7, 2.6); g.fillRect(-1.3, -3.5, 2.6, 7); g.restore(); }
    if (dm > 0.55) { g.fillStyle = 'rgba(120,50,150,.55)'; g.beginPath(); g.ellipse(-5.5, -34, 3.6, 3.1, 0, 0, PI2); g.fill(); }
    if (dm > 0.75) { g.fillStyle = '#c4162a'; g.beginPath(); g.ellipse(2.5, -24.5, 1.1, 2.2, 0, 0, PI2); g.fill(); }
    g.restore(); }
  // tóc trước
  g.fillStyle = L.hair; g.beginPath(); g.moveTo(-14, -34); g.bezierCurveTo(-16, -52, 16, -52, 14, -34); g.bezierCurveTo(11, -41, 4, -44, 0, -43); g.bezierCurveTo(-4, -44, -11, -41, -14, -34); g.fill();
  if (L.hs === 'side') { g.beginPath(); g.moveTo(-14, -38); g.quadraticCurveTo(-18, -26, -12, -24); g.lineTo(-12, -38); g.fill(); }
  if (L.hs === 'bob') { g.beginPath(); g.moveTo(-14, -36); g.quadraticCurveTo(-17, -24, -11, -22); g.lineTo(-11, -36); g.moveTo(14, -36); g.quadraticCurveTo(17, -24, 11, -22); g.lineTo(11, -36); g.fill(); }
  if (dm > 0.06) { g.save(); g.strokeStyle = L.hair; g.lineWidth = 1.7; g.lineCap = 'round'; const n = 5 + Math.round(dm * 9); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - .5) * 2.7, len = 4 + dm * 9 + Math.sin(t * 18 + i * 2.1) * 1.8, bx = Math.cos(a) * 11.5, by2 = -34 + Math.sin(a) * 11; g.beginPath(); g.moveTo(bx, by2); g.quadraticCurveTo(bx + Math.cos(a + .6) * len * .6, by2 + Math.sin(a + .6) * len * .6, bx + Math.cos(a - .3) * len, by2 + Math.sin(a - .3) * len); g.stroke(); } g.restore(); }
  // mũ / trâm cài
  if (role === 'groom') { // mũ quan đen cánh chuồn
    g.fillStyle = '#17121a'; rr(g, -11, -54, 22, 12, 4); g.fill(); g.fillStyle = GOLD; g.fillRect(-11, -45, 22, 2.6); for (const s of [-1, 1]) { g.fillStyle = '#17121a'; g.beginPath(); g.ellipse(s * 17, -45, 7, 2.6, 0, 0, PI2); g.fill(); g.strokeStyle = GOLD; g.lineWidth = .8; g.stroke(); } g.fillStyle = '#ff3b4a'; g.beginPath(); g.arc(0, -52, 2, 0, PI2); g.fill();
  } else if (role === 'bride') { // mão phượng
    g.fillStyle = GOLD; g.beginPath(); g.moveTo(-12, -45); g.lineTo(-9, -57); g.lineTo(-4, -49); g.lineTo(0, -61); g.lineTo(4, -49); g.lineTo(9, -57); g.lineTo(12, -45); g.closePath(); g.fill(); g.fillStyle = '#ff3b6a'; g.beginPath(); g.arc(0, -52, 2.2, 0, PI2); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = .9; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(s * (11 + k * 1.5), -43); g.lineTo(s * (13 + k * 2.2), -28 + Math.sin(t * 2 + k) * 1.2); g.stroke(); g.fillStyle = '#ff9bb0'; g.beginPath(); g.arc(s * (13 + k * 2.2), -27 + Math.sin(t * 2 + k) * 1.2, 1.4, 0, PI2); g.fill(); }
  } else if (p.white) { g.fillStyle = '#fff'; rr(g, -9, -52, 18, 9, 3); g.fill(); g.fillStyle = '#e02030'; g.fillRect(-1.2, -51, 2.4, 6); g.fillRect(-3.4, -49.2, 6.8, 2.4);
  } else if (L.hs === 'topknot') { g.fillStyle = L.hair; g.beginPath(); g.arc(0, -51, 5, 0, PI2); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-5, -52); g.lineTo(5, -50); g.stroke(); }
  else if (L.acc === 0) { g.fillStyle = L.out[0]; heartP(g, 9, -46, 4); g.fill(); } // nơ nhỏ
  if (p.lie) { g.save(); for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.1, sx = Math.cos(a) * 11, sy = -52 + Math.sin(a) * 3.5; g.fillStyle = '#ffd23f'; g.beginPath(); for (let i = 0; i < 10; i++) { const aa = i * Math.PI / 5, r = i % 2 ? 1.6 : 3.4; g.lineTo(sx + Math.cos(aa) * r, sy + Math.sin(aa) * r); } g.closePath(); g.fill(); } g.restore(); }
  g.restore();
}
function brawlCloud(g, cx, cy, t) {
  g.save(); g.translate(cx, cy);
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI2 + t * 3, r = 13 + Math.sin(t * 9 + i * 1.7) * 4, px = Math.cos(a) * r, py = Math.sin(a) * r * .7, pr = 9 + Math.sin(t * 7 + i) * 2.5; g.fillStyle = i % 2 ? '#e7e3dc' : '#cfcac2'; g.beginPath(); g.arc(px, py, pr, 0, PI2); g.fill(); }
  g.fillStyle = '#f7f4ee'; for (let i = 0; i < 5; i++) { const a = -i * 1.3 + t * 4; g.beginPath(); g.arc(Math.cos(a) * 9, Math.sin(a) * 6 - 2, 8 + Math.sin(t * 8 + i) * 2, 0, PI2); g.fill(); }
  for (let i = 0; i < 7; i++) { const a = t * 6 + i * 0.9 + Math.sin(t * 3 + i) * 1.2, r = 16 + Math.abs(Math.sin(t * 11 + i * 2)) * 11; const fx = Math.cos(a) * r, fy = Math.sin(a) * r * .75;
    if (i % 3 === 0) { g.fillStyle = '#2a1a1e'; rr(g, fx - 3.5, fy - 2.5, 7, 5, 2); g.fill(); } else { g.fillStyle = SKINS[i % 3][0]; g.beginPath(); g.arc(fx, fy, 3.3, 0, PI2); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .8; g.stroke(); } }
  for (let i = 0; i < 4; i++) { const a = t * 7 + i * 1.6, sx = Math.cos(a) * 24, sy = Math.sin(a) * 17 - 4; g.fillStyle = i % 2 ? '#ffd23f' : '#fff'; g.beginPath(); for (let k = 0; k < 10; k++) { const aa = k * Math.PI / 5 + t * 6, r = k % 2 ? 1.6 : 3.6; g.lineTo(sx + Math.cos(aa) * r, sy + Math.sin(aa) * r); } g.closePath(); g.fill(); }
  g.restore();
}
function drawStretcher(g, x, y) {
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 1, 34, 4, 0, 0, PI2); g.fill();
  g.strokeStyle = '#8a8f98'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-34, -15); g.lineTo(34, -15); g.moveTo(-22, -15); g.lineTo(-22, -2); g.moveTo(22, -15); g.lineTo(22, -2); g.stroke();
  g.fillStyle = '#d9c9a0'; rr(g, -31, -17, 62, 5, 2.5); g.fill(); g.strokeStyle = '#a8946a'; g.lineWidth = .9; g.stroke();
  g.fillStyle = '#e02030'; g.fillRect(-1, -16.5, 2, 4); g.fillRect(-2.5, -15.5, 5, 2); g.restore();
}
function labelPlate(g, x, y, text, fem, extra, gold) {
  g.font = 'bold 9px "Segoe UI", Roboto, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.min(86, g.measureText(text).width + 12 + (extra ? 6 : 0)); g.save();
  g.fillStyle = gold ? 'rgba(80,10,16,.82)' : 'rgba(10,10,20,.62)'; rr(g, x - w / 2, y - 6.5, w, 13, 6.5); g.fill();
  g.strokeStyle = gold ? GOLD : fem ? '#ff8fb8' : '#7ec0ff'; g.lineWidth = gold ? 1.4 : 1; g.stroke();
  g.fillStyle = gold ? '#ffe9a8' : '#fff'; g.fillText(text, x, y + .5); g.restore();
}
/* biểu tượng quà tặng (vẽ bằng hình, không phụ thuộc emoji) */
function giftIcon(g, key, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const O = () => { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .9; g.stroke(); };
  if (key === 'rose') { g.strokeStyle = '#2f8a3c'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, 9); g.stroke(); g.fillStyle = '#2f8a3c'; g.beginPath(); g.ellipse(3, 6, 3, 1.3, -.6, 0, PI2); g.fill(); g.fillStyle = '#e0243c'; g.beginPath(); g.arc(0, -2, 5.4, 0, PI2); g.fill(); O(); g.strokeStyle = '#8f0f24'; g.lineWidth = 1; g.beginPath(); g.arc(0, -2, 2.6, .5, 4.5); g.stroke(); }
  else if (key === 'pig') { g.fillStyle = '#ffb3c7'; g.beginPath(); g.arc(0, 0, 6.4, 0, PI2); g.fill(); O(); g.beginPath(); g.moveTo(-5, -4); g.lineTo(-6.5, -9); g.lineTo(-1.5, -6); g.moveTo(5, -4); g.lineTo(6.5, -9); g.lineTo(1.5, -6); g.fill(); g.fillStyle = '#ff8fb0'; g.beginPath(); g.ellipse(0, 1.6, 3.2, 2.4, 0, 0, PI2); g.fill(); g.fillStyle = '#7a2a44'; g.fillRect(-1.6, 1, 1, 1.4); g.fillRect(.7, 1, 1, 1.4); g.beginPath(); g.arc(-2.8, -2.4, .9, 0, PI2); g.arc(2.8, -2.4, .9, 0, PI2); g.fill(); }
  else if (key === 'donut') { g.fillStyle = '#d99a52'; g.beginPath(); g.arc(0, 0, 7, 0, PI2); g.fill(); O(); g.fillStyle = '#ff7fb0'; g.beginPath(); g.arc(0, 0, 5.6, 0, PI2); g.fill(); g.fillStyle = '#3a1c10'; g.beginPath(); g.arc(0, 0, 2, 0, PI2); g.fill(); const c = ['#fff', '#ffe14a', '#5ad0ff', '#fff']; for (let i = 0; i < 6; i++) { g.fillStyle = c[i % 4]; g.fillRect(Math.cos(i * 1.05) * 3.8 - .5, Math.sin(i * 1.05) * 3.8 - .5, 2, 1); } }
  else if (key === 'tiktok') { g.fillStyle = '#111'; g.beginPath(); g.arc(0, 0, 7, 0, PI2); g.fill(); for (const [dx, col] of [[-.9, '#25f4ee'], [.9, '#fe2c55'], [0, '#fff']]) { g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); g.moveTo(dx + 1, -4); g.lineTo(dx + 1, 2.5); g.arc(dx - .6, 2.5, 1.8, 0, PI2); g.moveTo(dx + 1, -4); g.quadraticCurveTo(dx + 2, -1.5, dx + 4.5, -1.5); g.stroke(); } }
  else if (key === 'fheart') { g.fillStyle = '#ff3b6a'; heartP(g, 0, 0, 6); g.fill(); O(); g.fillStyle = '#ffd7b5'; g.beginPath(); g.ellipse(0, 5, 3, 1.6, 0, 0, PI2); g.fill(); }
  else if (key === 'perfume') { g.fillStyle = '#d8b4ff'; rr(g, -4.5, -2, 9, 8, 2); g.fill(); O(); g.fillStyle = '#ffd45a'; g.fillRect(-2, -5, 4, 3); g.fillStyle = '#fff'; g.fillRect(-3, 0, 2, 4); g.fillStyle = '#ff9bd0'; g.beginPath(); g.arc(4, -6, 1.1, 0, PI2); g.arc(6, -4, 1, 0, PI2); g.fill(); }
  else { g.fillStyle = '#ffd45a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3 : 7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); O(); }
  g.restore();
}
function iconKeyOf(name, team) {
  const n = String(name || '').toLowerCase();
  if (/rose|hoa hồng/.test(n)) return 'rose'; if (/pig|heo/.test(n)) return 'pig'; if (/dough|donut|bánh/.test(n)) return 'donut';
  if (/tiktok/.test(n)) return 'tiktok'; if (/finger|tim ngón/.test(n)) return 'fheart'; if (/perfume|nước hoa/.test(n)) return 'perfume';
  return team === 'A' ? 'rose' : team === 'B' ? 'tiktok' : 'star';
}
