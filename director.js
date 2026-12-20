let headstartTimer = 10;
const cooldownRanuras = [];

function resetDirector() {
  headstartTimer = 10;
  cooldownRanuras.length = 0;
}

// Llamado cuando una entidad desaparece por tiempo o muere a disparos
function notificarEntidadTerminada() {
  cooldownRanuras.push(20);
}

function obtenerCupoEntidades() {
  if (jug.pts >= 500) return 3;
  if (jug.pts > 200) return 2;
  return 1;
}

function buscarPuntoSpawnSeguro() {
  const cj = Math.floor(jug.x / S), fj = Math.floor(jug.y / S);
  const candidatos = [];

  for (let radio = 2; radio <= 3; radio++) {
    for (let dc = -radio; dc <= radio; dc++) {
      for (let df = -radio; df <= radio; df++) {
        if (Math.abs(dc) !== radio && Math.abs(df) !== radio) continue;
        const c = cj + dc, f = fj + df;
        if (c === 0 && f === 0) continue;
        const sec = getSec(c, f);
        const ex = c * S + S / 2, ey = f * S + S / 2;
        const choca = sec.w.some(p => ex + 24 > p.x && ex - 24 < p.x + p.w && ey + 24 > p.y && ey - 24 < p.y + p.h);
        if (!choca && hayCaminoAlJugador(c, f)) {
          candidatos.push({ x: ex, y: ey });
        }
      }
    }
  }

  if (candidatos.length > 0) {
    return candidatos[Math.floor(Math.random() * candidatos.length)];
  }
  const ang = Math.random() * Math.PI * 2;
  return { x: jug.x + Math.cos(ang) * 750, y: jug.y + Math.sin(ang) * 750 };
}

function spawnearEntidadAleatoria() {
  const disponibles = [];
  if (ene.length === 0) disponibles.push(1);
  if (acechadores.length === 0) disponibles.push(2);
  if (llorones.length === 0) disponibles.push(3);
  if (
    typeof entidades4 !== "undefined" &&
    entidades4.length === 0 &&
    (typeof cooldownEntidad4 === "undefined" || cooldownEntidad4 <= 0)
  ) {
    disponibles.push(4);
  }
  if (disponibles.length === 0) return;

  const elegida = disponibles[Math.floor(Math.random() * disponibles.length)];
  const pos = buscarPuntoSpawnSeguro();

  if (elegida === 1) iniciarPersecucionEne1(pos.x, pos.y);
  else if (elegida === 2) iniciarPersecucion(pos.x, pos.y);
  else if (elegida === 3) invocarEntidad3En(pos.x, pos.y);
  else if (elegida === 4 && typeof invocarEntidad4En === "function") invocarEntidad4En(pos.x, pos.y);
}

function actualizarDirector(dt) {
  if (headstartTimer > 0) {
    headstartTimer = Math.max(0, headstartTimer - dt);
    return;
  }

  for (let i = cooldownRanuras.length - 1; i >= 0; i--) {
    cooldownRanuras[i] -= dt;
    if (cooldownRanuras[i] <= 0) cooldownRanuras.splice(i, 1);
  }

  const totalE4 = typeof entidades4 !== "undefined" ? entidades4.length : 0;
  const activas = ene.length + acechadores.length + llorones.length + totalE4;
  const cupo = obtenerCupoEntidades();

  while (activas + cooldownRanuras.length > cupo && cooldownRanuras.length > 0) {
    cooldownRanuras.pop();
  }

  if (activas + cooldownRanuras.length < cupo) {
    spawnearEntidadAleatoria();
  }
}
