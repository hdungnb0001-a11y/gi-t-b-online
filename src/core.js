/* ================= CẤU HÌNH & LUẬT CHƠI ================= */
const CFG = {
  // quà (xu) -> điểm xếp hạng: 1 xu = 5, 5 xu = 50, 30 xu = 200 (giữa các mốc nội suy, trên 30 xu tăng 6.5 điểm/xu)
  ptsTable: [[0, 0], [1, 5], [5, 50], [30, 200]],
  ptsAbove: 6.5,
  // quà theo đội khi đánh ghen. Tên quà TikTok khác nhau theo vùng nên có thể sửa trong bảng cài đặt (⚙)
  teamA: ['rose', 'hoa hồng', 'piggy', 'pig', 'heo', 'doughnut', 'donut', 'bánh vòng'],
  teamB: ['tiktok', 'finger heart', 'tim ngón', 'ice cream', 'panda', 'perfume', 'nước hoa'],
  legendA: [['rose', 'Hoa hồng', 1], ['pig', 'Heo con', 5], ['donut', 'Bánh vòng', 30]],
  legendB: [['tiktok', 'TikTok', 1], ['fheart', 'Tim ngón tay', 5], ['perfume', 'Nước hoa', 20]],
  inviteSec: 60, stealWindowSec: 150, duelPrepSec: 6, duelSec: 40, duelCooldownSec: 90,
  selfPower: 0.5, cheerPower: 0.35, likePower: 0.15,
  banSec: 30, maxHere: 60, idleExitSec: 40 * 60, stageIdleSec: 25 * 60,
};
function ptsForXu(xu) {
  xu = Math.max(0, +xu || 0); const T = CFG.ptsTable;
  for (let i = 1; i < T.length; i++) if (xu <= T[i][0]) { const [x0, y0] = T[i - 1], [x1, y1] = T[i]; return y0 + (y1 - y0) * (xu - x0) / (x1 - x0); }
  const L = T[T.length - 1]; return L[1] + (xu - L[0]) * CFG.ptsAbove;
}
const GBO_TABLES = (() => { const t = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) t.push({ n: r * 2 + c + 1, x: c ? 320 : 80, y: 335 + r * 120 }); return t; })();
const SEAT_OFF = [[-40, 4], [40, 4], [0, -25], [0, 29]];
const LAYOUT = { W: 400, H: 700, stageY: 245, walk: { x0: 22, x1: 378, y0: 262, y1: 678 }, groom: { x: 148, y: 192 }, bride: { x: 252, y: 192 }, door: { x: 200, y: 690 }, duelA: { x: 152, y: 345 }, duelB: { x: 248, y: 345 } };

const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9@ ]+/g, ' ').replace(/\s+/g, ' ').trim();
const shortName = (n, k = 14) => { n = String(n || '?'); const a = Array.from(n); return a.length > k ? a.slice(0, k - 1).join('') + '…' : n; };

/* ---------- Trạng thái ---------- */
const G = {
  players: new Map(), now: 0, t: 0,
  groom: null, bride: null, paired: false, invite: null, lastInviteNo: {},
  steal: null,          // {thief, victim, fem, at} cửa sổ đánh ghen
  duel: null,           // {a,b,phase,t0,pa,pb,fem}
  duelCool: 0, banner: { flash: 0, text: '' },
  fx: [], toasts: [], log: [], hall: { weddings: 0, steals: 0, duels: 0 },
  hi: {},               // điểm cao nhất mọi thời: id -> {name,fem,hi,steals,wins}
  events: [],           // hàng đợi sự kiện cho giao diện (âm thanh...)
};
const A = {}; // hàm do main.js gắn vào: A.toast, A.logLine, A.fx, A.sound

function getP(id, name, create = true) {
  id = String(id || '').trim() || 'khach'; let p = G.players.get(id);
  if (!p && create) {
    const h = hashStr(id), rec = G.hi[id];
    p = { id, name: name || id, fem: rec ? !!rec.fem : (h % 2 === 1), gset: !!rec, pts: 0, here: false, seen: 0, last: 0, side: null, avatar: null, h,
      x: LAYOUT.door.x, y: LAYOUT.door.y + 30, tx: 0, ty: 0, seat: null, state: 'walk', ph: Math.random() * 6, face: 1, bubble: null, emote: null, role: null, steals: 0, wins: 0, stage: false, away: false };
    G.players.set(id, p);
  }
  if (p && name && name !== p.name) p.name = name;
  return p;
}
const isHere = (p) => p && p.here && !p.away && !p.carried;

/* ---------- Chỗ ngồi ---------- */
function seatPos(tb, k) { const t = GBO_TABLES[tb], o = SEAT_OFF[k]; return { x: t.x + o[0], y: t.y + o[1] }; }
function freeSeats() { const used = new Set(); for (const p of G.players.values()) if (p.here && p.seat) used.add(p.seat[0] + ':' + p.seat[1]); const r = []; for (let t = 0; t < 6; t++) for (let k = 0; k < 4; k++) if (!used.has(t + ':' + k)) r.push([t, k]); return r; }
function sitAt(p, seat) { p.seat = seat; const s = seatPos(seat[0], seat[1]); p.tx = s.x; p.ty = s.y; p.state = 'walk'; p.goal = 'sit'; }
function goTo(p, x, y, goal = 'stand') { p.seat = null; p.tx = clamp(x, LAYOUT.walk.x0, LAYOUT.walk.x1); p.ty = clamp(y, LAYOUT.walk.y0, LAYOUT.walk.y1); p.state = 'walk'; p.goal = goal; }
function seatNear(p, tb) { const fs = freeSeats().filter((s) => tb == null || s[0] === tb); if (!fs.length) return null; if (tb == null) fs.sort((a, b) => { const A1 = seatPos(a[0], a[1]), B1 = seatPos(b[0], b[1]); return Math.hypot(A1.x - p.x, A1.y - p.y) - Math.hypot(B1.x - p.x, B1.y - p.y); }); return fs[0]; }

function arrive(p) {
  if (p.carried || (p.banUntil && G.now < p.banUntil)) return;
  if (p.here && !p.away) { p.last = G.now; return; }
  const was = p.here; p.here = true; p.away = false; p.last = G.now; p.seen = G.now;
  if (!was || p.state === 'gone') {
    p.x = LAYOUT.door.x + rnd(-25, 25); p.y = LAYOUT.door.y + 20; p.state = 'walk'; p.stage = false; p.role = null;
    const s = freeSeats(); if (s.length) sitAt(p, pick(s)); else goTo(p, rnd(40, 360), rnd(400, 660));
    A.log && A.log('👋 ' + p.name + ' bước vào lễ đường' + (p.pts > 0 ? ' • giữ nguyên ' + Math.round(p.pts) + ' điểm' : ''));

    if (p.pts > 0) reseat();
    capHall(p);
  }
}
function capHall(keep) { // sảnh đông quá: mời bớt người ngồi lâu nhất, ít điểm nhất ra ngoài
  const here = [...G.players.values()].filter((q) => q.here && !q.away && !q.carried);
  if (here.length <= CFG.maxHere) return;
  const c = here.filter((q) => q !== keep && !q.stage && q !== G.duel?.a && q !== G.duel?.b).sort((a, b) => a.pts - b.pts || a.last - b.last)[0];
  if (c) { A.log && A.log('🚪 ' + c.name + ' ra ngoài nhường chỗ (sảnh đầy)'); depart(c); }
}
function depart(p, why) {
  if (!p || !p.here || p.away || p.carried) return;
  if (p === G.duel?.a || p === G.duel?.b) return;
  if (why === 'leave') A.log && A.log('🚪 ' + p.name + ' rời khỏi live' + (p.pts > 0 ? ' (điểm ' + Math.round(p.pts) + ' được giữ đến hết phiên)' : '')); A.dirty && A.dirty();
  p.seat = null; p.state = 'walk'; p.goal = 'exit'; p.tx = LAYOUT.door.x + rnd(-20, 20); p.ty = LAYOUT.door.y + 40; p.away = true;
  if (G.groom === p.id || G.bride === p.id) { /* nhường chỗ ở reseat */ }
  setTimeout(() => reseat(), 0);
}
function removeGone() { for (const p of G.players.values()) if (p.away && p.state === 'gone') { p.here = false; p.away = false; } }

/* ---------- Xếp hạng, lên/xuống lễ đài, giựt bồ ---------- */
const byId = (id) => (id ? G.players.get(id) : null);
function bestOf(fem) {
  let b = null;
  for (const p of G.players.values()) { if (!isHere(p) || p.fem !== fem || p.pts <= 0) continue; if (!b || p.pts > b.pts || (p.pts === b.pts && p.seen < b.seen)) b = p; }
  return b;
}
function setSeat(fem, p, silent) {
  const key = fem ? 'bride' : 'groom', old = byId(G[key]);
  if (old && old !== p && !old.carried && !old.away) { old.stage = false; old.role = null; old.state = 'walk'; const s = freeSeats(); old.goal = 'sit'; if (s.length) sitAt(old, pick(s)); else goTo(old, rnd(60, 340), 330); }
  G[key] = p ? p.id : null;
  if (p) { p.stage = true; p.role = fem ? 'bride' : 'groom'; p.seat = null; const L = fem ? LAYOUT.bride : LAYOUT.groom; p.tx = L.x; p.ty = L.y; p.state = 'walk'; p.goal = 'stage'; }
}
function reseat() {
  for (const fem of [false, true]) {
    if (G.duel && G.duel.fem === fem) continue; // đang đánh ghen: giữ nguyên, xét lại sau
    const key = fem ? 'bride' : 'groom', holder = byId(G[key]);
    if (holder && !isHere(holder)) { setSeat(fem, null); if (G.paired) { G.paired = false; A.toast && A.toast('💔 Duyên đứt', holder.name + ' rời lễ đường, hôn lễ tạm dừng', 'sad'); A.sound && A.sound('heartbreak'); } }
    const cur = byId(G[key]), best = bestOf(fem);
    if (!best) continue;
    if (!cur) { setSeat(fem, best); A.log && A.log((fem ? '👰 ' : '🤵 ') + best.name + ' lên lễ đài (' + (fem ? 'tân nương' : 'tân lang') + ')'); A.sound && A.sound('gong'); continue; }
    if (best !== cur && best.pts > cur.pts) {
      if (G.paired) steal(best, cur, fem);
      else { setSeat(fem, best); A.toast && A.toast((fem ? '👰 ' : '🤵 ') + 'Đổi ngôi', best.name + ' vượt ' + cur.name + ' và lên lễ đài', 'info'); A.sound && A.sound('gong'); }
    }
  }
  if (G.paired && (!G.groom || !G.bride)) G.paired = false;
  if (G.invite && (G.invite.from !== G.groom && G.invite.from !== G.bride || G.invite.to !== G.groom && G.invite.to !== G.bride)) G.invite = null;
}
function steal(thief, victim, fem) {
  setSeat(fem, thief);
  const spouse = byId(fem ? G.groom : G.bride);
  G.steal = { thief: thief.id, victim: victim.id, fem, at: G.now };
  thief.steals++; G.hall.steals++; bumpHi(thief);
  victim.goal = 'sit'; victim.jilted = G.now;
  G.banner.flash = G.now + 7;
  const label = fem ? 'giựt chồng' : 'giựt bồ';
  A.toast && A.toast('💔 ' + (fem ? 'GIỰT CHỒNG!' : 'GIỰT BỒ!'), thief.name + ' đã thành công ' + label + ' của ' + victim.name + '!', 'steal');
  A.log && A.log('💔 ' + thief.name + ' đã thành công giựt bồ của ' + victim.name + (spouse ? ' (' + spouse.name + ')' : ''));
  A.sound && (A.sound('kick'), setTimeout(() => A.sound('heartbreak'), 350), setTimeout(() => A.sound('laugh'), 900));
  A.say && A.say(thief.name + ' đã thành công giựt bồ của ' + victim.name);
  A.burst && A.burst(thief.tx, thief.ty - 20, 'broken');
  A.hint && A.hint(victim.name + ' có ' + CFG.stealWindowSec + ' giây để gõ: đánh ghen @' + thief.name);
}
function bumpHi(p) { const r = G.hi[p.id] || (G.hi[p.id] = { name: p.name, fem: p.fem, hi: 0, steals: 0, wins: 0 }); r.name = p.name; r.fem = p.fem; r.hi = Math.max(r.hi, Math.round(p.pts)); r.steals = Math.max(r.steals, p.steals); r.wins = Math.max(r.wins, p.wins); A.dirty && A.dirty(); }

/* ---------- Cầu hôn ---------- */
function proposal(p) {
  if (G.paired) return A.toast('Đã thành đôi rồi', 'Muốn có bồ thì phải giựt! Tặng quà vượt top 1', 'info');
  if (p.id !== G.groom && p.id !== G.bride) return deny(p, 'Chỉ top 1 nam và top 1 nữ mới được cầu hôn');
  const other = byId(p.id === G.groom ? G.bride : G.groom);
  if (!other) return deny(p, 'Chưa có đối phương trên lễ đài');
  if (G.invite && G.invite.from === other.id && G.invite.to === p.id) return accept(p);
  if (G.invite && G.invite.from === p.id) return;
  G.invite = { from: p.id, to: other.id, until: G.now + CFG.inviteSec };
  A.toast('💌 Lời cầu hôn', p.name + ' ngỏ lời với ' + other.name + ' — gõ "đồng ý" hoặc "từ chối"', 'love');
  A.say && A.say(p.name + ' ngỏ lời cầu hôn ' + other.name); A.sound && A.sound('ding', 1);
}
function accept(p) {
  const inv = G.invite; if (!inv || inv.to !== p.id) return;
  const from = byId(inv.from); G.invite = null;
  G.paired = true; G.hall.weddings++; G.banner.flash = G.now + 6; bumpHi(p); if (from) bumpHi(from);
  A.toast('💒 Thành đôi!', (from ? from.name : '?') + ' ❤ ' + p.name + ' đã nên duyên', 'love');
  A.log && A.log('💒 ' + (from ? from.name : '?') + ' và ' + p.name + ' đã kết đôi');
  A.sound && (A.sound('bell'), setTimeout(() => A.sound('fireworks'), 500), setTimeout(() => A.sound('cheer'), 900));
  A.say && A.say('Chúc mừng ' + (from ? from.name : '') + ' và ' + p.name + ' nên duyên');
  A.burst && (A.burst(200, 150, 'wedding'), A.burst(160, 130, 'firework'), A.burst(240, 130, 'firework'));
}
function decline(p) {
  const inv = G.invite; if (!inv || inv.to !== p.id) return; const from = byId(inv.from); G.invite = null; G.lastInviteNo[inv.from] = G.now;
  A.toast('🙅 Bị từ chối', p.name + ' từ chối ' + (from ? from.name : ''), 'sad'); A.sound && (A.sound('buzz'), setTimeout(() => A.sound('laugh'), 500));
}
function deny(p, msg) { p.bubble = { text: msg, until: G.now + 4, sys: true }; A.sound && A.sound('deny'); }

/* ---------- Đánh ghen ---------- */
function startDuel(p, tag) {
  const st = G.steal;
  if (G.duel) return deny(p, 'Đang có trận đánh ghen khác');
  if (!st || st.victim !== p.id) return deny(p, 'Chỉ người vừa bị giựt bồ mới được đánh ghen');
  if (G.now - st.at > CFG.stealWindowSec) return deny(p, 'Hết thời gian đánh ghen');
  if (G.now < G.duelCool) return deny(p, 'Chờ ' + Math.ceil(G.duelCool - G.now) + ' giây nữa');
  const thief = byId(st.fem ? G.bride : G.groom); // người đang giữ ngôi hiện tại
  if (!thief || !isHere(thief)) return deny(p, 'Đối thủ không còn trong lễ đường');
  if (tag) { const t = fold(tag).replace(/^@/, ''); if (t && !fold(thief.name).includes(t) && !fold(thief.id).includes(t)) return deny(p, 'Tag sai! Đối thủ là @' + thief.name); }
  G.hall.duels++;
  G.duel = { a: p, b: thief, fem: st.fem, phase: 'prep', t0: G.now, pa: 0, pb: 0, base: [baseP(p), baseP(thief)], hits: 0, nextHit: 0 };
  G.duel.pa = G.duel.base[0]; G.duel.pb = G.duel.base[1];
  p.state = 'walk'; p.goal = 'duel'; p.seat = null; p.tx = LAYOUT.duelA.x; p.ty = LAYOUT.duelA.y;
  thief.state = 'walk'; thief.goal = 'duel'; thief.tx = LAYOUT.duelB.x; thief.ty = LAYOUT.duelB.y;
  A.toast('⚔ ĐÁNH GHEN!', p.name + ' tag ' + thief.name + ' ra đánh ghen!', 'duel');
  A.log && A.log('⚔ ' + p.name + ' đánh ghen ' + thief.name);
  A.sound && (A.sound('gong'), setTimeout(() => A.sound('cheer'), 300)); A.say && A.say(p.name + ' tag ' + thief.name + ' ra đánh ghen');
}
const baseP = (p) => Math.min(120, 18 + Math.sqrt(Math.max(0, p.pts)) * 3);
function duelTick() {
  const d = G.duel; if (!d) return;
  const el = G.now - d.t0;
  if (d.phase === 'prep') { if (el >= CFG.duelPrepSec) { d.phase = 'fight'; d.t0 = G.now; for (const [q, dx] of [[d.a, -15], [d.b, 15]]) { q.state = 'walk'; q.goal = 'brawl'; q.rush = true; q.tx = 200 + dx; q.ty = LAYOUT.duelA.y; } A.toast('⚔ BẮT ĐẦU!', 'Tặng quà cổ vũ bên bạn chọn!', 'duel'); A.sound && A.sound('gong'); } return; }
  if (G.now >= d.nextHit) {
    d.nextHit = G.now + 0.3; d.hits++; A.sound && A.sound(d.hits % 3 === 0 ? 'kick' : 'slap');
    const mx = (d.a.x + d.b.x) / 2, my = d.a.y - 26; A.burst && A.burst(mx, my + rnd(-14, 10), 'hit');
    if (d.hits % 2 === 0) A.burst && A.burst(mx, my - 12, 'hair');
    for (const q of [d.a, d.b]) q.dmg = Math.min(1, (q.dmg || 0) + rnd(0.012, 0.035));
  }
  if (el >= CFG.duelSec) endDuel();
}
function endDuel() {
  const d = G.duel; if (!d) return; G.duel = null;
  const ja = d.pa * rnd(0.93, 1.07), jb = d.pb * rnd(0.93, 1.07), a = d.a, b = d.b, victimWins = ja > jb, W = victimWins ? a : b, L = victimWins ? b : a;
  G.duelCool = G.now + CFG.duelCooldownSec; G.steal = null;
  if (victimWins) {
    const loss = Math.floor(b.pts * 0.3); b.pts -= loss; a.pts = Math.max(a.pts, b.pts + 1); a.wins++;
    setSeat(d.fem, a); bumpHi(a); bumpHi(b);
    A.toast('🏆 ĐÁNH GHEN THÀNH CÔNG', a.name + ' đã giành lại bồ từ ' + b.name + '!', 'win'); A.log && A.log('🏆 ' + a.name + ' thắng ghen, giành lại ngôi từ ' + b.name);
    A.say && A.say(a.name + ' đánh ghen thành công');
  } else {
    const loss = Math.floor(a.pts * 0.2); a.pts -= loss; b.wins++; bumpHi(b); bumpHi(a);
    A.toast('🤣 ĐÁNH GHEN THẤT BẠI', a.name + ' bị ' + b.name + ' đánh cho be bét, mất ' + loss + ' điểm!', 'lose'); A.log && A.log('🤣 ' + a.name + ' đánh ghen thất bại trước ' + b.name);
    A.say && A.say(a.name + ' đánh ghen thất bại');
  }
  W.emote = { t: 'win', until: G.now + 6 }; W.dmgFade = G.now + 25; W.rush = false;
  // người thua: nằm lăn ra, hai nhân viên khiêng cáng chạy vào đưa ra ngoài
  L.rush = false; L.emote = null; L.carried = true; L.lie = true; L.state = 'ko'; L.seat = null; L.stage = false; L.role = null; L.goal = ''; L.dmg = Math.max(L.dmg || 0, 0.8);
  G.carry = { p: L, st: 'run', x: LAYOUT.door.x, y: 750, t: 0 };
  A.sound && (A.sound('cheer'), setTimeout(() => A.sound('laugh'), 500), setTimeout(() => A.sound('siren'), 1200), setTimeout(() => A.sound('laugh'), 1700));
  A.burst && A.burst(200, 270, 'confetti');
  A.log && A.log('🚑 ' + L.name + ' bị khiêng cáng ra ngoài, 30 giây sau mới quay lại');
  if (W.stage) { const T = W.fem ? LAYOUT.bride : LAYOUT.groom; W.tx = T.x; W.ty = T.y; W.state = 'walk'; W.goal = 'stage'; }
  else { W.goal = 'sit'; const s = freeSeats(); if (s.length) sitAt(W, s[0] || [0, 0]); }
  reseat();
}
function carryTick(dt) {
  const C = G.carry; if (!C) return; const p = C.p; C.t += dt;
  const go = (tx, ty, sp) => { const dx = tx - C.x, dy = ty - C.y, d = Math.hypot(dx, dy); if (d < 1.5) return true; const k = Math.min(sp * dt, d) / d; C.x += dx * k; C.y += dy * k; return false; };
  if (C.st === 'run') { if (go(p.x, p.y + 6, 150)) { C.st = 'load'; C.t = 0; A.sound && A.sound('pop'); } }
  else if (C.st === 'load') { p.lift = Math.min(1, C.t / 0.9); if (C.t > 1.3) { C.st = 'out'; C.t = 0; } }
  else if (C.st === 'out') { if (go(LAYOUT.door.x, 760, 78)) { p.here = false; p.carried = false; p.lie = false; p.lift = 0; p.banUntil = G.now + CFG.banSec; p.dmgFade = 0; G.carry = null; reseat(); return; } p.x = C.x; p.y = C.y; }
  C.bob = Math.sin(G.t * 12);
}
function returnTick() {
  for (const p of G.players.values()) {
    if (p.banUntil && G.now >= p.banUntil && !p.here) { p.banUntil = 0; p.dmg = 0; p.state = 'walk'; arrive(p); A.log && A.log('👋 ' + p.name + ' đã hồi phục và quay lại phòng tiệc'); }
    else if (p.dmg > 0 && !p.carried && p !== G.duel?.a && p !== G.duel?.b && p.dmgFade && G.now > p.dmgFade) p.dmg = Math.max(0, p.dmg - 0.004);
  }
}

/* ---------- Quà ---------- */
const teamOf = (name) => { const n = String(name || '').toLowerCase(); if (CFG.teamA.some((k) => k && n.includes(k.toLowerCase()))) return 'A'; if (CFG.teamB.some((k) => k && n.includes(k.toLowerCase()))) return 'B'; return null; };
function onGift(p, giftName, xu, count) {
  count = Math.max(1, count | 0 || 1); xu = Math.max(1, +xu || 1);
  const pts = ptsForXu(xu) * count, tier = xu >= 30 ? 2 : xu >= 5 ? 1 : 0, team = teamOf(giftName);
  arrive(p); p.pts += pts; bumpHi(p);
  A.gift && A.gift(p, giftName, xu, count, pts, team, tier);
  const d = G.duel;
  if (d && d.phase === 'fight') {
    if (p === d.a) d.pa += pts * CFG.selfPower; else if (p === d.b) d.pb += pts * CFG.selfPower;
    else if (team === 'A') d.pa += pts * CFG.cheerPower; else if (team === 'B') d.pb += pts * CFG.cheerPower;
    else if (p.side === 'A') d.pa += pts * CFG.cheerPower * 0.7; else if (p.side === 'B') d.pb += pts * CFG.cheerPower * 0.7;
  }
  reseat();
}
function onLike(p, n) { arrive(p); const d = G.duel; if (d && d.phase === 'fight' && p !== d.a && p !== d.b) { if (p.side === 'A') d.pa += n * CFG.likePower; else if (p.side === 'B') d.pb += n * CFG.likePower; } }

/* ---------- Bình luận & di chuyển ---------- */
const NUM = { mot: 1, hai: 2, ba: 3, bon: 4, nam: 5, sau: 6 };
function parseCmd(raw) {
  const t = fold(raw), w = t.split(' ').filter(Boolean);
  if (!w.length) return null;
  if (/^(nam|trai|boy|male|toi la nam)$/.test(t)) return { k: 'gender', fem: false };
  if (/^(nu|gai|girl|female|toi la nu)$/.test(t)) return { k: 'gender', fem: true };
  if (/(danh ghen|danh ghen)/.test(t)) return { k: 'duel', tag: (raw.match(/@\s*(\S.*)$/) || [])[1] || t.replace(/.*danh ghen/, '').trim() };
  if (/^(dong y|nhan loi|chap nhan|yes|toi dong y|ok|okie|oke|ung|vang)$/.test(t)) return { k: 'accept' };
  if (/^(tu choi|khong|no|thoi|khong dong y)$/.test(t)) return { k: 'decline' };
  if (/(cau hon|xin cuoi|ket doi|ket hon|cuoi anh|cuoi em|se la vo|moi (ket|cuoi))/.test(t)) return { k: 'propose' };
  if (/^(phe|co vu|ung ho|team|doi)\s*(a|b)$/.test(t)) return { k: 'side', side: t.slice(-1).toUpperCase() };
  let m = t.match(/\bban\s*(so\s*)?(\d|mot|hai|ba|bon|nam|sau)\b/); if (m) { const n = NUM[m[2]] || +m[2]; return { k: 'table', n }; }
  if (/(len dai|len san khau|len le dai|len khau dai|len san)/.test(t)) return { k: 'stage' };
  if (/^(ngoi|ngoi xuong|an tiec|vao ban)$/.test(t)) return { k: 'sit' };
  if (/^(cua|ra cua|ve|di ve)$/.test(t)) return { k: 'door' };
  if (/^(tham|giua|thảm|tham do|ra giua)$/.test(t)) return { k: 'center' };
  if (/^(dung|dung lai|dung yen)$/.test(t)) return { k: 'stand' };
  if (/^(vay tay|chao|xin chao|hello|hi)$/.test(t)) return { k: 'wave' };
  m = t.match(/^(?:di |chay |qua |sang |buoc )?(trai|phai|len|xuong)(?: (\d))?$/); if (m) return { k: 'move', dir: m[1], n: clamp(+m[2] || 1, 1, 5) };
  return null;
}
function onChat(p, text) {
  arrive(p); const cmd = parseCmd(text); text = String(text || '').trim();
  if (!cmd) { if (text) p.bubble = { text: text.slice(0, 46), until: G.now + 5 }; return null; }
  switch (cmd.k) {
    case 'gender':
      if (p.stage || p === G.duel?.a || p === G.duel?.b) return deny(p, 'Đang trên lễ đài, không đổi giới tính được'), cmd;
      p.fem = cmd.fem; p.gset = true; bumpHi(p); A.log && A.log((cmd.fem ? '👩 ' : '👨 ') + p.name + ' chọn ' + (cmd.fem ? 'NỮ' : 'NAM')); A.dirty && A.dirty(); reseat(); break;
    case 'propose': proposal(p); break;
    case 'accept': accept(p); break;
    case 'decline': decline(p); break;
    case 'duel': startDuel(p, cmd.tag); break;
    case 'side': p.side = cmd.side; p.bubble = { text: 'Cổ vũ phe ' + cmd.side + '!', until: G.now + 3 }; break;
    case 'table': { if (p.stage || p === G.duel?.a || p === G.duel?.b) break; const s = seatNear(p, cmd.n - 1); if (s) sitAt(p, s); else deny(p, 'Bàn ' + cmd.n + ' đã đầy'); break; }
    case 'sit': { if (p.stage) break; const s = seatNear(p, null); if (s) sitAt(p, s); break; }
    case 'door': if (!p.stage) goTo(p, LAYOUT.door.x + rnd(-30, 30), 668); break;
    case 'center': if (!p.stage) goTo(p, 200 + rnd(-20, 20), rnd(380, 560)); break;
    case 'stand': p.state = 'stand'; p.seat = null; p.tx = p.x; p.ty = p.y; break;
    case 'wave': p.emote = { t: 'wave', until: G.now + 2.5 }; break;
    case 'stage': stageTry(p); break;
    case 'move': if (p.stage || p === G.duel?.a || p === G.duel?.b) break; {
      const dx = cmd.dir === 'trai' ? -1 : cmd.dir === 'phai' ? 1 : 0, dy = cmd.dir === 'len' ? -1 : cmd.dir === 'xuong' ? 1 : 0, st = 42 * cmd.n;
      const ny = p.ty + dy * st; if (dy < 0 && ny < LAYOUT.walk.y0) { stageTry(p); goTo(p, p.x, LAYOUT.walk.y0); break; }
      goTo(p, (p.state === 'walk' ? p.tx : p.x) + dx * st, (p.state === 'walk' ? ny : p.y + dy * st)); break; }
  }
  return cmd;
}
function stageTry(p) {
  if (p.stage) return; p.bubble = { text: '🚫 Lễ đài chỉ dành cho tân lang – tân nương!', until: G.now + 4, sys: true };
  A.sound && A.sound('deny'); A.guard && A.guard(p);
}

/* ---------- Vòng cập nhật luật ---------- */
function tickRules(dt) {
  G.now += dt; G.t += dt;
  if (Math.floor(G.t) !== G._day) { G._day = Math.floor(G.t); if (G.day && dayKey() !== G.day) A.newDay && A.newDay(); }
  if (G.invite && G.now > G.invite.until) { const f = byId(G.invite.from); A.toast('⌛ Hết hạn', 'Lời cầu hôn của ' + (f ? f.name : '?') + ' không được trả lời', 'sad'); G.invite = null; }
  if (G.steal && G.now - G.steal.at > CFG.stealWindowSec + 5 && !G.duel) G.steal = null;
  duelTick(); carryTick(dt); returnTick();
  if (Math.floor(G.t) % 5 === 0 && (G._idle || 0) !== Math.floor(G.t)) {
    G._idle = Math.floor(G.t);
    for (const p of G.players.values()) if (p.here && !p.away && !p.carried && G.now - p.last > (p.stage ? CFG.stageIdleSec : CFG.idleExitSec) && p !== G.duel?.a && p !== G.duel?.b) { A.log && A.log('🚪 ' + p.name + ' rời đi'); depart(p); }
    removeGone();
  }
}

/* ---------- Đầu mối duy nhất nhận sự kiện TikTok ---------- */
/**
 * handleTikTokEvent(type, user, value)
 *   type  : 'chat' | 'gift' | 'like' | 'join' | 'leave' | 'follow' | 'share'
 *   user  : { id, name, avatar? }  hoặc chuỗi tên
 *   value : chat -> nội dung (string)
 *           gift -> { name: 'Rose', xu: 1, count: 1 }   (hoặc chỉ số xu)
 *           like -> số lượt thả tim
 * Máy chủ TikTok (server.mjs) và nút giả lập đều đi qua đúng hàm này.
 */
function handleTikTokEvent(type, user, value) {
  const u = typeof user === 'string' ? { id: user, name: user } : (user || {});
  const id = u.id || u.uniqueId || u.name; if (!id) return;
  const p = getP(id, u.name || u.nickname || id);
  if (u.avatar && !p.avatar) A.avatar && A.avatar(p, u.avatar);
  switch (String(type)) {
    case 'join': arrive(p); break;
    case 'leave': depart(p, 'leave'); break;
    case 'chat': onChat(p, typeof value === 'string' ? value : value?.text); break;
    case 'gift': { const v = typeof value === 'object' && value ? value : { xu: +value || 1 }; onGift(p, v.name || v.giftName || 'Quà', v.xu ?? v.diamonds ?? 1, v.count ?? v.repeat ?? 1); break; }
    case 'like': onLike(p, +value || 1); break;
    case 'follow': arrive(p); p.pts += 2; reseat(); break;
    case 'share': arrive(p); p.pts += 3; reseat(); break;
  }
  A.dirty && A.dirty();
}
window.handleTikTokEvent = handleTikTokEvent;
