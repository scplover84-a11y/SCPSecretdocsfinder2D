const gpsItems = [];
let tieneGPS = false;

function resetGPS() {
  gpsItems.length = 0;
  tieneGPS = false;
  const hud = document.getElementById("gps-hud");
  const list = document.getElementById("gps-list");
  if (hud) hud.style.display = "none";
  if (list) list.innerHTML = "";
}

function intentarSpawnGPS(col, fil, x0, y0, paredes) {
  if (tieneGPS || (col === 0 && fil === 0) || gpsItems.length >= 2) return;
  if (h2(col + 503, fil + 619) < 0.14) {
    for (let i = 0; i < 10; i++) {
      const gx = x0 + 70 + h2(col + i * 11, fil + 31) * (S - 140);
      const gy = y0 + 70 + h2(col + 59, fil + i * 29) * (S - 140);
      if (Math.hypot(gx - jug.x, gy - jug.y) < 350) continue;
      const choca = paredes.some(p => gx + 16 > p.x && gx - 16 < p.x + p.w && gy + 16 > p.y && gy - 16 < p.y + p.h);
      if (!choca) {
        gpsItems.push({ x: gx, y: gy });
        break;
      }
    }
  }
}

function actualizarGPS() {
  for (let i = gpsItems.length - 1; i >= 0; i--) {
    if (Math.hypot(jug.x - gpsItems[i].x, jug.y - gpsItems[i].y) < jug.r + 16) {
      gpsItems.splice(i, 1);
      tieneGPS = true;
      const hud = document.getElementById("gps-hud");
      if (hud) hud.style.display = "flex";
    }
  }

  const list = document.getElementById("gps-list");
  if (!list || !tieneGPS) return;

  const filas = [];
  if (typeof ene !== "undefined" && ene.length > 0) {
    const d = Math.round(Math.hypot(ene[0].x - jug.x, ene[0].y - jug.y));
    filas.push(`<div class="gps-row"><span class="gps-dot" style="background:#ef4444">1</span><span>${t("gpsCaza")} (${d}px)</span></div>`);
  }
  if (typeof acechadores !== "undefined" && acechadores.length > 0) {
    const d = Math.round(Math.hypot(acechadores[0].x - jug.x, acechadores[0].y - jug.y));
    filas.push(`<div class="gps-row"><span class="gps-dot" style="background:#fde6b8">2</span><span>${t("gpsActiva")} (${d}px)</span></div>`);
  }
  if (typeof llorones !== "undefined" && llorones.length > 0) {
    const e3 = llorones[0];
    const d = Math.round(Math.hypot(e3.x - jug.x, e3.y - jug.y));
    const est = e3.modo === "wander" ? t("gpsPasiva") : e3.modo === "anger" ? t("gpsIra") : t("gpsCaza");
    filas.push(`<div class="gps-row"><span class="gps-dot" style="background:#f43f5e">3</span><span>${est} (${d}px)</span></div>`);
  }
  if (filas.length === 0) {
    const seg = typeof headstartTimer !== "undefined" && headstartTimer > 0 ? Math.ceil(headstartTimer) : null;
    filas.push(
      seg
        ? `<div class="gps-row"><span class="gps-next">?</span><span>${t("gpsProxima")} ${seg}s</span></div>`
        : `<div class="gps-row"><span class="gps-next">?</span><span>${t("gpsBuscando")}</span></div>`
    );
  }

  const htmlNuevo = filas.join("");
  if (list.innerHTML !== htmlNuevo) list.innerHTML = htmlNuevo;
}

function dibujarGPS(camX, camY) {
  for (const g of gpsItems) {
    ctx.save();
    ctx.translate(g.x - camX, g.y - camY);
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(74, 222, 128, 0.25)";
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-9, -9, 18, 18);
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-9, -9, 18, 18);
    ctx.fillStyle = "#4ade80";
    ctx.font = "bold 9px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GPS", 0, 0.5);
    ctx.restore();
  }
}