const S = 440, cache = new Map(), ene = [], ras = [];
let actx = null, rev = null;
let estadoEne1 = "libre", timerCiclo1 = 0;

function iniciarPersecucionEne1(ex, ey) {
  ene.length = 0;
  ene.push({ x: ex, y: ey, r: 20, v: 95, t: 0, st: 0 });
  estadoEne1 = "persiguiendo";
  timerCiclo1 = 180;
}

function initAudio() {
  if (actx) return;
  actx = new (window.AudioContext || window.webkitAudioContext)();
  const len = actx.sampleRate * 1.6, buf = actx.createBuffer(2, len, actx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
  }
  rev = actx.createConvolver(); rev.buffer = buf;
  const rg = actx.createGain(); rg.gain.value = 0.65;
  rev.connect(rg); rg.connect(actx.destination);
}

function sndJug() {
  if (!actx) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = "triangle"; o.frequency.setValueAtTime(115 + Math.random() * 25, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.07);
  g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.08);
}

function sndEne(dist) {
  if (!actx) return;
  const v = Math.max(0, 1 - dist / 1100); if (v <= 0.02) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = "sine"; o.frequency.setValueAtTime(64, t); o.frequency.exponentialRampToValueAtTime(22, t + 0.38);
  g.gain.setValueAtTime(v * 0.38, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
  o.connect(g); g.connect(actx.destination); g.connect(rev); o.start(t); o.stop(t + 0.42);
}

const h2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123; return n - Math.floor(n); };
const paso = (c, f, d) => (c === 0 && f === 0) || (c === 1 && f === 0 && d === 1) || (c === 0 && f === 1 && d === 0) || h2(c * 13 + d * 7, f * 17 + d * 19) < 0.62;

function getSec(col, fil) {
  const k = col + "," + fil; if (cache.has(k)) return cache.get(k);
  const x0 = col * S, y0 = fil * S, w = [], G = 28;
  const abN = paso(col, fil, 0), abS = paso(col, fil + 1, 0), abO = paso(col, fil, 1), abE = paso(col + 1, fil, 1);
  const sal = (abN ? 1 : 0) + (abS ? 1 : 0) + (abO ? 1 : 0) + (abE ? 1 : 0), st = h2(col + 41, fil + 89);
  const cuarto = (col === 0 && fil === 0) || sal >= 3 || (sal === 1 && st < 0.55) || (sal === 2 && st < 0.35);
  const h = cuarto ? 95 : 120, cP = cuarto ? "#0d131f" : "#090d16";

  const addH = (ab, yy, df) => {
    if (!ab) w.push({ x: x0, y: yy, w: S, h: G, c: cP });
    else { const m = S / 2 + (h2(col, df) - 0.5) * 90, i = Math.max(G, m - h / 2), d = Math.min(S - G, m + h / 2); w.push({ x: x0, y: yy, w: i, h: G, c: cP }, { x: x0 + d, y: yy, w: S - d, h: G, c: cP }); }
  };
  const addV = (ab, xx, dc) => {
    if (!ab) w.push({ x: xx, y: y0, w: G, h: S, c: cP });
    else { const m = S / 2 + (h2(dc, fil) - 0.5) * 90, a = Math.max(G, m - h / 2), b = Math.min(S - G, m + h / 2); w.push({ x: xx, y: y0, w: G, h: a, c: cP }, { x: xx, y: y0 + b, w: G, h: S - b, c: cP }); }
  };
  addH(abN, y0, fil); addH(abS, y0 + S - G, fil + 1); addV(abO, x0, col + 5); addV(abE, x0 + S - G, col + 6);

  if (!(col === 0 && fil === 0)) {
    if (!cuarto) {
      if (abN && abS && !abO && !abE) w.push({ x: x0 + G, y: y0 + 120, w: 145, h: 26, c: "#111827" }, { x: x0 + S - G - 145, y: y0 + 270, w: 145, h: 26, c: "#111827" });
      else if (abO && abE && !abN && !abS) w.push({ x: x0 + 120, y: y0 + G, w: 26, h: 145, c: "#111827" }, { x: x0 + 270, y: y0 + S - G - 145, w: 26, h: 145, c: "#111827" });
      else if (sal === 2) w.push({ x: abO ? x0 + S - G - 135 : x0 + G, y: abN ? y0 + S - G - 135 : y0 + G, w: 135, h: 135, c: "#070a12" });
      else if (sal === 1) (abN || abS) ? w.push({ x: x0 + G, y: y0 + 90, w: 115, h: S - 180, c: "#070a12" }, { x: x0 + S - G - 115, y: y0 + 90, w: 115, h: S - 180, c: "#070a12" }) : w.push({ x: x0 + 90, y: y0 + G, w: S - 180, h: 115, c: "#070a12" }, { x: x0 + 90, y: y0 + S - G - 115, w: S - 180, h: 115, c: "#070a12" });
    } else {
      const sub = Math.floor(h2(col + 91, fil + 12) * 3);
      if (sub === 0 && sal >= 2) w.push({ x: x0 + 155, y: y0 + 155, w: 130, h: 130, c: "#0b101b" });
      else if (sub === 1) w.push({ x: h2(col + 3, fil + 5) > 0.5 ? x0 + G : x0 + 135, y: y0 + S / 2 - 12, w: S - G - 135, h: 24, c: "#111827" });
      else if (sal === 1) w.push({ x: x0 + 140, y: y0 + 140, w: 160, h: 24, c: "#111827" });
    }
    intentarSpawnPistola(col, fil, x0, y0, w);
    intentarSpawnGPS(col, fil, x0, y0, w);
  }

  let doc = null;
  if ((col === 0 && fil === 0) || h2(col + 211, fil + 173) < 0.55) {
    for (let i = 0; i < 10; i++) {
      const dx = x0 + 65 + h2(col + i * 13, fil + 29) * (S - 130), dy = y0 + 65 + h2(col + 71, fil + i * 17) * (S - 130);
      if (col === 0 && fil === 0 && Math.hypot(dx - S / 2, dy - S / 2) < 70) continue;
      if (!w.some(p => dx + 14 > p.x && dx - 14 < p.x + p.w && dy + 16 > p.y && dy - 16 < p.y + p.h)) { doc = { x: dx, y: dy, ok: false, a: (h2(col, fil) - 0.5) * 0.5 }; break; }
    }
  }
  const d = { w, doc }; cache.set(k, d); return d;
}
