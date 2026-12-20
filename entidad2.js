const acechadores = [];
let timerParpadeo = 4.5, duracionOscuro = 0, sndPiedraCooldown = 0;
let estadoEntidad2 = "libre", timerCiclo2 = 0, curvaDistorsion = null;

function resetEntidad2() {
  acechadores.length = 0; timerParpadeo = 4.5; duracionOscuro = 0;
  sndPiedraCooldown = 0; estadoEntidad2 = "libre"; timerCiclo2 = 0;
}

function obtenerDistorsion() {
  if (curvaDistorsion) return curvaDistorsion;
  const n = 44100, curva = new Float32Array(n), k = 38;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curva[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
  }
  curvaDistorsion = curva;
  return curva;
}

function sndPiedra(dist, esSalto) {
  if (!actx) return;
  const vol = Math.max(0, 1 - dist / 1250);
  if (vol <= 0.02) return;
  const t = actx.currentTime, dur = esSalto ? 0.28 : 0.17;
  const bufSize = Math.floor(actx.sampleRate * dur);
  const buf = actx.createBuffer(1, bufSize, actx.sampleRate);
  const data = buf.getChannelData(0);

  let ultimo = 0;
  for (let i = 0; i < bufSize; i++) {
    const crudo = Math.random() * 2 - 1;
    const atranco = Math.sin(i * 0.045) > 0.2 ? 1.0 : 0.35;
    ultimo = (ultimo * 0.45) + (crudo * 0.55);
    data[i] = ultimo * atranco;
  }

  const noise = actx.createBufferSource(); noise.buffer = buf;
  const filtro = actx.createBiquadFilter(); filtro.type = "bandpass";
  filtro.frequency.setValueAtTime(esSalto ? 210 : 175 + Math.random() * 45, t);
  filtro.frequency.exponentialRampToValueAtTime(85, t + dur); filtro.Q.value = 1.6;

  const shaper = actx.createWaveShaper(); shaper.curve = obtenerDistorsion();
  const osc = actx.createOscillator(); osc.type = "sawtooth";
  osc.frequency.setValueAtTime(esSalto ? 78 : 62 + Math.random() * 16, t);
  osc.frequency.exponentialRampToValueAtTime(28, t + dur);

  const filtroSub = actx.createBiquadFilter(); filtroSub.type = "lowpass"; filtroSub.frequency.value = 150;
  const masterGain = actx.createGain();
  masterGain.gain.setValueAtTime(vol * (esSalto ? 0.75 : 0.45), t);
  masterGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

  noise.connect(filtro); filtro.connect(shaper); shaper.connect(masterGain);
  osc.connect(filtroSub); filtroSub.connect(masterGain);
  masterGain.connect(actx.destination); if (rev) masterGain.connect(rev);
  noise.start(t); noise.stop(t + dur); osc.start(t); osc.stop(t + dur);
}

function hayCaminoAlJugador(colInicio, filInicio) {
  const colObj = Math.floor(jug.x / S), filObj = Math.floor(jug.y / S);
  const cola = [{ c: colInicio, f: filInicio }], vis = new Set([colInicio + "," + filInicio]);
  let pasos = 0;
  while (cola.length > 0 && pasos++ < 80) {
    const act = cola.shift();
    if (act.c === colObj && act.f === filObj) return true;
    const vecinos = [
      { c: act.c, f: act.f - 1, ok: paso(act.c, act.f, 0) },
      { c: act.c, f: act.f + 1, ok: paso(act.c, act.f + 1, 0) },
      { c: act.c - 1, f: act.f, ok: paso(act.c, act.f, 1) },
      { c: act.c + 1, f: act.f, ok: paso(act.c + 1, act.f, 1) }
    ];
    for (const v of vecinos) {
      const k = v.c + "," + v.f;
      if (v.ok && !vis.has(k)) { vis.add(k); cola.push({ c: v.c, f: v.f }); }
    }
  }
  return false;
}

function iniciarPersecucion(ex, ey) {
  acechadores.length = 0;
  acechadores.push({ x: ex, y: ey, r: 17, v: 460, impactos: 0 });
  estadoEntidad2 = "persiguiendo"; timerCiclo2 = 120; timerParpadeo = 4.5; duracionOscuro = 0;
}

function recibirDisparoEntidad2(bx, by) {
  for (let i = acechadores.length - 1; i >= 0; i--) {
    const e = acechadores[i];
    if (Math.hypot(bx - e.x, by - e.y) < e.r + 5) {
      e.impactos++;
      sndPiedra(Math.hypot(jug.x - e.x, jug.y - e.y), true);
      if (e.impactos >= 10) {
        acechadores.length = 0;
        duracionOscuro = 0;
        estadoEntidad2 = "libre";
        notificarEntidadTerminada();
      }
      return true;
    }
  }
  return false;
}

function estaIluminado(e) {
  if (!jug.on || duracionOscuro > 0) return false;
  const dx = e.x - jug.x, dy = e.y - jug.y, dist = Math.hypot(dx, dy);
  if (dist > 450) return false;
  const angE = Math.atan2(dy, dx);
  let diff = angE - jug.ang;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) > (Math.PI / 4.5) / 2 + 0.05) return false;
  return tieneLineaDeVision(jug.x, jug.y, e.x, e.y);
}

function calcularSiguientePunto(ex, ey, jx, jy) {
  const PASO = 44, sx = Math.floor(ex / PASO), sy = Math.floor(ey / PASO);
  const tx = Math.floor(jx / PASO), ty = Math.floor(jy / PASO);
  if (sx === tx && sy === ty) return { x: jx, y: jy };

  const cola = [{ x: sx, y: sy, primero: null }], visitados = new Set([sx + "," + sy]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let iter = 0;

  while (cola.length > 0 && iter++ < 1800) {
    const act = cola.shift();
    if (act.x === tx && act.y === ty) {
      return act.primero ? { x: act.primero.x * PASO + PASO / 2, y: act.primero.y * PASO + PASO / 2 } : { x: jx, y: jy };
    }
    for (const [dx, dy] of dirs) {
      const nx = act.x + dx, ny = act.y + dy, key = nx + "," + ny;
      if (visitados.has(key)) continue;
      visitados.add(key);
      const wx = nx * PASO + PASO / 2, wy = ny * PASO + PASO / 2;
      const paredes = getSec(Math.floor(wx / S), Math.floor(wy / S)).w;
      const bloqueado = paredes.some(p => wx + 16 > p.x && wx - 16 < p.x + p.w && wy + 16 > p.y && wy - 16 < p.y + p.h);
      if (!bloqueado) cola.push({ x: nx, y: ny, primero: act.primero || { x: nx, y: ny } });
    }
  }
  return { x: jx, y: jy };
}

function resolverParedesEntidad2(e) {
  const ce = Math.floor(e.x / S), fe = Math.floor(e.y / S);
  for (let dc = -1; dc <= 1; dc++) for (let df = -1; df <= 1; df++) {
    for (const p of getSec(ce + dc, fe + df).w) {
      const nx = Math.max(p.x, Math.min(e.x, p.x + p.w)), ny = Math.max(p.y, Math.min(e.y, p.y + p.h));
      const dx = e.x - nx, dy = e.y - ny, d2 = dx * dx + dy * dy;
      if (d2 < e.r * e.r) {
        const d = Math.sqrt(d2);
        if (d === 0) e.y = p.y - e.r;
        else { const o = e.r - d; e.x += (dx / d) * o; e.y += (dy / d) * o; }
      }
    }
  }
}

function avanzarConPathfinding(e, distanciaAvance) {
  let restante = distanciaAvance;
  while (restante > 0) {
    const paso = Math.min(18, restante);
    const objetivo = calcularSiguientePunto(e.x, e.y, jug.x, jug.y);
    const dx = objetivo.x - e.x, dy = objetivo.y - e.y, d = Math.hypot(dx, dy);
    if (d <= 1) break;
    const mover = Math.min(paso, d);
    e.x += (dx / d) * mover; e.y += (dy / d) * mover;
    resolverParedesEntidad2(e);
    restante -= paso;
  }
}

function actualizarEntidad2(dt) {
  if (acechadores.length === 0) { duracionOscuro = 0; timerParpadeo = 4.5; return; }

  timerCiclo2 -= dt;
  if (timerCiclo2 <= 0) {
    acechadores.length = 0;
    duracionOscuro = 0;
    estadoEntidad2 = "libre";
    notificarEntidadTerminada();
    return;
  }

  if (sndPiedraCooldown > 0) sndPiedraCooldown -= dt;

  let saltoParpadeo = false;
  if (duracionOscuro > 0) duracionOscuro = Math.max(0, duracionOscuro - dt);
  else {
    timerParpadeo -= dt;
    if (timerParpadeo <= 0) { duracionOscuro = 0.22; timerParpadeo = 4.2; saltoParpadeo = true; }
  }

  for (let i = acechadores.length - 1; i >= 0; i--) {
    const e = acechadores[i], dist = Math.hypot(jug.x - e.x, jug.y - e.y);
    if (dist > 1900) {
      const pos = buscarPuntoSpawnSeguro();
      e.x = pos.x; e.y = pos.y;
      continue;
    }

    if (saltoParpadeo) {
      avanzarConPathfinding(e, 165);
      sndPiedra(Math.hypot(jug.x - e.x, jug.y - e.y), true);
      sndPiedraCooldown = 0.28;
    } else if (!estaIluminado(e)) {
      const prevX = e.x, prevY = e.y;
      avanzarConPathfinding(e, e.v * dt);
      if (Math.hypot(e.x - prevX, e.y - prevY) > 0.5 && sndPiedraCooldown <= 0) {
        sndPiedra(dist, false);
        sndPiedraCooldown = 0.17;
      }
    }

    if (Math.hypot(jug.x - e.x, jug.y - e.y) < jug.r + e.r) { mostrarMuerte(); break; }
  }
}

function dibujarEntidad2(camX, camY) {
  for (const e of acechadores) {
    ctx.beginPath(); ctx.arc(e.x - camX, e.y - camY, e.r, 0, Math.PI * 2);
    ctx.fillStyle = "#fde6b8"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#000000"; ctx.stroke();
  }
}
