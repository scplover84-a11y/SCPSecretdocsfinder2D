const llorones = [];
function resetEntidad3() { llorones.length = 0; }

function sndLloriqueoOGrito(dist, modo, progresoIra) {
  if (!actx) return;
  const vol = Math.max(0, 1 - dist / (modo === "wander" ? 1500 : 2400));
  if (vol <= 0.02) return;
  const t = actx.currentTime, dur = modo === "anger" ? 0.55 : 0.7;
  const osc1 = actx.createOscillator(), osc2 = actx.createOscillator();
  const lfo = actx.createOscillator(), lfoGain = actx.createGain();
  const shaper = actx.createWaveShaper(); shaper.curve = obtenerDistorsion();
  const filtro = actx.createBiquadFilter(); filtro.type = "bandpass";
  const master = actx.createGain();

  if (modo === "wander") {
    osc1.type = "sine"; osc2.type = "triangle";
    const f = 640 + Math.random() * 90;
    osc1.frequency.setValueAtTime(f, t); osc1.frequency.exponentialRampToValueAtTime(f * 0.76, t + dur);
    osc2.frequency.setValueAtTime(f * 1.01, t); osc2.frequency.exponentialRampToValueAtTime(f * 0.75, t + dur);
    lfo.frequency.value = 6.5; lfoGain.gain.value = 24;
    filtro.frequency.value = 820; filtro.Q.value = 3.0;
    master.gain.setValueAtTime(0.001, t); master.gain.linearRampToValueAtTime(vol * 0.34, t + 0.12); master.gain.exponentialRampToValueAtTime(0.001, t + dur);
  } else {
    const p = Math.min(1, Math.max(0, progresoIra));
    osc1.type = p > 0.45 ? "sawtooth" : "triangle"; osc2.type = "sawtooth";
    const fi = 680 + p * 680, ff = 560 + p * 840;
    osc1.frequency.setValueAtTime(fi, t); osc1.frequency.linearRampToValueAtTime(ff, t + dur);
    osc2.frequency.setValueAtTime(fi * 1.03, t); osc2.frequency.linearRampToValueAtTime(ff * 0.98, t + dur);
    lfo.frequency.value = 8 + p * 18; lfoGain.gain.value = 25 + p * 55;
    filtro.frequency.value = 950 + p * 1100; filtro.Q.value = 1.8;
    master.gain.setValueAtTime(0.001, t); master.gain.linearRampToValueAtTime(vol * (0.28 + p * 0.48), t + 0.08); master.gain.exponentialRampToValueAtTime(0.001, t + dur);
  }
  lfo.connect(lfoGain); lfoGain.connect(osc1.frequency); lfoGain.connect(osc2.frequency);
  osc1.connect(filtro); osc2.connect(filtro);
  if (modo === "anger" && progresoIra > 0.35) { filtro.connect(shaper); shaper.connect(master); } else filtro.connect(master);
  master.connect(actx.destination); if (rev) master.connect(rev);
  lfo.start(t); lfo.stop(t + dur); osc1.start(t); osc1.stop(t + dur); osc2.start(t); osc2.stop(t + dur);
}

function invocarEntidad3En(ex, ey) {
  llorones.length = 0;
  llorones.push({ x: ex, y: ey, r: 18, modo: "wander", timerIra: 0, timerVida: 120, sndTimer: 0.4, destX: ex, destY: ey, wanderTimer: 0 });
}

function elegirDestinoWander(e) {
  const ce = Math.floor(e.x / S), fe = Math.floor(e.y / S);
  for (let i = 0; i < 15; i++) {
    const dc = Math.floor(Math.random() * 7) - 3, df = Math.floor(Math.random() * 7) - 3;
    if (dc === 0 && df === 0) continue;
    const c = ce + dc, f = fe + df, sec = getSec(c, f), tx = c * S + S / 2, ty = f * S + S / 2;
    if (!sec.w.some(p => tx + 24 > p.x && tx - 24 < p.x + p.w && ty + 24 > p.y && ty - 24 < p.y + p.h)) { e.destX = tx; e.destY = ty; e.wanderTimer = 8; return; }
  }
}

function activarModoAnger(e) { if (e.modo === "wander") { e.modo = "anger"; e.timerIra = 15; e.sndTimer = 0; } }

function celdaLibre44(nx, ny) {
  const wx = nx * 44 + 22, wy = ny * 44 + 22;
  return !getSec(Math.floor(wx / S), Math.floor(wy / S)).w.some(p => wx + 15 > p.x && wx - 15 < p.x + p.w && wy + 15 > p.y && wy - 15 < p.y + p.h);
}

function calcularRutaEntidad3(ex, ey, jx, jy) {
  const sx = Math.floor(ex / 44), sy = Math.floor(ey / 44);
  let tx = Math.floor(jx / 44), ty = Math.floor(jy / 44);
  if (Math.hypot(jx - ex, jy - ey) > 900) {
    const cIni = Math.floor(ex / S), fIni = Math.floor(ey / S), cObj = Math.floor(jx / S), fObj = Math.floor(jy / S);
    const colaSec = [{ c: cIni, f: fIni, sig: null }], visSec = new Set([cIni + "," + fIni]);
    let itSec = 0;
    while (colaSec.length > 0 && itSec++ < 600) {
      const act = colaSec.shift();
      if (act.c === cObj && act.f === fObj) {
        if (act.sig) { tx = Math.floor((act.sig.c * S + S / 2) / 44); ty = Math.floor((act.sig.f * S + S / 2) / 44); }
        break;
      }
      for (const v of [{ c: act.c, f: act.f - 1, ok: paso(act.c, act.f, 0) }, { c: act.c, f: act.f + 1, ok: paso(act.c, act.f + 1, 0) }, { c: act.c - 1, f: act.f, ok: paso(act.c, act.f, 1) }, { c: act.c + 1, f: act.f, ok: paso(act.c + 1, act.f, 1) }]) {
        const k = v.c + "," + v.f;
        if (v.ok && !visSec.has(k)) { visSec.add(k); colaSec.push({ c: v.c, f: v.f, sig: act.sig || { c: v.c, f: v.f } }); }
      }
    }
  }
  if (sx === tx && sy === ty) return { x: jx, y: jy };
  const cola = [{ x: sx, y: sy, primero: null }], visitados = new Set([sx + "," + sy]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  let iter = 0;
  while (cola.length > 0 && iter++ < 2500) {
    const act = cola.shift();
    if (act.x === tx && act.y === ty) return act.primero ? { x: act.primero.x * 44 + 22, y: act.primero.y * 44 + 22 } : { x: jx, y: jy };
    for (const [dx, dy] of dirs) {
      const nx = act.x + dx, ny = act.y + dy, key = nx + "," + ny;
      if (visitados.has(key)) continue;
      if (dx !== 0 && dy !== 0 && (!celdaLibre44(act.x + dx, act.y) || !celdaLibre44(act.x, act.y + dy))) continue;
      visitados.add(key);
      if (celdaLibre44(nx, ny)) cola.push({ x: nx, y: ny, primero: act.primero || { x: nx, y: ny } });
    }
  }
  return { x: jx, y: jy };
}

function avanzarPathfindingEntidad3(e, ox, oy, distAvance) {
  let rem = distAvance;
  while (rem > 0) {
    const paso = Math.min(18, rem), sig = calcularRutaEntidad3(e.x, e.y, ox, oy);
    const dx = sig.x - e.x, dy = sig.y - e.y, d = Math.hypot(dx, dy);
    if (d <= 1) break;
    const m = Math.min(paso, d); e.x += (dx / d) * m; e.y += (dy / d) * m;
    resolverParedesEntidad2(e); rem -= paso;
  }
}

function avanzarDirectoSinParedes(e, tx, ty, distAvance) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  if (d <= 0.001) return;
  const mover = Math.min(distAvance, d);
  e.x += (dx / d) * mover;
  e.y += (dy / d) * mover;
}

function interpolarColorHex(c1, c2, t) {
  const p = Math.min(1, Math.max(0, t));
  const r1 = parseInt(c1.slice(1, 3), 16), g1 = parseInt(c1.slice(3, 5), 16), b1 = parseInt(c1.slice(5, 7), 16);
  const r2 = parseInt(c2.slice(1, 3), 16), g2 = parseInt(c2.slice(3, 5), 16), b2 = parseInt(c2.slice(5, 7), 16);
  const r = Math.round(r1 + (r2 - r1) * p), g = Math.round(g1 + (g2 - g1) * p), b = Math.round(b1 + (b2 - b1) * p);
  return `rgb(${r}, ${g}, ${b})`;
}

function impactoBalaEntidad3(bx, by) {
  for (const e of llorones) { if (Math.hypot(bx - e.x, by - e.y) < e.r + 5) { if (e.modo === "wander") activarModoAnger(e); return true; } }
  return false;
}

function actualizarEntidad3(dt) {
  for (let i = llorones.length - 1; i >= 0; i--) {
    const e = llorones[i];
    e.timerVida -= dt;
    if (e.timerVida <= 0) {
      llorones.splice(i, 1);
      notificarEntidadTerminada();
      continue;
    }

    const dist = Math.hypot(jug.x - e.x, jug.y - e.y);
    if (e.modo === "wander" && dist > 2200) { const pos = buscarPuntoSpawnSeguro(); e.x = pos.x; e.y = pos.y; e.destX = pos.x; e.destY = pos.y; continue; }
    if (e.modo === "wander") {
      if (dist <= jug.r + e.r + 2 || estaIluminado(e)) { activarModoAnger(e); continue; }
      e.wanderTimer -= dt;
      if (e.wanderTimer <= 0 || Math.hypot(e.destX - e.x, e.destY - e.y) < 35) elegirDestinoWander(e);
      avanzarPathfindingEntidad3(e, e.destX, e.destY, 75 * dt);
      e.sndTimer -= dt; if (e.sndTimer <= 0) { sndLloriqueoOGrito(dist, "wander", 0); e.sndTimer = 1.15; }
    } else if (e.modo === "anger") {
      e.timerIra -= dt;
      const p = 1 - Math.max(0, e.timerIra) / 15;
      e.sndTimer -= dt; if (e.sndTimer <= 0) { sndLloriqueoOGrito(dist, "anger", p); e.sndTimer = Math.max(0.32, 0.85 - p * 0.5); }
      if (e.timerIra <= 0) { e.modo = "caza"; e.sndTimer = 0; }
    } else if (e.modo === "caza") {
      avanzarDirectoSinParedes(e, jug.x, jug.y, 760 * dt);
      e.sndTimer -= dt; if (e.sndTimer <= 0) { sndLloriqueoOGrito(dist, "anger", 1); e.sndTimer = 0.45; }
      if (Math.hypot(jug.x - e.x, jug.y - e.y) < jug.r + e.r) { mostrarMuerte(); break; }
    }
  }
}

function dibujarEntidad3(camX, camY) {
  const ahora = performance.now() * 0.001;
  for (const e of llorones) {
    ctx.save();
    let ox = 0, oy = 0, colorRelleno = "#e2e8f0";
    if (e.modo === "anger") {
      const p = 1 - Math.max(0, e.timerIra) / 15;
      const frec = 10 + p * 38;
      const amp = 1.5 + p * 8.5;
      ox = Math.sin(ahora * frec) * amp + (Math.random() - 0.5) * (p * 3);
      oy = Math.cos(ahora * (frec * 1.17)) * amp + (Math.random() - 0.5) * (p * 3);
      colorRelleno = interpolarColorHex("#e2e8f0", "#f43f5e", p);
    } else if (e.modo === "caza") {
      colorRelleno = "#f43f5e";
    }
    ctx.beginPath(); ctx.arc(e.x - camX + ox, e.y - camY + oy, e.r, 0, Math.PI * 2);
    ctx.fillStyle = colorRelleno; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#000000"; ctx.stroke(); ctx.restore();
  }
}
