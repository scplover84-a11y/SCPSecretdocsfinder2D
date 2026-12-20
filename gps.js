const gpsItems = [];
let tieneGPS = false;
let semillaGPS = Math.random() * 100000;
let headstartGPS = 180; // 3 minutos
let ultimoTickGPS = performance.now();
const cacheIconosEntidad = {};

function textoGPS(clave, respaldo) {
  if (typeof t === "function") {
    const trad = t(clave);
    if (trad && trad !== clave) return trad;
  }
  return respaldo;
}

function rndGPS(a, b, c = 0) {
  const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + semillaGPS * 19.19) * 43758.5453123;
  return n - Math.floor(n);
}

function resetGPS() {
  gpsItems.length = 0;
  tieneGPS = false;
  semillaGPS = Math.random() * 100000;
  headstartGPS = 180;
  ultimoTickGPS = performance.now();
  const hud = document.getElementById("gps-hud");
  const list = document.getElementById("gps-list");
  if (hud) hud.style.display = "none";
  if (list) list.innerHTML = "";
}

function obtenerIconoEntidad(fill, stroke, tipoEspecial) {
  const clave = `${fill}|${stroke}|${tipoEspecial || "circulo"}`;
  if (cacheIconosEntidad[clave]) return cacheIconosEntidad[clave];

  const esE4 = tipoEspecial === "punteroE4";
  const tam = esE4 ? 22 : 16;
  const ic = document.createElement("canvas");
  ic.width = tam;
  ic.height = tam;
  const ictx = ic.getContext("2d");

  if (esE4) {
    ictx.beginPath();
    ictx.moveTo(21.5, 11);
    ictx.lineTo(11.5, 4.5);
    ictx.lineTo(11.5, 17.5);
    ictx.closePath();
    ictx.fillStyle = fill;
    ictx.fill();
    ictx.lineWidth = 2.2;
    ictx.strokeStyle = stroke;
    ictx.stroke();

    ictx.beginPath();
    ictx.arc(9.2, 11, 6.8, 0, Math.PI * 2);
    ictx.fillStyle = fill;
    ictx.fill();
    ictx.lineWidth = 2.2;
    ictx.strokeStyle = stroke;
    ictx.stroke();
  } else {
    ictx.beginPath();
    ictx.arc(8, 8, 5.5, 0, Math.PI * 2);
    ictx.fillStyle = fill;
    ictx.fill();
    ictx.lineWidth = 2;
    ictx.strokeStyle = stroke;
    ictx.stroke();
  }

  const url = ic.toDataURL();
  cacheIconosEntidad[clave] = url;
  return url;
}

function filaGPSConIcono(fill, stroke, texto, tipoEspecial) {
  const esE4 = tipoEspecial === "punteroE4";
  const tam = esE4 ? 22 : 16;
  const src = obtenerIconoEntidad(fill, stroke, tipoEspecial);
  return `<div class="gps-row"><img class="gps-icon" src="${src}" alt="" width="${tam}" height="${tam}" style="vertical-align:middle;margin-right:6px" /><span>${texto}</span></div>`;
}

function intentarSpawnGPS(col, fil, x0, y0, paredes) {
  if (headstartGPS > 0 || tieneGPS || (col === 0 && fil === 0) || gpsItems.length >= 3) return;
  if (gpsItems.some(g => g.col === col && g.fil === fil)) return;

  if (rndGPS(col, fil, 1) < 0.35) {
    for (let i = 0; i < 12; i++) {
      const gx = x0 + 70 + rndGPS(col, fil, i * 3 + 2) * (S - 140);
      const gy = y0 + 70 + rndGPS(col, fil, i * 5 + 3) * (S - 140);
      if (Math.hypot(gx - jug.x, gy - jug.y) < 350) continue;
      if (gpsItems.some(g => Math.hypot(gx - g.x, gy - g.y) < 450)) continue;
      const choca = paredes.some(p => gx + 16 > p.x && gx - 16 < p.x + p.w && gy + 16 > p.y && gy - 16 < p.y + p.h);
      if (!choca) {
        gpsItems.push({ x: gx, y: gy, col, fil });
        break;
      }
    }
  }
}

function actualizarGPS(dt) {
  const ahora = performance.now();
  const delta = typeof dt === "number" ? dt : Math.min(0.1, Math.max(0, (ahora - ultimoTickGPS) / 1000));
  ultimoTickGPS = ahora;

  const estaPausado = typeof pausado !== "undefined" && pausado;
  const jugadorMuerto = typeof jug !== "undefined" && jug && jug.dead;

  if (!estaPausado && !jugadorMuerto && headstartGPS > 0) {
    headstartGPS = Math.max(0, headstartGPS - delta);
  }

  for (let i = gpsItems.length - 1; i >= 0; i--) {
    if (Math.hypot(jug.x - gpsItems[i].x, jug.y - gpsItems[i].y) < jug.r + 16) {
      gpsItems.length = 0;
      tieneGPS = true;
      const hud = document.getElementById("gps-hud");
      if (hud) hud.style.display = "flex";
      break;
    }
  }

  const list = document.getElementById("gps-list");
  if (!list || !tieneGPS) return;

  const filas = [];
  if (typeof ene !== "undefined" && ene.length > 0) {
    const d = Math.round(Math.hypot(ene[0].x - jug.x, ene[0].y - jug.y));
    filas.push(filaGPSConIcono("#000000", "#334155", `${textoGPS("gpsCaza", "Caza")} (${d}px)`, "circulo"));
  }
  if (typeof acechadores !== "undefined" && acechadores.length > 0) {
    const d = Math.round(Math.hypot(acechadores[0].x - jug.x, acechadores[0].y - jug.y));
    filas.push(filaGPSConIcono("#fde6b8", "#000000", `${textoGPS("gpsActiva", "Activa")} (${d}px)`, "circulo"));
  }
  if (typeof llorones !== "undefined" && llorones.length > 0) {
    const e3 = llorones[0];
    const d = Math.round(Math.hypot(e3.x - jug.x, e3.y - jug.y));
    const est = e3.modo === "wander"
      ? textoGPS("gpsPasiva", "Pasiva")
      : e3.modo === "anger"
      ? textoGPS("gpsIra", "Ira")
      : textoGPS("gpsCaza", "Caza");
    const colorE3 = e3.modo === "wander" ? "#e2e8f0" : "#f43f5e";
    filas.push(filaGPSConIcono(colorE3, "#000000", `${est} (${d}px)`, "circulo"));
  }
  if (typeof entidades4 !== "undefined" && entidades4.length > 0) {
    const e4 = entidades4[0];
    const d = Math.round(Math.hypot(e4.x - jug.x, e4.y - jug.y));
    const est4 = e4.modo === "chase" ? textoGPS("gpsCaza", "Caza") : textoGPS("gpsPasiva", "Pasiva");
    filas.push(filaGPSConIcono("#f8fafc", "#000000", `${est4} (${d}px)`, "punteroE4"));
  }
  if (filas.length === 0) {
    const seg = typeof headstartTimer !== "undefined" && headstartTimer > 0 ? Math.ceil(headstartTimer) : null;
    filas.push(
      seg
        ? `<div class="gps-row"><span class="gps-next">?</span><span>${textoGPS("gpsProxima", "Próxima en")} ${seg}s</span></div>`
        : `<div class="gps-row"><span class="gps-next">?</span><span>${textoGPS("gpsBuscando", "Buscando...")}</span></div>`
    );
  }

  const htmlNuevo = filas.join("");
  if (list.innerHTML !== htmlNuevo) list.innerHTML = htmlNuevo;
}

function trazarRectRedondeado(x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function dibujarGPS(camX, camY) {
  if (headstartGPS > 0) return;
  const pulso = 0.5 + 0.5 * Math.sin(performance.now() * 0.006);

  for (const g of gpsItems) {
    ctx.save();
    ctx.translate(g.x - camX, g.y - camY);

    ctx.beginPath();
    ctx.arc(0, 1, 17 + pulso * 2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(74, 222, 128, ${0.14 + pulso * 0.1})`;
    ctx.fill();

    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.lineTo(-6, -16);
    ctx.stroke();

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.lineTo(-6, -16);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-6, -17, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = "#4ade80";
    ctx.fill();

    trazarRectRedondeado(-10, -10, 20, 22, 3.5);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "#020617";
    ctx.stroke();

    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
    ctx.stroke();

    ctx.fillStyle = "#052e16";
    ctx.fillRect(-7.5, -7.5, 15, 11);
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 1;
    ctx.strokeRect(-7.5, -7.5, 15, 11);

    ctx.strokeStyle = "rgba(74, 222, 128, 0.35)";
    ctx.beginPath();
    ctx.moveTo(0, -7.5);
    ctx.lineTo(0, 3.5);
    ctx.moveTo(-7.5, -2);
    ctx.lineTo(7.5, -2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(1.5, -2.5, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = "#4ade80";
    ctx.fill();

    ctx.fillStyle = "#334155";
    ctx.fillRect(-6.5, 6, 3.5, 3);
    ctx.fillRect(-1.5, 6, 3.5, 3);
    ctx.fillStyle = "#4ade80";
    ctx.fillRect(3.5, 6, 3.5, 3);

    ctx.restore();
  }
}
