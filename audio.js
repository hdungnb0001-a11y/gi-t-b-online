/* ================= ÂM THANH (Web Audio, không cần file ngoài) ================= */
const Snd = (() => {
  let ctx = null, master = null, muted = false, voice = true;
  try { muted = localStorage.getItem('gbo.mute') === '1'; voice = localStorage.getItem('gbo.voice') !== '0'; } catch (e) {}
  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
    return ctx;
  }
  function unlock() { const c = ensure(); if (c && c.state === 'suspended') c.resume(); }
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => addEventListener(e, unlock, { passive: true }));
  function tone(f, d, type = 'sine', v = 0.2, at = 0, slide = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d, v = 0.2, at = 0, lo = 400, hi = 6000, sweep = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime + at, n = Math.max(1, Math.floor(c.sampleRate * d)), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(lo, t); f.Q.value = 0.8; if (sweep) f.frequency.exponentialRampToValueAtTime(hi, t + d);
    g.gain.value = v; s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  const P = {
    ding(tier = 0) { const b = [880, 1175, 1568][Math.min(2, tier)]; tone(b, 0.35, 'triangle', 0.18); tone(b * 1.5, 0.4, 'sine', 0.1, 0.06); },
    bell() { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.9, 'sine', 0.16, i * 0.12); tone(f * 2, 0.5, 'sine', 0.05, i * 0.12); }); },
    march() { const n = [392, 392, 392, 523, 659, 587, 523, 587, 659, 523]; n.forEach((f, i) => tone(f, 0.28, 'triangle', 0.14, i * 0.22)); },
    pop() { noise(0.28, 0.35, 0, 3000, 400, 1); tone(180, 0.2, 'sine', 0.2, 0, 0.3); },
    fireworks() { for (let i = 0; i < 5; i++) { P.popAt(i * 0.22 + Math.random() * 0.1); } },
    popAt(at) { noise(0.35, 0.3, at, 2500, 300, 1); tone(120, 0.25, 'sine', 0.25, at, 0.3); noise(0.5, 0.08, at + 0.12, 6000, 6000); },
    kick() { noise(0.35, 0.3, 0, 300, 3000, 1); tone(300, 0.3, 'sawtooth', 0.12, 0, 0.3); tone(90, 0.35, 'square', 0.15, 0.25, 0.5); },
    slap() { noise(0.09, 0.5, 0, 1500, 1500); tone(140, 0.12, 'square', 0.18, 0, 0.5); },
    cheer() { noise(1.2, 0.18, 0, 900, 2600, 1); noise(1.0, 0.1, 0.1, 1800, 1200, 1); },
    laugh() { const base = 260 + Math.random() * 90; for (let i = 0; i < 7; i++) { const t = i * 0.15, f = base * (1.1 - i * 0.03); tone(f, 0.12, 'sawtooth', 0.11, t, 0.85); noise(0.05, 0.08, t, 1500, 1500); tone(f * 2.01, 0.1, 'sine', 0.05, t); } },
    buzz() { tone(150, 0.3, 'sawtooth', 0.14, 0, 0.7); tone(110, 0.35, 'sawtooth', 0.14, 0.15, 0.7); },
    heartbreak() { tone(660, 0.3, 'sine', 0.16, 0, 0.5); tone(440, 0.5, 'sine', 0.16, 0.25, 0.5); },
    step() { tone(500 + Math.random() * 80, 0.04, 'square', 0.025); },
    gong() { tone(110, 1.6, 'sine', 0.25); tone(165, 1.2, 'sine', 0.12); noise(0.5, 0.1, 0, 800, 800); },
    siren() { for (let i = 0; i < 4; i++) tone(i % 2 ? 660 : 880, 0.28, 'square', 0.1, i * 0.3); },
    deny() { tone(220, 0.12, 'square', 0.1); tone(160, 0.18, 'square', 0.1, 0.12); },
  };
  function say(text) {
    if (muted || !voice || !('speechSynthesis' in window)) return;
    try {
      const s = window.speechSynthesis; if (s.speaking && s.pending) return; if (s.pending) s.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'vi-VN'; u.rate = 1.05;
      const v = s.getVoices().find((x) => /^vi/i.test(x.lang)); if (v) u.voice = v; s.speak(u);
    } catch (e) {}
  }
  return {
    play(n, a) { try { if (P[n]) P[n](a); } catch (e) {} }, say,
    get muted() { return muted; }, get voice() { return voice; },
    setMuted(m) { muted = !!m; try { localStorage.setItem('gbo.mute', m ? '1' : '0'); } catch (e) {} if (master) master.gain.value = muted ? 0 : 0.8; if (muted && 'speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {} },
    setVoice(v) { voice = !!v; try { localStorage.setItem('gbo.voice', v ? '1' : '0'); } catch (e) {} },
    unlock,
  };
})();
