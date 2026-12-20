const c = document.getElementById("c"), ctx = c.getContext("2d");
const dc = document.createElement("canvas"), dctx = dc.getContext("2d");
const $ = id => document.getElementById(id);

const fit = () => {
  c.width = dc.width = Math.max(1, innerWidth);
  c.height = dc.height = Math.max(1, innerHeight);
};
addEventListener("resize", fit);
fit();

const jug = { x: S / 2, y: S / 2, r: 18, v: 250, ang: 0, on: false, pts: 0, slow: 0, dead: false, step: 0 };
const keys = {}, rat = { x: c.width / 2, y: c.height / 2 };

function reset() {
  Object.assign(jug, { x: S / 2, y: S / 2, on: false, pts: 0, slow: 0, dead: false, step: 0 });
  if (typeof pausado !== "undefined") pausado = false;
  if (typeof duracionOscuro !== "undefined") duracionOscuro = 0;

  $("pts").textContent = "0";
  $("st").textContent = "APAGADA";
  $("st").style.color = "#f87171";
  $("sl").style.display = "none";
  $("go").style.display = "none";
  $("pause-menu").style.display = "none";
  $("lb-modal").style.display = "none";

  cache.clear();
  ene.length = 0;
  ras.length = 0;
  estadoEne1 = "libre";
  timerCiclo1 = 0;

  if (typeof resetEntidad2 === "function") resetEntidad2();
  if (typeof resetEntidad3 === "function") resetEntidad3();
  if (typeof resetEntidad4 === "function") resetEntidad4();
  if (typeof resetDirector === "function") resetDirector();
  if (typeof resetArma === "function") resetArma();
  if (typeof resetGPS === "function") resetGPS();
  if (typeof resetAmbiente === "function") resetAmbiente();
  if (typeof actualizarRecordHUD === "function") actualizarRecordHUD();
}

addEventListener("keydown", e => {
  const estaPausado = typeof pausado !== "undefined" && pausado;
  if (estaPausado || jug.dead) return;
  initAudio();
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (k === "e" && !e.repeat) {
    jug.on = !jug.on;
    $("st").textContent = jug.on ? "ENCENDIDA" : "APAGADA";
    $("st").style.color = jug.on ? "#fde047" : "#f87171";
  }
});

addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });
addEventListener("mousemove", e => {
  const estaPausado = typeof pausado !== "undefined" && pausado;
  if (!estaPausado) { rat.x = e.clientX; rat.y = e.clientY; }
});
addEventListener("mousedown", () => {
  const estaPausado = typeof pausado !== "undefined" && pausado;
  if (!estaPausado && !jug.dead) initAudio();
});

let last = performance.now();

function loop(now) {
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  const estaPausado = typeof pausado !== "undefined" && pausado;

  try {
    if (!jug.dead && !estaPausado) {
      if (jug.slow > 0) {
        jug.slow = Math.max(0, jug.slow - dt);
        $("sl").style.display = "block";
        $("sl").textContent = `¡RALENTIZADO! (${jug.slow.toFixed(1)}s)`;
      } else {
        $("sl").style.display = "none";
      }

      const vel = jug.slow > 0 ? jug.v * 0.45 : jug.v;
      let mx = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);
      let my = (keys.s ? 1 : 0) - (keys.w ? 1 : 0);
      if (mx || my) {
        if (mx && my) { mx *= 0.7071; my *= 0.7071; }
        jug.x += mx * vel * dt;
        jug.y += my * vel * dt;
        jug.step += dt;
        if (jug.step >= (jug.slow > 0 ? 0.52 : 0.32)) { jug.step = 0; sndJug(); }
      } else {
        jug.step = 0.25;
      }

      const cj = Math.floor(jug.x / S), fj = Math.floor(jug.y / S);
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          const s = getSec(cj + i, fj + j);
          for (const p of s.w) {
            const nx = Math.max(p.x, Math.min(jug.x, p.x + p.w));
            const ny = Math.max(p.y, Math.min(jug.y, p.y + p.h));
            const dx = jug.x - nx, dy = jug.y - ny, d2 = dx * dx + dy * dy;
            if (d2 < jug.r * jug.r) {
              const d = Math.sqrt(d2);
              if (d === 0) jug.y = p.y - jug.r;
              else { const o = jug.r - d; jug.x += dx / d * o; jug.y += dy / d * o; }
            }
          }
          if (s.doc && !s.doc.ok && Math.hypot(jug.x - s.doc.x, jug.y - s.doc.y) < jug.r + 12) {
            s.doc.ok = true;
            jug.pts += 10;
            $("pts").textContent = jug.pts;
            if (typeof actualizarRecordHUD === "function") actualizarRecordHUD();
          }
        }
      }

      if (typeof actualizarDirector === "function") actualizarDirector(dt);

      if (estadoEne1 === "persiguiendo") {
        timerCiclo1 -= dt;
        if (timerCiclo1 <= 0) {
          ene.length = 0;
          estadoEne1 = "libre";
          if (typeof notificarEntidadTerminada === "function") notificarEntidadTerminada();
        }
      }

      for (let i = ene.length - 1; i >= 0; i--) {
        const e = ene[i], dist = Math.hypot(jug.x - e.x, jug.y - e.y);
        if (dist > 1600) {
          const ang = Math.random() * Math.PI * 2;
          e.x = jug.x + Math.cos(ang) * 800;
          e.y = jug.y + Math.sin(ang) * 800;
          continue;
        }
        if (dist < jug.r + e.r) { if (typeof mostrarMuerte === "function") mostrarMuerte(); break; }
        if (dist > 1) { e.x += (jug.x - e.x) / dist * e.v * dt; e.y += (jug.y - e.y) / dist * e.v * dt; }
        e.t += dt; if (e.t >= 0.18) { e.t = 0; ras.push({ x: e.x, y: e.y, r: 16, vida: 7 }); }
        e.st += dt; if (e.st >= 0.95) { e.st = 0; sndEne(dist); }
      }

      for (let i = ras.length - 1; i >= 0; i--) {
        const r = ras[i];
        r.vida -= dt;
        if (r.vida <= 0) { ras.splice(i, 1); continue; }
        if (Math.hypot(jug.x - r.x, jug.y - r.y) < jug.r + r.r) jug.slow = 3;
      }

      if (typeof actualizarEntidad2 === "function") actualizarEntidad2(dt);
      if (typeof actualizarEntidad3 === "function") actualizarEntidad3(dt);
      if (typeof actualizarEntidad4 === "function") actualizarEntidad4(dt);
      if (typeof actualizarArma === "function") actualizarArma(dt);
      if (typeof actualizarGPS === "function") actualizarGPS(dt);
      if (typeof actualizarAmbiente === "function") actualizarAmbiente(dt);
    }

    const cx = c.width / 2, cy = c.height / 2, camX = jug.x - cx, camY = jug.y - cy;
    jug.ang = Math.atan2(rat.y - cy, rat.x - cx);

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.strokeStyle = "#273549";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = Math.floor(camX / 55) * 55; x < camX + c.width + 55; x += 55) {
      ctx.moveTo(x - camX, 0); ctx.lineTo(x - camX, c.height);
    }
    for (let y = Math.floor(camY / 55) * 55; y < camY + c.height + 55; y += 55) {
      ctx.moveTo(0, y - camY); ctx.lineTo(c.width, y - camY);
    }
    ctx.stroke();

    for (const r of ras) {
      ctx.beginPath();
      ctx.arc(r.x - camX, r.y - camY, r.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(3,5,10,${Math.min(0.75, r.vida / 3)})`;
      ctx.fill();
    }

    for (let i = Math.floor(camX / S) - 1; i <= Math.floor((camX + c.width) / S) + 1; i++) {
      for (let j = Math.floor(camY / S) - 1; j <= Math.floor((camY + c.height) / S) + 1; j++) {
        const s = getSec(i, j);
        if (s.doc && !s.doc.ok) {
          ctx.save();
          ctx.translate(s.doc.x - camX, s.doc.y - camY);
          ctx.rotate(s.doc.a);
          ctx.fillStyle = "#f8fafc"; ctx.fillRect(-8, -10, 16, 20);
          ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1.5; ctx.strokeRect(-8, -10, 16, 20);
          ctx.fillStyle = "#64748b";
          ctx.fillRect(-5, -6, 10, 2); ctx.fillRect(-5, -2, 10, 2); ctx.fillRect(-5, 2, 7, 2);
          ctx.restore();
        }
        for (const p of s.w) {
          ctx.fillStyle = p.c;
          ctx.fillRect(p.x - camX, p.y - camY, p.w, p.h);
          ctx.strokeStyle = "#020617";
          ctx.lineWidth = 2;
          ctx.strokeRect(p.x - camX, p.y - camY, p.w, p.h);
        }
      }
    }

    for (const e of ene) {
      ctx.beginPath();
      ctx.arc(e.x - camX, e.y - camY, e.r, 0, Math.PI * 2);
      ctx.fillStyle = "#000"; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = "#334155"; ctx.stroke();
    }

    if (typeof dibujarEntidad2 === "function") dibujarEntidad2(camX, camY);
    if (typeof dibujarEntidad3 === "function") dibujarEntidad3(camX, camY);
    if (typeof dibujarEntidad4 === "function") dibujarEntidad4(camX, camY);
    if (typeof dibujarArmasYBalas === "function") dibujarArmasYBalas(camX, camY);
    if (typeof dibujarGPS === "function") dibujarGPS(camX, camY);

    dctx.globalCompositeOperation = "source-over";
    dctx.fillStyle = "rgba(2,4,10,0.98)";
    dctx.fillRect(0, 0, dc.width, dc.height);

    dctx.globalCompositeOperation = "destination-out";
    const R = 240, hl = dctx.createRadialGradient(cx, cy, 18, cx, cy, R);
    hl.addColorStop(0, "rgba(0,0,0,0.42)");
    hl.addColorStop(0.92, "rgba(0,0,0,0.34)");
    hl.addColorStop(0.98, "rgba(0,0,0,0.22)");
    hl.addColorStop(1, "rgba(0,0,0,0)");
    dctx.fillStyle = hl;
    dctx.beginPath();
    dctx.arc(cx, cy, R, 0, Math.PI * 2);
    dctx.fill();

    let polyLuz = null;
    if (jug.on && typeof calcularPoligonoLinterna === "function") {
      const alc = 450, ap = Math.PI / 4.5;
      polyLuz = calcularPoligonoLinterna(jug.x, jug.y, jug.ang, ap, alc);
      const gr = dctx.createRadialGradient(cx, cy, jug.r, cx, cy, alc);
      gr.addColorStop(0, "rgba(0,0,0,1)");
      gr.addColorStop(0.8, "rgba(0,0,0,0.92)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      dctx.fillStyle = gr;
      dctx.beginPath();
      dctx.moveTo(cx, cy);
      for (const pt of polyLuz) dctx.lineTo(pt.x - camX, pt.y - camY);
      dctx.closePath();
      dctx.fill();
    }

    ctx.drawImage(dc, 0, 0);

    if (typeof dibujarAmbiente === "function") dibujarAmbiente(camX, camY);

    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(148,163,184,0.24)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (jug.on && polyLuz) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (const pt of polyLuz) ctx.lineTo(pt.x - camX, pt.y - camY);
      ctx.closePath();
      ctx.fillStyle = "rgba(254,240,138,0.14)";
      ctx.fill();
    }

    if (typeof dibujarPistolaEnMano === "function") dibujarPistolaEnMano(cx, cy);

    ctx.beginPath();
    ctx.arc(cx, cy, jug.r, 0, Math.PI * 2);
    ctx.fillStyle = jug.slow > 0 ? "#60a5fa" : "#2563eb";
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "#000";
    ctx.stroke();

    // Solo oscurece durante el parpadeo activo de la entidad 2, nunca en pausa o muerte
    const hayAcechador = typeof acechadores !== "undefined" && acechadores.length > 0;
    if (hayAcechador && !estaPausado && !jug.dead && typeof duracionOscuro !== "undefined" && duracionOscuro > 0) {
      ctx.fillStyle = "#02040a";
      ctx.fillRect(0, 0, c.width, c.height);
    }

    $("xy").textContent = `X:${Math.round(jug.x)} Y:${Math.round(jug.y)}`;
  } catch (err) {
    console.error("Error en el bucle del juego:", err);
  }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
