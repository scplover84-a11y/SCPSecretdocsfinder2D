const entidades4 = [];
const minionsEntidad4 = [];

const RANGO_DETECCION_E4 = 400;
const RADIO_MAX_MINION_E4 = 400;
const DURACION_VIDA_E4 = 180; // 3 minutos
const COOLDOWN_REAPARICION_E4 = 300; // 5 minutos
const INTERVALO_SPAWN_MINION = 30;
const MAX_MINIONS_E4 = 10;

const VEL_BASE_E4 = 75;
const INCREMENTO_VEL_POR_MINION_E4 = 26;

let cooldownEntidad4 = 0;

function resetEntidad4() {
  entidades4.length = 0;
  minionsEntidad4.length = 0;
  cooldownEntidad4 = 0;
}

function sndPasoDeportivo(dist) {
  if (typeof actx === "undefined" || !actx) return;
  const vol = Math.max(0, 1 - dist / 1200);
  if (vol <= 0.02) return;

  const t = actx.currentTime;
  const dur = 0.09;
  const bufSize = Math.floor(actx.sampleRate * dur);
  const buf = actx.createBuffer(1, bufSize, actx.sampleRate);
  const data = buf.getChannelData(0);

  for (let i = 0; i < bufSize; i++) {
    const env = Math.pow(1 - i / bufSize, 2.5);
    data[i] = (Math.random() * 2 - 1) * env * 0.65;
  }

  const noise = actx.createBufferSource();
  noise.buffer = buf;

  const bp = actx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(1350 + Math.random() * 280, t);
  bp.Q.value = 2.2;

  const lp = actx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(2400, t);

  const g = actx.createGain();
  g.gain.setValueAtTime(vol * 0.28, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);

  noise.connect(bp);
  bp.connect(lp);
  lp.connect(g);
  g.connect(actx.destination);
  if (typeof rev !== "undefined" && rev) g.connect(rev);

  noise.start(t);
  noise.stop(t + dur);
}

function sndRespiracionProfunda(dist) {
  if (typeof actx === "undefined" || !actx) return;
  const vol = Math.max(0, 1 - dist / 1350);
  if (vol <= 0.025) return;

  const t = actx.currentTime;
  const dur = 2.1;
  const bufSize = Math.floor(actx.sampleRate * dur);
  const buf = actx.createBuffer(1, bufSize, actx.sampleRate);
  const data = buf.getChannelData(0);

  let abisal = 0;
  for (let i = 0; i < bufSize; i++) {
    const crudo = Math.random() * 2 - 1;
    abisal = abisal * 0.94 + crudo * 0.06;
    const fase = i / bufSize;
    const envolvente = Math.sin(fase * Math.PI);
    const oleaje = 0.72 + 0.28 * Math.sin(fase * Math.PI * 3);
    data[i] = abisal * Math.pow(envolvente, 1.35) * oleaje;
  }

  const noise = actx.createBufferSource();
  noise.buffer = buf;

  const filtro = actx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(115, t);
  filtro.frequency.linearRampToValueAtTime(210, t + dur * 0.42);
  filtro.frequency.exponentialRampToValueAtTime(68, t + dur);
  filtro.Q.value = 3.2;

  const sub = actx.createOscillator();
  sub.type = "sine";
  sub.frequency.setValueAtTime(52, t);
  sub.frequency.linearRampToValueAtTime(74, t + dur * 0.45);
  sub.frequency.exponentialRampToValueAtTime(34, t + dur);

  const subGain = actx.createGain();
  subGain.gain.setValueAtTime(0.001, t);
  subGain.gain.linearRampToValueAtTime(vol * 0.22, t + dur * 0.45);
  subGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

  const g = actx.createGain();
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(vol * 0.48, t + dur * 0.42);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);

  noise.connect(filtro);
  filtro.connect(g);
  g.connect(actx.destination);
  sub.connect(subGain);
  subGain.connect(actx.destination);
  if (typeof rev !== "undefined" && rev) {
    g.connect(rev);
    subGain.connect(rev);
  }

  noise.start(t);
  noise.stop(t + dur);
  sub.start(t);
  sub.stop(t + dur);
}

function calcularVelocidadEntidad4(cantidadMinions) {
  const n = Math.max(0, Math.min(MAX_MINIONS_E4, cantidadMinions));
  return VEL_BASE_E4 + INCREMENTO_VEL_POR_MINION_E4 * n;
}

function contarMinionsDe(e4) {
  let total = 0;
  for (const m of minionsEntidad4) {
    if (m.ownerId === e4.id) total++;
  }
  return total;
}

function spawnearMinionPara(e4) {
  if (contarMinionsDe(e4) >= MAX_MINIONS_E4) return;
  minionsEntidad4.push({
    id: "m_" + Math.random().toString(36).slice(2, 9),
    ownerId: e4.id,
    x: e4.x,
    y: e4.y,
    r: 13,
    hp: 5,
    modo: e4.modo === "chase" ? "chase" : "wander",
    destX: e4.x,
    destY: e4.y,
    wanderTimer: 0,
    breathTimer: 0.7 + Math.random() * 1.4,
    ang: Math.random() * Math.PI * 2
  });
}

function invocarEntidad4En(ex, ey) {
  entidades4.length = 0;
  minionsEntidad4.length = 0;
  const e4 = {
    id: "e4_" + Math.random().toString(36).slice(2, 9),
    x: ex,
    y: ey,
    r: 19,
    hp: 15,
    modo: "wander",
    tiempoVida: DURACION_VIDA_E4,
    timerMinion: INTERVALO_SPAWN_MINION,
    destX: ex,
    destY: ey,
    wanderTimer: 0,
    stepTimer: 0.25,
    ang: 0
  };
  entidades4.push(e4);
  spawnearMinionPara(e4);
}

function elegirDestinoWanderE4(e, centroX, centroY, radioMax) {
  const tamSec = typeof S !== "undefined" ? S : 600;
  const baseX = typeof centroX === "number" ? centroX : e.x;
  const baseY = typeof centroY === "number" ? centroY : e.y;
  const maxR = typeof radioMax === "number" ? radioMax : tamSec * 2.5;

  for (let i = 0; i < 16; i++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = 70 + Math.random() * Math.max(50, maxR - 90);
    const tx = baseX + Math.cos(ang) * dist;
    const ty = baseY + Math.sin(ang) * dist;
    const sec = typeof getSec === "function" ? getSec(Math.floor(tx / tamSec), Math.floor(ty / tamSec)) : null;
    const paredes = sec && Array.isArray(sec.w) ? sec.w : [];
    const libre = !paredes.some(p => tx + 20 > p.x && tx - 20 < p.x + p.w && ty + 20 > p.y && ty - 20 < p.y + p.h);
    if (libre) {
      e.destX = tx;
      e.destY = ty;
      e.wanderTimer = 5 + Math.random() * 3;
      return;
    }
  }
  e.destX = baseX;
  e.destY = baseY;
  e.wanderTimer = 3;
}

function moverConPathfindingE4(ent, ox, oy, distAvance, reproducirPaso) {
  if (typeof jug === "undefined" || !jug) return;
  const prevX = ent.x;
  const prevY = ent.y;
  let rem = distAvance;

  while (rem > 0) {
    const paso = Math.min(18, rem);
    const sig = typeof calcularSiguientePunto === "function"
      ? calcularSiguientePunto(ent.x, ent.y, ox, oy)
      : { x: ox, y: oy };
    const dx = sig.x - ent.x;
    const dy = sig.y - ent.y;
    const d = Math.hypot(dx, dy);
    if (d <= 1) break;

    ent.ang = Math.atan2(dy, dx);
    const m = Math.min(paso, d);
    ent.x += (dx / d) * m;
    ent.y += (dy / d) * m;
    if (typeof resolverParedesEntidad2 === "function") resolverParedesEntidad2(ent);
    rem -= paso;
  }

  const movido = Math.hypot(ent.x - prevX, ent.y - prevY);
  if (reproducirPaso && movido > 0.4) {
    ent.stepTimer = (ent.stepTimer || 0) - (movido / Math.max(1, distAvance)) * 0.016;
    if (ent.stepTimer <= 0) {
      ent.stepTimer = 0.34;
      sndPasoDeportivo(Math.hypot(jug.x - ent.x, jug.y - ent.y));
    }
  }
}

function activarAlertaGrupoEntidad4(e4) {
  e4.modo = "chase";
  for (const m of minionsEntidad4) {
    if (m.ownerId === e4.id) {
      m.modo = "chase";
    }
  }
}

function eliminarEntidad4PorId(e4Id, darCooldownReaparicion) {
  for (let i = entidades4.length - 1; i >= 0; i--) {
    if (entidades4[i].id === e4Id) entidades4.splice(i, 1);
  }
  for (let i = minionsEntidad4.length - 1; i >= 0; i--) {
    if (minionsEntidad4[i].ownerId === e4Id) minionsEntidad4.splice(i, 1);
  }
  if (darCooldownReaparicion) {
    cooldownEntidad4 = COOLDOWN_REAPARICION_E4;
  }
  if (typeof notificarEntidadTerminada === "function") {
    notificarEntidadTerminada();
  }
}

function recibirDisparoEntidad4(bx, by) {
  for (let i = minionsEntidad4.length - 1; i >= 0; i--) {
    const m = minionsEntidad4[i];
    if (Math.hypot(bx - m.x, by - m.y) < m.r + 5) {
      m.hp -= 1;
      if (m.hp <= 0) {
        minionsEntidad4.splice(i, 1);
      }
      return true;
    }
  }

  for (let i = entidades4.length - 1; i >= 0; i--) {
    const e4 = entidades4[i];
    if (Math.hypot(bx - e4.x, by - e4.y) < e4.r + 5) {
      e4.hp -= 1;
      if (e4.hp <= 0) {
        eliminarEntidad4PorId(e4.id, false);
      }
      return true;
    }
  }

  return false;
}

function actualizarEntidad4(dt) {
  if (typeof jug === "undefined" || !jug) return;
  const tamSec = typeof S !== "undefined" ? S : 600;

  if (cooldownEntidad4 > 0) {
    cooldownEntidad4 = Math.max(0, cooldownEntidad4 - dt);
  }

  for (let i = entidades4.length - 1; i >= 0; i--) {
    const e4 = entidades4[i];
    e4.tiempoVida -= dt;
    if (e4.tiempoVida <= 0) {
      eliminarEntidad4PorId(e4.id, true);
      continue;
    }

    e4.timerMinion -= dt;
    if (e4.timerMinion <= 0) {
      e4.timerMinion = INTERVALO_SPAWN_MINION;
      spawnearMinionPara(e4);
    }

    const numMinions = contarMinionsDe(e4);
    const velActual = calcularVelocidadEntidad4(numMinions);
    const distJug = Math.hypot(jug.x - e4.x, jug.y - e4.y);

    if (e4.modo === "wander" && distJug <= RANGO_DETECCION_E4) {
      activarAlertaGrupoEntidad4(e4);
    }

    if (e4.modo === "chase") {
      moverConPathfindingE4(e4, jug.x, jug.y, velActual * dt, true);
    } else {
      if (distJug > 2300 && typeof buscarPuntoSpawnSeguro === "function") {
        const pos = buscarPuntoSpawnSeguro();
        e4.x = pos.x;
        e4.y = pos.y;
        e4.destX = pos.x;
        e4.destY = pos.y;
      }
      e4.wanderTimer -= dt;
      if (e4.wanderTimer <= 0 || Math.hypot(e4.destX - e4.x, e4.destY - e4.y) < 35) {
        elegirDestinoWanderE4(e4, e4.x, e4.y, tamSec * 2.5);
      }
      moverConPathfindingE4(e4, e4.destX, e4.destY, Math.min(130, velActual) * dt, true);
    }

    if (Math.hypot(jug.x - e4.x, jug.y - e4.y) < jug.r + e4.r) {
      if (typeof mostrarMuerte === "function") mostrarMuerte();
      break;
    }
  }

  // Miniones un poco más lentos que el jugador (78% de su velocidad)
  const velMinion = (jug.v || 250) * 0.78;

  for (let i = minionsEntidad4.length - 1; i >= 0; i--) {
    const m = minionsEntidad4[i];
    const dueno = entidades4.find(e4 => e4.id === m.ownerId);
    if (!dueno) {
      minionsEntidad4.splice(i, 1);
      continue;
    }

    const distDueno = Math.hypot(m.x - dueno.x, m.y - dueno.y);
    const distJug = Math.hypot(jug.x - m.x, jug.y - m.y);

    m.breathTimer = (m.breathTimer || 0) - dt;
    if (m.breathTimer <= 0) {
      m.breathTimer = 2.6 + Math.random() * 1.5;
      sndRespiracionProfunda(distJug);
    }

    if (m.modo === "wander" && distJug <= RANGO_DETECCION_E4) {
      m.modo = "chase";
    }

    if (m.modo === "chase") {
      moverConPathfindingE4(m, jug.x, jug.y, velMinion * dt, false);
    } else if (distDueno > RADIO_MAX_MINION_E4) {
      moverConPathfindingE4(m, dueno.x, dueno.y, velMinion * 1.2 * dt, false);
    } else {
      m.wanderTimer -= dt;
      if (m.wanderTimer <= 0 || Math.hypot(m.destX - m.x, m.destY - m.y) < 28) {
        elegirDestinoWanderE4(m, dueno.x, dueno.y, RADIO_MAX_MINION_E4 * 0.85);
      }
      moverConPathfindingE4(m, m.destX, m.destY, velMinion * 0.72 * dt, false);
    }

    if (Math.hypot(jug.x - m.x, jug.y - m.y) < jug.r + m.r) {
      if (typeof mostrarMuerte === "function") mostrarMuerte();
      break;
    }
  }
}

function dibujarPunteroBlancoE4(x, y, r, ang) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);

  ctx.beginPath();
  ctx.moveTo(r + 11, 0);
  ctx.lineTo(r - 2, -7);
  ctx.lineTo(r - 2, 7);
  ctx.closePath();
  ctx.fillStyle = "#f8fafc";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#000000";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = "#f8fafc";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#000000";
  ctx.stroke();

  ctx.restore();
}

function dibujarEntidad4(camX, camY) {
  for (const m of minionsEntidad4) {
    ctx.beginPath();
    ctx.arc(m.x - camX, m.y - camY, m.r, 0, Math.PI * 2);
    ctx.fillStyle = "#14532d";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#000000";
    ctx.stroke();
  }

  for (const e4 of entidades4) {
    dibujarPunteroBlancoE4(e4.x - camX, e4.y - camY, e4.r, e4.ang || 0);
  }
}