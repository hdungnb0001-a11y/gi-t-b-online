/* ================= VÒNG LẶP, ĐỒ HOẠ, GIAO DIỆN, KẾT NỐI, GIẢ LẬP ================= */
const $ = (s) => document.querySelector(s);
const cv = $('#cv'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, B = 1, OX = 0, OY = 0, hallC = null, tableC = [], lastBuild = 0;
const isPhone = /iPhone|iPad|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth < 900);
function resize() {
  W = innerWidth; H = innerHeight; DPR = Math.min(window.devicePixelRatio || 1, isPhone ? 3 : 4);
  B = Math.min(W / 400, H / 700); while (W * DPR * H * DPR > 16e6 && DPR > 1) DPR -= 0.25;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  OX = (W - 400 * B) / 2; OY = (H - 700 * B) / 2;
  const S = Math.min(B * DPR, 4); if (!hallC || Math.abs(S - lastBuild) > 0.01) { hallC = buildHall(S); tableC = GBO_TABLES.map((t) => buildTable(S, t.n)); lastBuild = S; }
}
addEventListener('resize', resize); resize();

/* ---------- Hiệu ứng ---------- */
const FX = G.fx;
const MED = [{ h: 3141592, fem: false, white: true }, { h: 2718281, fem: true, white: true }].map((m) => Object.assign(m, { role: null, state: 'walk', x: 0, y: 0, tx: 0, ty: 0, ph: 0, dmg: 0, stage: false }));
function fxAdd(o) { if (FX.length < 500) FX.push(o); }
A.burst = (x, y, kind) => {
  if (kind === 'confetti' || kind === 'wedding') { for (let i = 0; i < (kind === 'wedding' ? 110 : 60); i++) fxAdd({ k: 'conf', x: rnd(20, 380), y: rnd(-20, 60), vx: rnd(-20, 20), vy: rnd(30, 90), r: rnd(0, 6), vr: rnd(-6, 6), life: rnd(3, 6), c: pick(['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#fff', '#f72585']) }); }
  if (kind === 'wedding') for (let i = 0; i < 18; i++) fxAdd({ k: 'heart', x: rnd(120, 280), y: rnd(150, 230), vx: rnd(-14, 14), vy: rnd(-60, -25), life: rnd(2, 4), s: rnd(5, 11), c: '#ff5c8a' });
  if (kind === 'firework') { const c = pick(['#ffd166', '#ff4d6d', '#4cc9f0', '#fff']); for (let i = 0; i < 36; i++) { const a = i / 36 * PI2, sp = rnd(40, 110); fxAdd({ k: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rnd(.8, 1.4), c }); } }
  if (kind === 'hair') { for (let i = 0; i < 6; i++) fxAdd({ k: 'strand', x, y, vx: rnd(-70, 70), vy: rnd(-70, -10), r: rnd(0, 6), vr: rnd(-12, 12), life: rnd(.7, 1.3), c: pick(['#1d1620', '#4a2c1b', '#2e1d17', '#7a4a28']) }); }
  if (kind === 'broken') { fxAdd({ k: 'broken', x, y, life: 2.2, t: 0 }); for (let i = 0; i < 12; i++) fxAdd({ k: 'spark', x, y, vx: rnd(-80, 80), vy: rnd(-90, 20), life: rnd(.5, 1), c: '#ff5c5c' }); }
  if (kind === 'hit') { fxAdd({ k: 'text', x: x + rnd(-14, 14), y: y + rnd(-6, 6), vy: -26, life: .7, t: pick(['BỐP!', 'CHÁT!', 'BỘP!', 'ÁI!']), c: '#ffd166', s: 13 }); for (let i = 0; i < 6; i++) fxAdd({ k: 'spark', x, y, vx: rnd(-60, 60), vy: rnd(-60, 20), life: .4, c: '#fff' }); }
};
A.floatText = (x, y, t, c, s = 11) => fxAdd({ k: 'text', x, y, vy: -22, life: 1.6, t, c: c || '#ffe08a', s });
A.gift = (p, name, xu, count, pts, team, tier) => {
  const key = iconKeyOf(name, team);
  A.floatText(p.x, p.y - 64, '+' + Math.round(pts), tier === 2 ? '#ffd23f' : '#fff', tier === 2 ? 15 : 12);
  for (let i = 0; i < Math.min(8, 2 + count + tier * 3); i++) fxAdd({ k: 'icon', key, x: p.x + rnd(-12, 12), y: p.y - 40, vx: rnd(-16, 16), vy: rnd(-70, -35), life: rnd(1.1, 1.8), s: 1 + tier * .35 });
  if (tier >= 1) A.burst(p.x, p.y - 50, 'firework');
  if (tier === 2) A.burst(200, 100, 'confetti');
  A.sound('ding', tier); A.logLine((p.fem ? '👩' : '👨') + ' ' + p.name + ' tặng ' + name + (count > 1 ? ' x' + count : '') + ' (+' + Math.round(pts) + ' điểm)' + (team ? ' • đội ' + team : ''));
};
A.guard = (p) => fxAdd({ k: 'ban', x: p.x, y: p.y - 66, life: 1.8 });
A.avatar = (p, url) => { try { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { p.avatar = im; }; im.src = url; } catch (e) {} };
A.sound = (n, a) => { Snd.play(n, a); if (n === 'steal' || n === 'laugh') crowdLaugh(); };
A.say = (t) => Snd.say(t);
function crowdLaugh() { if (G.now - (crowdLaugh.t || -9) < 2.5) return; crowdLaugh.t = G.now; for (const p of G.players.values()) if (isHere(p) && !p.stage && Math.random() < .5) fxAdd({ k: 'text', x: p.x, y: p.y - 60, vy: -18, life: 1.4, t: pick(['HAHA', 'ha ha', 'hihi', '😂']), c: '#fff', s: 9 }); }
A.logLine = A.log = (s) => { G.log.push({ s, at: G.now }); if (G.log.length > 40) G.log.shift(); };
A.hint = (s) => A.logLine('💡 ' + s);
A.toast = (title, msg, kind) => { G.toasts.push({ title, msg: msg || '', kind: kind || 'info', t: 0 }); if (G.toasts.length > 6) G.toasts.shift(); };
let dirty = false; A.dirty = () => { dirty = true; };

/* ---------- Cập nhật chuyển động ---------- */
const inTable = (x, y) => GBO_TABLES.some((t) => ((x - t.x) / 33) ** 2 + ((y - t.y) / 19) ** 2 < 1);
function moveP(p, dt) {
  if (!p.here) return;
  p.ph += dt * 9;
  if (p.state === 'walk') {
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
    if (d < 2) {
      p.x = p.tx; p.y = p.ty;
      if (p.goal === 'sit') p.state = 'sit'; else if (p.goal === 'exit') p.state = 'gone'; else p.state = 'stand';
      return;
    }
    const sp = (p.rush ? 170 : p.stage || p.goal === 'stage' ? 90 : 72) * dt; let nx = p.x + dx / d * Math.min(sp, d), ny = p.y + dy / d * Math.min(sp, d);
    if (p.goal !== 'sit' || true) { if (inTable(nx, ny) && !(p.goal === 'sit' && Math.hypot(p.tx - nx, p.ty - ny) < 22)) { if (!inTable(nx, p.y)) ny = p.y; else if (!inTable(p.x, ny)) nx = p.x; else { nx = p.x + dy / d * sp; ny = p.y - dx / d * sp; } } }
    if (Math.abs(nx - p.x) > 0.05) p.face = nx > p.x ? 1 : -1; p.x = nx; p.y = ny;
    if (Math.floor(p.ph / 2) !== p._st && !G.muteSteps && Math.random() < .12) { p._st = Math.floor(p.ph / 2); Snd.play('step'); }
  }
}
function update(dt) {
  tickRules(dt);
  for (const p of G.players.values()) { moveP(p, dt); if (p.bubble && p.bubble.until < G.now) p.bubble = null; }
  for (const t of G.toasts.slice(0, 1)) { t.t += dt; const L = G.toasts.length > 3 ? 2 : (t.kind === 'steal' ? 4.6 : 3.6); if (t.t > L) G.toasts.shift(); }
  for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.life -= dt; if (f.life <= 0) { FX.splice(i, 1); continue; } if (f.vx !== undefined) f.x += f.vx * dt; if (f.vy !== undefined) f.y += f.vy * dt; if (f.k === 'conf') { f.r += f.vr * dt; f.vx *= .995; } if (f.k === 'spark') { f.vy += 90 * dt; f.vx *= .98; } if (f.k === 'heart') f.vx += Math.sin(G.t * 3 + f.x) * 8 * dt; if (f.t !== undefined && f.k === 'broken') f.t += dt; }
  if (Math.random() < dt * 1.2) fxAdd({ k: 'petal', x: rnd(40, 360), y: -6, vx: rnd(-8, 8), vy: rnd(12, 26), r: rnd(0, 6), vr: rnd(-2, 2), life: rnd(10, 18), c: pick(['#ffb3c7', '#ffe0ea', '#fff']) });
}

/* ---------- Vẽ ---------- */
function fit(g, text, maxW, size, weight) { let s = size; g.font = (weight || 'bold') + ' ' + s + 'px "Segoe UI", Roboto, "Noto Sans", sans-serif'; while (g.measureText(text).width > maxW && s > 8) { s -= .5; g.font = (weight || 'bold') + ' ' + s + 'px "Segoe UI", Roboto, "Noto Sans", sans-serif'; } return s; }
function drawBanner(g) {
  const gr = byId(G.groom), br = byId(G.bride), d = G.duel; let title, line, tc = '#ffe9a8';
  const flash = G.banner.flash > G.now && Math.floor(G.t * 3) % 2 === 0;
  if (d) { title = 'ĐÁNH GHEN!'; line = shortName(d.a.name, 13) + '  VS  ' + shortName(d.b.name, 13); tc = '#ffd166'; }
  else if (flash && G.steal) { title = (G.steal.fem ? 'GIỰT CHỒNG!' : 'GIỰT BỒ!'); line = shortName(byId(G.steal.thief)?.name, 12) + ' ✂ ' + shortName(byId(G.steal.victim)?.name, 12); tc = '#ff8a9a'; }
  else if (G.paired && gr && br) { title = 'Happy Wedding'; line = shortName(gr.name, 14) + '  +  ' + shortName(br.name, 14); }
  else if (G.invite) { const f = byId(G.invite.from), t = byId(G.invite.to); title = 'LỜI CẦU HÔN'; line = shortName(f?.name, 12) + ' → ' + shortName(t?.name, 12) + '  (' + Math.max(0, Math.ceil(G.invite.until - G.now)) + 's)'; tc = '#ff9bc0'; }
  else if (gr || br) { title = 'ĐANG TÌM DUYÊN'; line = (gr ? shortName(gr.name, 13) : '?') + '  +  ' + (br ? shortName(br.name, 13) : '?'); }
  else { title = 'CHÀO MỪNG ĐẾN LỄ ĐƯỜNG'; line = 'Tặng quà để leo top 1 nam – nữ!'; }
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  fit(g, title, 270, 17); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 4; g.fillStyle = tc; if (title === 'Happy Wedding') g.font = 'italic bold 19px "Brush Script MT","Segoe Script",cursive'; g.fillText(title, 200, 51);
  g.shadowBlur = 0; fit(g, line, 270, 12.5); g.fillStyle = '#fff'; g.fillText(line, 200, 68); g.restore();
}
function pill(g, x, y, w, h, fill, stroke) { rr(g, x, y, w, h, h / 2); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } }
function drawBoards(g) {
  const mk = (fem, x, title, col) => {
    const list = [...G.players.values()].filter((p) => isHere(p) && p.fem === fem && p.pts > 0).sort((a, b) => b.pts - a.pts).slice(0, 4);
    g.save(); g.fillStyle = 'rgba(15,3,6,.7)'; rr(g, x, 90, 60, 84, 6); g.fill(); g.strokeStyle = col; g.lineWidth = 1; g.stroke();
    g.fillStyle = col; g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.fillText(title, x + 30, 100);
    g.textAlign = 'left'; list.forEach((p, i) => { g.fillStyle = i === 0 ? '#ffd166' : '#fff'; g.font = (i === 0 ? 'bold ' : '') + '7.5px sans-serif'; g.fillText((i + 1) + '.' + Array.from(p.name).slice(0, 7).join(''), x + 4, 111 + i * 16); g.fillStyle = '#ffd7a0'; g.font = '6.5px sans-serif'; g.fillText(Math.round(p.pts) + ' đ', x + 9, 118.5 + i * 16); });
    if (!list.length) { g.fillStyle = '#c9a'; g.font = '7px sans-serif'; g.textAlign = 'center'; g.fillText('chưa có ai', x + 30, 128); }
    g.restore();
  };
  mk(false, 3, 'TOP NAM', '#7ec0ff'); mk(true, 337, 'TOP NỮ', '#ff8fb8');
}
function drawDuelHud(g) {
  const d = G.duel; if (!d) return;
  const tot = d.pa + d.pb || 1, fa = clamp(d.pa / tot, .04, .96), x = 74, w = 252, y = 92;
  g.save(); g.fillStyle = 'rgba(10,2,5,.78)'; rr(g, x - 4, y - 6, w + 8, 66, 8); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = '#2a2a3a'; rr(g, x, y, w, 11, 5.5); g.fill();
  g.save(); rr(g, x, y, w, 11, 5.5); g.clip(); g.fillStyle = lg(g, x, 0, x + w, 0, [[0, '#ff5c8a'], [1, '#ff9b6a']]); g.fillRect(x, y, w * fa, 11); g.fillStyle = lg(g, x, 0, x + w, 0, [[0, '#4cc9f0'], [1, '#2a7fd4']]); g.fillRect(x + w * fa, y, w * (1 - fa), 11); g.restore();
  g.fillStyle = '#fff'; g.fillRect(x + w * fa - 1, y - 2, 2, 15);
  g.font = 'bold 8px sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(Math.round(d.pa), x + 4, y + 5.8); g.textAlign = 'right'; g.fillText(Math.round(d.pb), x + w - 4, y + 5.8);
  g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.font = 'bold 10px sans-serif';
  g.fillText(d.phase === 'prep' ? 'Chuẩn bị... ' + Math.max(0, Math.ceil(CFG.duelPrepSec - (G.now - d.t0))) : 'Còn ' + Math.max(0, Math.ceil(CFG.duelSec - (G.now - d.t0))) + ' giây', 200, y + 22);
  const row = (yy, col, lab, leg) => { g.font = 'bold 8px sans-serif'; g.fillStyle = col; g.textAlign = 'left'; g.fillText(lab, x + 2, yy); leg.forEach((l, i) => { giftIcon(g, l[0], x + 112 + i * 46, yy, .85); g.fillStyle = '#fff'; g.font = '7.5px sans-serif'; g.fillText(l[2] + ' xu', x + 121 + i * 46, yy + 1); }); };
  row(y + 36, '#ffb3c7', 'Phe A cổ vũ ' + shortName(d.a.name, 7), CFG.legendA); row(y + 50, '#9bdcff', 'Phe B cổ vũ ' + shortName(d.b.name, 7), CFG.legendB);
  g.restore();
}
function drawToast(g) {
  const t = G.toasts[0]; if (!t) return; const a = Math.min(1, t.t / .25), out = Math.min(1, Math.max(0, ((t.kind === 'steal' ? 4.6 : 3.6) - t.t) / .3));
  const col = { steal: '#ff3b5c', love: '#ff6fa5', duel: '#ffb020', win: '#37d67a', lose: '#ffb020', sad: '#9aa8c0', info: '#f2c14e' }[t.kind] || '#f2c14e';
  const sc = .8 + .2 * a + (t.t < .25 ? .06 * Math.sin(t.t * 25) : 0);
  g.save(); g.globalAlpha = Math.min(a, out); g.translate(200, 548); g.scale(sc, sc);
  g.fillStyle = 'rgba(12,2,6,.86)'; rr(g, -170, -30, 340, 60, 12); g.fill(); g.strokeStyle = col; g.lineWidth = 2.2; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, t.title, 320, 16); g.fillStyle = col; g.fillText(t.title, 0, -12);
  g.fillStyle = '#fff'; const words = t.msg.split(' '); let l1 = '', l2 = ''; fit(g, t.msg.length > 60 ? t.msg.slice(0, 60) : t.msg, 320, 11.5, 'normal'); const ms = g.font;
  for (const w of words) { if (g.measureText((l1 + ' ' + w).trim()).width < 318 && !l2) l1 = (l1 + ' ' + w).trim(); else l2 = (l2 + ' ' + w).trim(); }
  g.font = ms; if (l2) { g.fillText(l1, 0, 5); g.fillText(shortName(l2, 52), 0, 19); } else g.fillText(l1, 0, 10);
  g.restore();
}
function wrapBubble(g, text, maxW) { const w = text.split(' '), lines = []; let cur = ''; for (const x of w) { if (g.measureText((cur + ' ' + x).trim()).width > maxW && cur) { lines.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); } if (cur) lines.push(cur); return lines.slice(0, 3); }
function drawBubble(g, p) {
  const b = p.bubble; if (!b) return; const sc = p.stage ? .95 : (.82 + (p.y - 262) / 416 * .22);
  g.save(); g.font = '9px "Segoe UI", Roboto, sans-serif'; const lines = wrapBubble(g, b.text, 96), w = Math.min(104, Math.max(...lines.map((l) => g.measureText(l).width)) + 10), h = lines.length * 11 + 6;
  let bx = clamp(p.x, w / 2 + 2, 398 - w / 2), by = p.y - 62 * sc - h - 4 - (p.state === 'sit' ? -6 : 0);
  g.globalAlpha = Math.min(1, (b.until - G.now) / .5); g.fillStyle = b.sys ? 'rgba(120,10,20,.92)' : 'rgba(255,255,255,.95)'; rr(g, bx - w / 2, by, w, h, 6); g.fill();
  g.beginPath(); g.moveTo(clamp(p.x, bx - w / 2 + 8, bx + w / 2 - 8) - 4, by + h - .5); g.lineTo(p.x, by + h + 5); g.lineTo(clamp(p.x, bx - w / 2 + 8, bx + w / 2 - 8) + 4, by + h - .5); g.fill();
  g.fillStyle = b.sys ? '#fff' : '#222'; g.textAlign = 'center'; g.textBaseline = 'top'; lines.forEach((l, i) => g.fillText(l, bx, by + 3 + i * 11)); g.restore();
}
function drawFx(g, under) {
  for (const f of FX) {
    const a = Math.min(1, f.life * 2);
    switch (f.k) {
      case 'conf': case 'petal': g.save(); g.globalAlpha = Math.min(1, f.life); g.translate(f.x, f.y); g.rotate(f.r); g.fillStyle = f.c; if (f.k === 'petal') { g.beginPath(); g.ellipse(0, 0, 3, 1.7, 0, 0, PI2); g.fill(); } else g.fillRect(-2.5, -1.2, 5, 2.4); g.restore(); break;
      case 'heart': g.save(); g.globalAlpha = a; g.fillStyle = f.c; heartP(g, f.x, f.y, f.s); g.fill(); g.restore(); break;
      case 'spark': g.save(); g.globalAlpha = a; g.fillStyle = f.c; g.shadowColor = f.c; g.shadowBlur = 6; g.beginPath(); g.arc(f.x, f.y, 1.8, 0, PI2); g.fill(); g.restore(); break;
      case 'text': g.save(); g.globalAlpha = a; g.font = 'bold ' + f.s + 'px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.65)'; g.strokeText(f.t, f.x, f.y); g.fillStyle = f.c; g.fillText(f.t, f.x, f.y); g.restore(); break;
      case 'icon': g.save(); g.globalAlpha = a; giftIcon(g, f.key, f.x, f.y, f.s); g.restore(); break;
      case 'broken': { const k = f.t; g.save(); g.globalAlpha = Math.min(1, f.life); g.translate(f.x, f.y - k * 14); const s = 16; g.fillStyle = '#ff3b5c'; g.save(); g.translate(-k * 12, k * 18); g.rotate(-k * .5); g.beginPath(); g.moveTo(0, s * .35); g.bezierCurveTo(-s * 1.1, -s * .4, -s * .5, -s * 1.1, 0, -s * .45); g.lineTo(2, -4); g.lineTo(-2, 2); g.closePath(); g.fill(); g.restore(); g.save(); g.translate(k * 12, k * 18); g.rotate(k * .5); g.beginPath(); g.moveTo(0, s * .35); g.bezierCurveTo(s * 1.1, -s * .4, s * .5, -s * 1.1, 0, -s * .45); g.lineTo(2, -4); g.lineTo(-2, 2); g.closePath(); g.fill(); g.restore(); g.restore(); break; }
      case 'strand': g.save(); g.globalAlpha = a; g.translate(f.x, f.y); g.rotate(f.r); g.strokeStyle = f.c; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(0, -3, 5, 1); g.stroke(); g.restore(); break;
      case 'ban': g.save(); g.globalAlpha = a; g.strokeStyle = '#ff2a3a'; g.lineWidth = 3; g.beginPath(); g.arc(f.x, f.y, 9, 0, PI2); g.moveTo(f.x - 6.5, f.y - 6.5); g.lineTo(f.x + 6.5, f.y + 6.5); g.stroke(); g.restore(); break;
    }
  }
}
function render() {
  const g = ctx; g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.fillStyle = '#1a0507'; g.fillRect(0, 0, W, H);
  g.setTransform(DPR * B, 0, 0, DPR * B, OX * DPR, OY * DPR);
  g.save(); g.beginPath(); g.rect(0, 0, 400, 700); g.clip();
  g.drawImage(hallC, 0, 0, 400, 700);
  const t = G.t; // đèn lồng
  [[24, 36, 8], [70, 34, 9], [130, 34, 8], [270, 34, 8], [330, 34, 9], [376, 36, 8]].forEach(([x, y, r], i) => lantern(g, x, y, r, t, i * 1.7));
  [[100, 222, 7], [300, 222, 7]].forEach(([x, y, r], i) => { lantern(g, x, y - 0, 0.01, t, 0); });
  // ánh sáng nhấp nháy quanh lễ đài
  g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(200, 190, 10, 200, 190, 150); gl.addColorStop(0, 'rgba(255,190,90,' + (.16 + Math.sin(t * 3) * .03) + ')'); gl.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gl; g.fillRect(40, 60, 320, 200); g.restore();
  drawBanner(g);
  // vật thể xếp theo chiều sâu
  const items = [];
  GBO_TABLES.forEach((tb, i) => items.push({ y: tb.y + 14, f: () => g.drawImage(tableC[i], tb.x - 38, tb.y - 32, 76, 56) }));
  for (const p of G.players.values()) {
    if (!p.here || p.state === 'gone') continue;
    items.push({ y: p.y, f: () => {
      const inDuel = G.duel && (G.duel.a === p || G.duel.b === p), onStage = p.stage && !inDuel;
      const sc = onStage ? .98 : (.82 + clamp((p.y - 262) / 416, 0, 1.2) * .22);
      if (onStage) { g.save(); g.globalAlpha = .55; g.fillStyle = p.role === 'bride' ? '#ff9bc0' : '#ffd166'; g.beginPath(); g.ellipse(p.x, p.y + 1, 20, 6, 0, 0, PI2); g.fill(); g.restore(); }
      const fighting = G.duel && G.duel.phase === 'fight' && (G.duel.a === p || G.duel.b === p) && p.state !== 'walk';
      const ox = fighting ? Math.sin(t * 13 + p.h) * 4 : 0, oy = fighting ? -Math.abs(Math.sin(t * 9 + p.h)) * 3 : 0;
      drawPerson(g, p, p.x + ox, p.y + oy, t, sc);
      if (p.lie) return;
      const nm = shortName(p.name, 10);
      if (onStage) { const gr = p.role === 'groom'; labelPlate(g, p.x, p.y + 12, (gr ? 'Tân lang ' : 'Tân nương ') + shortName(p.name, 7), p.fem, true, true); g.save(); g.fillStyle = GOLD; g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.fillText('★ ' + Math.round(p.pts) + ' điểm', p.x, p.y + 27); g.restore(); }
      else labelPlate(g, p.x, p.y + (p.state === 'sit' ? 14 : 11), nm, p.fem, false, false);
    } });
  }
  const D = G.duel; if (D && D.phase === 'fight') items.push({ y: D.a.y + 1, f: () => brawlCloud(g, (D.a.x + D.b.x) / 2, D.a.y - 6, t) });
  const C = G.carry; if (C) {
    items.unshift({ y: C.y - 0.5, f: () => drawStretcher(g, C.x, C.y) });
    const moving = C.st !== 'load'; MED.forEach((m, i) => { m.x = C.x + (i ? 36 : -36); m.y = C.y + .5; m.tx = m.x + 10; m.ty = m.y; m.state = moving ? 'walk' : 'stand'; m.ph = t * 9 + i; items.push({ y: m.y, f: () => drawPerson(g, m, m.x, m.y, t, .92) }); });
  }
  items.sort((a, b) => a.y - b.y); items.forEach((it) => it.f());
  drawBoards(g); drawDuelHud(g);
  drawFx(g);
  for (const p of G.players.values()) if (p.here && p.bubble) drawBubble(g, p);
  // dòng thông báo phía dưới
  const rec = G.log.slice(-4); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; rec.forEach((l, i) => { const age = G.now - l.at, a = clamp(1 - (age - 12) / 6, 0, 1) * (.55 + i * .15); if (a <= 0) return; g.globalAlpha = a; g.font = '9px "Segoe UI", Roboto, sans-serif'; const tw = Math.min(380, g.measureText(l.s).width + 14); g.fillStyle = 'rgba(8,2,4,.72)'; rr(g, 200 - tw / 2, 584 + i * 15, tw, 13, 6.5); g.fill(); g.fillStyle = '#fff'; g.fillText(l.s.length > 70 ? l.s.slice(0, 69) + '…' : l.s, 200, 590.5 + i * 15); }); g.restore();
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 6; g.fillStyle = '#fff'; rr(g, 8, 652, 384, 42, 9); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#c4161c'; rr(g, 8, 652, 384, 5, 2.5); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#a8101a'; g.font = 'bold 9px "Segoe UI", Roboto, sans-serif'; g.fillText('HƯỚNG DẪN:  1 xu = 5 điểm  •  5 xu = 50 điểm  •  30 xu = 200 điểm', 200, 667);
  g.fillStyle = '#3a2a2c'; g.font = '8.3px "Segoe UI", Roboto, sans-serif'; g.fillText('Gõ: nam / nữ • bàn 1-6 • trái phải lên xuống • cầu hôn • đánh ghen @tên', 200, 679); g.fillStyle = '#7a5a5c'; g.font = '7.5px "Segoe UI", Roboto, sans-serif'; g.fillText('Muốn lên lễ đài: tặng quà vượt top 1 cùng giới', 200, 689); g.restore();
  drawToast(g);
  g.restore();
}

/* ---------- Lưu dữ liệu ---------- */
const SAVE = 'gbo.save.v1';
function save() { try { G.day = G.day || dayKey(); const rec = {}; for (const p of G.players.values()) if (p.pts > 0 || G.hi[p.id]) rec[p.id] = { name: p.name, fem: p.fem, pts: Math.round(p.pts), steals: p.steals, wins: p.wins }; localStorage.setItem(SAVE, JSON.stringify({ hi: G.hi, rec, hall: G.hall, day: G.day, t: Date.now() })); } catch (e) {} dirty = false; pushServer(); }
function load() {
  G.day = dayKey();
  try {
    const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (!d) return;
    G.hi = d.hi || {}; const same = d.day === G.day;
    if (same) Object.assign(G.hall, d.hall || {});
    for (const id in d.rec || {}) { const r = d.rec[id], p = getP(id, r.name); p.fem = !!r.fem; p.gset = true; if (same) { p.pts = r.pts || 0; p.steals = r.steals || 0; p.wins = r.wins || 0; } }
    if (!same) setTimeout(() => A.toast('Ngày mới', 'Điểm xếp hạng đã được làm mới. Bảng điểm cao nhất vẫn giữ.', 'info'), 800);
  } catch (e) {}
}
A.newDay = () => { newRound(); G.day = dayKey(); G.hall.weddings = G.hall.steals = G.hall.duels = 0; for (const p of G.players.values()) { p.steals = 0; p.wins = 0; } A.toast('Ngày mới', 'Điểm xếp hạng đã được làm mới. Bảng điểm cao nhất vẫn giữ.', 'info'); save(); };
const net = { base: '', key: '', es: null, beat: 0, lastId: '', on: false, status: '' };
function pushServer() { if (!net.on || !net.base || sim.on) return; try { const arr = Object.entries(G.hi).map(([id, r]) => ({ id, name: r.name, fem: r.fem ? 1 : 0, pts: r.hi, steals: r.steals, wins: r.wins })); fetch(net.base + '/api/players?key=' + encodeURIComponent(net.key), { method: 'POST', headers: { 'X-HHT': '1', 'Content-Type': 'application/json' }, body: JSON.stringify(arr) }).catch(() => {}); } catch (e) {} }
async function pullServer() { try { const r = await fetch(net.base + '/api/players?key=' + encodeURIComponent(net.key)); const d = await r.json(); for (const x of d.players || []) { const h = G.hi[x.id] || (G.hi[x.id] = { name: x.name, fem: !!x.fem, hi: 0, steals: 0, wins: 0 }); h.hi = Math.max(h.hi, x.pts || 0); h.steals = Math.max(h.steals, x.steals || 0); h.wins = Math.max(h.wins, x.wins || 0); } renderBoard(); } catch (e) {} }

/* ---------- Kết nối TikTok qua máy chủ ---------- */
function setStatus(s) { net.status = s; const e = $('#stat'); if (e) e.textContent = s; }
function fromServer(ev) {
  const u = ev.user || {};
  switch (ev.type) {
    case 'status': if (ev.message) setStatus(ev.message); break;
    case 'present': for (const x of ev.users || []) handleTikTokEvent('join', x); break;
    case 'end': A.toast('Live đã kết thúc', 'Hẹn gặp lại buổi live sau!', 'info'); break;
    case 'gift': handleTikTokEvent('gift', u, { name: ev.giftName, xu: ev.diamonds, count: ev.repeat }); break;
    case 'chat': handleTikTokEvent('chat', u, ev.text); break;
    case 'like': handleTikTokEvent('like', u, ev.count); break;
    default: handleTikTokEvent(ev.type, u, ev.value);
  }
}
function openStream() {
  if (net.es) net.es.close();
  const es = net.es = new EventSource(net.base + '/events?key=' + encodeURIComponent(net.key) + '&last=' + encodeURIComponent(net.lastId));
  net.beat = Date.now();
  es.onmessage = (m) => { net.beat = Date.now(); if (m.lastEventId) net.lastId = m.lastEventId; try { fromServer(JSON.parse(m.data)); } catch (e) {} };
  es.onopen = () => { net.beat = Date.now(); };
  es.onerror = () => setStatus('Mất kết nối máy chủ, đang nối lại...');
}
async function goLive(base, user, key) {
  net.base = String(base || '').replace(/\/+$/, ''); net.key = key || ''; setStatus('Đang kết nối...');
  try {
    const h = await (await fetch(net.base + '/healthz')).json();
    if (h.needKey && !net.key) { setStatus('Máy chủ cần mã truy cập'); return false; }
    if (user) { const r = await fetch(net.base + '/api/connect?user=' + encodeURIComponent(user) + '&key=' + encodeURIComponent(net.key), { method: 'POST', headers: { 'X-HHT': '1' } }); if (!r.ok) { setStatus('Không kết nối được: ' + ((await r.json().catch(() => ({}))).error || r.status)); return false; } }
    net.on = true; sim.on = false; openStream(); pullServer(); setStatus('Đã nối máy chủ' + (user ? ' • @' + user : '')); setInterval(() => { if (net.on && !document.hidden && Date.now() - net.beat > 26000) openStream(); }, 5000);
    try { localStorage.setItem('gbo.net', JSON.stringify({ base: net.base, user, key })); } catch (e) {}
    return true;
  } catch (e) { setStatus('Không liên lạc được máy chủ: ' + net.base); return false; }
}

/* ---------- Giả lập (chơi thử, không cần TikTok) ---------- */
const BOTS = [['Minh Anh', 0], ['Thu Hà', 1], ['Quốc Bảo', 0], ['Ngọc Trinh', 1], ['Hoàng Long', 0], ['Mỹ Linh', 1], ['Tuấn Kiệt', 0], ['Bích Phương', 1], ['Đức Huy', 0], ['Khánh Vy', 1], ['Gia Bảo', 0], ['Thanh Tâm', 1], ['Văn Toàn', 0], ['Lan Chi', 1], ['Hải Đăng', 0], ['Phương Thảo', 1], ['Anh Tú', 0], ['Diễm My', 1], ['Trọng Nghĩa', 0], ['Kim Ngân', 1], ['Bảo Châu', 1], ['Việt Hùng', 0]];
const botU = (i) => ({ id: 'bot' + i, name: BOTS[i][0] });
const GIFTS = { rose: ['Rose', 1], pig: ['Piggy', 5], donut: ['Doughnut', 30], tiktok: ['TikTok', 1], fheart: ['Finger Heart', 5], perfume: ['Perfume', 20], big: ['Galaxy', 100] };
const sim = { on: false, auto: false, acc: 0, script: [] };
function simGift(u, key, n) { const g = GIFTS[key]; handleTikTokEvent('gift', u, { name: g[0], xu: g[1], count: n || 1 }); }
function later(ms, f) { sim.script.push({ at: G.now + ms / 1000, f }); }
function autoStep() {
  const here = [...G.players.values()].filter((p) => isHere(p) && p.id.startsWith('bot'));
  if (here.length < 10) { const i = Math.floor(Math.random() * BOTS.length); handleTikTokEvent('join', botU(i)); handleTikTokEvent('chat', botU(i), BOTS[i][1] ? 'nữ' : 'nam'); return; }
  const gr = byId(G.groom), br = byId(G.bride), r = Math.random(), anyone = pick(here), u = { id: anyone.id, name: anyone.name };
  if (G.duel) { if (G.duel.phase === 'fight') { const side = Math.random() < .5; const dk = pick(side ? ['rose', 'pig', 'donut'] : ['tiktok', 'fheart', 'perfume']); simGift(u, dk, 1); if (r < .4) handleTikTokEvent('chat', u, 'phe ' + (side ? 'A' : 'B')); if (r < .25) { const d = G.duel; simGift({ id: d.a.id, name: d.a.name }, 'pig', 1 + (Math.random() * 3 | 0)); } if (r > .85) { const d = G.duel; simGift({ id: d.b.id, name: d.b.name }, 'fheart', 1 + (Math.random() * 2 | 0)); } } return; }
  if (G.steal && G.now - G.steal.at < 8 && !G.duel) { const v = byId(G.steal.victim); if (v && v.id.startsWith('bot') && Math.random() < .6) { handleTikTokEvent('chat', { id: v.id, name: v.name }, 'đánh ghen @' + (byId(G.steal.fem ? G.bride : G.groom)?.name || '')); return; } }
  if (!G.paired && gr && br && !G.invite && r < .5) { const from = Math.random() < .5 ? gr : br, to = from === gr ? br : gr; handleTikTokEvent('chat', { id: from.id, name: from.name }, 'cầu hôn'); later(2500, () => handleTikTokEvent('chat', { id: to.id, name: to.name }, Math.random() < .85 ? 'đồng ý' : 'từ chối')); return; }
  if (G.paired && r < .09 && G.now - (sim.lastSteal || 0) > 30) { sim.lastSteal = G.now; const fem = Math.random() < .5, holder = byId(fem ? G.bride : G.groom); const cands = here.filter((p) => p.fem === fem && p !== holder); if (holder && cands.length) { const c = pick(cands), need = Math.max(0, holder.pts - c.pts), n = Math.ceil(need / 200) + 1; simGift({ id: c.id, name: c.name }, 'donut', Math.min(n, 60)); return; } }
  if (r < .30) { simGift(u, pick(['rose', 'rose', 'pig', 'tiktok', 'fheart']), 1 + (Math.random() * 3 | 0)); }
  else if (r < .38) simGift(u, pick(['donut', 'perfume']), 1);
  else if (r < .5) handleTikTokEvent('like', u, 1 + (Math.random() * 15 | 0));
  else if (r < .8) handleTikTokEvent('chat', u, pick(['bàn ' + (1 + (Math.random() * 6 | 0)), 'trái', 'phải 2', 'xuống', 'ngồi', 'giữa', 'chào cả nhà', 'đẹp quá', 'chúc mừng', 'lên', 'vẫy tay', 'giựt đi', 'bàn 3', 'hôn đi']));
  else if (r < .9) { const i = Math.floor(Math.random() * BOTS.length); handleTikTokEvent('join', botU(i)); }
  else if (r < .93) handleTikTokEvent('leave', u);
}
function simTick(dt) {
  const now = G.now; for (let i = sim.script.length - 1; i >= 0; i--) if (sim.script[i].at <= now) { const s = sim.script.splice(i, 1)[0]; try { s.f(); } catch (e) {} }
  if (!sim.auto) return; sim.acc += dt; if (sim.acc > 1.1) { sim.acc = rnd(0, .5); autoStep(); }
}

/* ---------- Giao diện ---------- */
function renderBoard() {
  const arr = Object.entries(G.hi).map(([id, r]) => ({ id, ...r })).sort((a, b) => b.hi - a.hi).slice(0, 10);
  $('#board').innerHTML = arr.length ? arr.map((r, i) => `<div><b>${i + 1}</b> ${r.fem ? '👩' : '👨'} ${esc(r.name)}<span>${r.hi} đ${r.steals ? ' • giựt ' + r.steals : ''}${r.wins ? ' • thắng ghen ' + r.wins : ''}</span></div>`).join('') : '<i>Chưa có dữ liệu</i>';
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function syncMute() { $('#bSnd').textContent = Snd.muted ? '🔇' : '🔊'; $('#bSnd').setAttribute('aria-label', Snd.muted ? 'Bật tiếng' : 'Tắt tiếng'); }
function initUI() {
  const help = (on) => { $('#help').hidden = !on; if (!on) try { localStorage.setItem('gbo.help', '1'); } catch (e) {} };
  $('#bHelp').onclick = () => help(true); $('#bHelp2').onclick = () => help(true); $('#hClose').onclick = () => help(false); $('#hOk').onclick = () => help(false);
  $('#help').onclick = (e) => { if (e.target.id === 'help') help(false); }; addEventListener('keydown', (e) => { if (e.key === 'Escape') help(false); });
  $('#bSnd').onclick = () => { Snd.unlock(); Snd.setMuted(!Snd.muted); syncMute(); if (!Snd.muted) Snd.play('ding', 0); };
  $('#bMenu').onclick = () => { $('#panel').classList.toggle('open'); renderBoard(); };
  $('#pClose').onclick = () => $('#panel').classList.remove('open');
  $('#cVoice').checked = Snd.voice; $('#cVoice').onchange = (e) => Snd.setVoice(e.target.checked);
  $('#tA').value = CFG.teamA.join(', '); $('#tB').value = CFG.teamB.join(', ');
  const stored = (() => { try { return JSON.parse(localStorage.getItem('gbo.teams') || 'null'); } catch (e) { return null; } })();
  if (stored) { CFG.teamA = stored.a; CFG.teamB = stored.b; $('#tA').value = stored.a.join(', '); $('#tB').value = stored.b.join(', '); }
  $('#tSave').onclick = () => { const f = (s) => s.split(',').map((x) => x.trim()).filter(Boolean); CFG.teamA = f($('#tA').value); CFG.teamB = f($('#tB').value); try { localStorage.setItem('gbo.teams', JSON.stringify({ a: CFG.teamA, b: CFG.teamB })); } catch (e) {} A.toast('Đã lưu', 'Bộ quà đội A / đội B đã cập nhật', 'info'); };
  const su = () => ({ id: ($('#sUser').value || 'khach_thu').trim().toLowerCase().replace(/\s+/g, '_'), name: ($('#sUser').value || 'Khách Thử').trim() });
  $('#sChat').onclick = () => { handleTikTokEvent('chat', su(), $('#sText').value); $('#sText').value = ''; };
  $('#sText').onkeydown = (e) => { if (e.key === 'Enter') $('#sChat').click(); };
  $('#sJoin').onclick = () => handleTikTokEvent('join', su()); $('#sLeave').onclick = () => handleTikTokEvent('leave', su());
  $('#sLike').onclick = () => handleTikTokEvent('like', su(), 20);
  document.querySelectorAll('[data-gift]').forEach((b) => b.onclick = () => simGift(su(), b.dataset.gift, +$('#sCount').value || 1));
  $('#sAuto').onchange = (e) => { sim.auto = e.target.checked; sim.on = true; };
  $('#sReset').onclick = () => { if (confirm('Bắt đầu ván mới? Điểm xếp hạng hiện tại sẽ về 0 (bảng điểm cao nhất vẫn giữ).')) newRound(); };
  $('#sSelf').onclick = selfTest;
  $('#bStartSim').onclick = () => { startSim(); };
  $('#bStartLive').onclick = async () => { Snd.unlock(); const ok = await goLive($('#iSrv').value || location.origin, $('#iUser').value.replace(/^@/, '').trim(), $('#iKey').value.trim()); if (ok) $('#start').hidden = true; else $('#iErr').textContent = net.status; };
  const sv = (() => { try { return JSON.parse(localStorage.getItem('gbo.net') || 'null'); } catch (e) { return null; } })();
  $('#iSrv').value = (sv && sv.base) || (/^https?:/.test(location.protocol) && !/localhost:\d+\/?$/.test('') ? location.origin : ''); $('#iUser').value = (sv && sv.user) || ''; $('#iKey').value = (sv && sv.key) || '';
  const q = new URLSearchParams(location.search); if (q.get('server')) $('#iSrv').value = q.get('server'); if (q.get('user')) $('#iUser').value = q.get('user'); if (q.get('key')) $('#iKey').value = q.get('key');
  syncMute(); renderBoard();
}
function startSim() { Snd.unlock(); sim.on = true; sim.auto = true; $('#sAuto').checked = true; $('#start').hidden = true; setStatus('Chế độ chơi thử (giả lập)'); A.toast('Chơi thử', 'Khách giả lập đang vào lễ đường...', 'info'); }
function newRound() { for (const p of G.players.values()) { p.pts = 0; p.steals = 0; p.wins = 0; p.stage = false; p.role = null; if (p.here) { p.state = 'walk'; p.goal = 'sit'; const s = freeSeats(); if (s.length) sitAt(p, pick(s)); } } G.groom = G.bride = null; G.paired = false; G.invite = null; G.steal = null; G.duel = null; A.toast('Ván mới', 'Mời mọi người tặng quà để leo top!', 'info'); save(); }
async function selfTest() {
  const o = $('#selfOut'); o.hidden = false; o.textContent = 'Đang kiểm tra...'; const rows = [];
  const ok = (m) => rows.push('✔ ' + m), bad = (m) => rows.push('✖ ' + m);
  try { handleTikTokEvent('join', { id: 'kt_local', name: 'Kiểm Tra' }); handleTikTokEvent('chat', { id: 'kt_local', name: 'Kiểm Tra' }, 'bàn 2'); handleTikTokEvent('gift', { id: 'kt_local', name: 'Kiểm Tra' }, { name: 'Rose', xu: 1, count: 1 }); const p = byId('kt_local'); (p && p.here ? ok : bad)('Game nhận sự kiện (join/chat/quà)'); (p && Math.round(p.pts) === 5 ? ok : bad)('1 xu = 5 điểm'); } catch (e) { bad('Lỗi game: ' + e.message); }
  if (net.on) { try { await fetch(net.base + '/api/selftest?key=' + encodeURIComponent(net.key), { method: 'POST', headers: { 'X-HHT': '1' } }); await new Promise((r) => setTimeout(r, 1500)); const p = byId('kiem_tra'); (p && p.here ? ok : bad)('Sự kiện đi qua máy chủ về tới game'); } catch (e) { bad('Máy chủ không phản hồi'); } }
  else rows.push('… Chưa nối máy chủ TikTok (đang chạy thử trong trình duyệt)');
  o.innerHTML = rows.join('<br>');
}

/* ---------- Khởi động ---------- */
let last = performance.now(), acc = 0;
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); simTick(dt); render(); if (dirty) { acc += dt; if (acc > 4) { acc = 0; save(); } } requestAnimationFrame(frame); }
setInterval(() => { if (document.hidden) { update(.25); simTick(.25); } }, 250);
load(); initUI();
addEventListener('pagehide', () => save()); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
(function boot() {
  const q = new URLSearchParams(location.search);
  if (q.get('demo') === '1') { startSim(); }
  else if (q.get('server') && q.get('user')) { $('#bStartLive').click(); }
  else $('#start').hidden = false;
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
window.__GBO = { save, load, simStep: (d) => { const n = G.now; for (let i = sim.script.length - 1; i >= 0; i--) if (sim.script[i].at <= n) { const s = sim.script.splice(i, 1)[0]; s.f(); } }, G, CFG, handleTikTokEvent, update, render, sim, simGift, byId, newRound, autoStep, getP };
requestAnimationFrame(frame);
