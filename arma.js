const armasSuelo = [], balas = [];
let tienePistola = false, balasRestantes = 0, cooldownDisparo = 0, destelloMuzzle = 0;
const MAX_BALAS = 50;

function resetArma() {
  armasSuelo.length = 0;
  balas.length = 0;
  tienePistola = false;
  balasRestantes = 0;
  cooldownDisparo = 0;
  destelloMuzzle = 0;
  document.getElementById("ammo-hud").style.display = "none";
}

function sndDisparo() {
  if (!actx) return;
  const t = actx.currentTime;

  const bufSize = Math.floor(actx.sampleRate * 0.16);
  const buf = actx.createBuffer(1, bufSize, actx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 2.2);

  const noise = actx.createBufferSource();
  noise.buffer = buf;

  const filtro = actx.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.setValueAtTime(950, t);
  filtro.frequency.exponentialRampToValueAtTime(180, t + 0.15);

  const osc = actx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(190, t);
  osc.frequency.exponentialRampToValueAtTime(35, t + 0.12);

  const g = actx.createGain();
  g.gain.setValueAtTime(0.55, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

  noise.connect(filtro); filtro.connect(g);
  osc.connect(g);
  g.connect(actx.destination);
  if (rev) g.connect(rev);

  noise.start(t); noise.stop(t + 0.16);
  osc.start(t); osc.stop(t + 0.12);
}

function intentarSpawnPistola(col, fil, x0, y0, paredes) {
  if ((col === 0 && fil === 0) || armasSuelo.length >= 3) return;
  const prob = armasSuelo.length < 2 ? 0.15 : 0.08;
  if (h2(col + 811, fil + 929) < prob) {
    for (let i = 0; i < 12; i++) {
      const px = x0 + 65 + h2(col + i * 19, fil + 47) * (S - 130);
      const py = y0 + 65 + h2(col + 83, fil + i * 23) * (S - 130);
      if (Math.hypot(px - jug.x, py - jug.y) < 420) continue;
      if (armasSuelo.some(a => Math.hypot(px - a.x, py - a.y) < 650)) continue;
      const choca = paredes.some(p => px + 18 > p.x && px - 18 < p.x + p.w && py + 18 > p.y && py - 18 < p.y + p.h);
      if (!choca) {
        armasSuelo.push({ x: px, y: py });
        break;
      }
    }
  }
}

function asegurarMinimoArmas() {
  if (armasSuelo.length >= 2) return;
  const cj = Math.floor(jug.x / S), fj = Math.floor(jug.y / S);
  for (let radio = 2; radio <= 4 && armasSuelo.length < 2; radio++) {
    for (let dc = -radio; dc <= radio && armasSuelo.length < 2; dc++) {
      for (let df = -radio; df <= radio && armasSuelo.length < 2; df++) {
        if (Math.abs(dc) !== radio && Math.abs(df) !== radio) continue;
        const c = cj + dc, f = fj + df;
        if (c === 0 && f === 0) continue;
        const sec = getSec(c, f);
        intentarSpawnPistola(c, f, c * S, f * S, sec.w);
      }
    }
  }
}

function dispararPistola() {
  if (!tienePistola || balasRestantes <= 0 || cooldownDisparo > 0 || jug.dead || pausado) return;
  initAudio();
  balasRestantes--;
  cooldownDisparo = 0.22;
  destelloMuzzle = 0.06;
  sndDisparo();

  const bocaX = jug.x + Math.cos(jug.ang) * (jug.r + 16);
  const bocaY = jug.y + Math.sin(jug.ang) * (jug.r + 16);
  balas.push({ x: bocaX, y: bocaY, vx: Math.cos(jug.ang) * 980, vy: Math.sin(jug.ang) * 980, vida: 1.1 });

  document.getElementById("ammo").textContent = balasRestantes;
  if (balasRestantes <= 0) {
    tienePistola = false;
    document.getElementById("ammo-hud").style.display = "none";
  }
}

addEventListener("mousedown", e => {
  if (e.button === 0 && !pausado && !jug.dead) dispararPistola();
});

function actualizarArma(dt) {
  if (cooldownDisparo > 0) cooldownDisparo -= dt;
  if (destelloMuzzle > 0) destelloMuzzle -= dt;

  for (let i = armasSuelo.length - 1; i >= 0; i--) {
    if (Math.hypot(jug.x - armasSuelo[i].x, jug.y - armasSuelo[i].y) > 1950) {
      armasSuelo.splice(i, 1);
    }
  }

  asegurarMinimoArmas();

  for (let i = armasSuelo.length - 1; i >= 0; i--) {
    const a = armasSuelo[i];
    if (Math.hypot(jug.x - a.x, jug.y - a.y) < jug.r + 16) {
      if (balasRestantes < MAX_BALAS) {
        armasSuelo.splice(i, 1);
        tienePistola = true;
        balasRestantes = Math.min(MAX_BALAS, balasRestantes + 10);
        document.getElementById("ammo").textContent = balasRestantes;
        document.getElementById("ammo-hud").style.display = "block";
      }
    }
  }

  for (let i = balas.length - 1; i >= 0; i--) {
    const b = balas[i];
    b.vida -= dt;
    if (b.vida <= 0) { balas.splice(i, 1); continue; }

    b.x += b.vx * dt;
    b.y += b.vy * dt;

    const paredes = getSec(Math.floor(b.x / S), Math.floor(b.y / S)).w;
    if (paredes.some(p => b.x > p.x && b.x < p.x + p.w && b.y > p.y && b.y < p.y + p.h)) {
      balas.splice(i, 1);
      continue;
    }

    if (typeof recibirDisparoEntidad2 === "function" && recibirDisparoEntidad2(b.x, b.y)) {
      balas.splice(i, 1);
      continue;
    }

    if (typeof impactoBalaEntidad3 === "function" && impactoBalaEntidad3(b.x, b.y)) {
      balas.splice(i, 1);
      continue;
    }

    if (typeof recibirDisparoEntidad4 === "function" && recibirDisparoEntidad4(b.x, b.y)) {
      balas.splice(i, 1);
      continue;
    }
  }
}

function dibujarArmasYBalas(camX, camY) {
  for (const a of armasSuelo) {
    ctx.save();
    ctx.translate(a.x - camX, a.y - camY);
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(56, 189, 248, 0.28)"; ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.fillRect(-10, -4, 20, 6); ctx.fillRect(-10, 0, 6, 10);
    ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1.2; ctx.strokeRect(-10, -4, 20, 6);
    ctx.restore();
  }

  for (const b of balas) {
    ctx.beginPath();
    ctx.arc(b.x - camX, b.y - camY, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fef08a";
    ctx.fill();
  }
}

function dibujarPistolaEnMano(cx, cy) {
  if (!tienePistola) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(jug.ang);
  ctx.fillStyle = "#000000";
  ctx.fillRect(jug.r - 2, -4, 18, 8);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(jug.r - 2, -4, 18, 8);

  if (destelloMuzzle > 0) {
    ctx.beginPath();
    ctx.arc(jug.r + 20, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(253, 224, 71, 0.85)";
    ctx.fill();
  }
  ctx.restore();
}
