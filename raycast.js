function interseccionSegmentos(ax, ay, bx, by, cx, cy, dx, dy) {
  const den = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
  if (Math.abs(den) < 1e-8) return null;
  const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / den;
  const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / den;
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return { x: ax + t * (bx - ax), y: ay + t * (by - ay), t };
  }
  return null;
}

function obtenerSegmentosPared(origenX, origenY, alcance) {
  const segs = [];
  const cMin = Math.floor((origenX - alcance) / S);
  const cMax = Math.floor((origenX + alcance) / S);
  const fMin = Math.floor((origenY - alcance) / S);
  const fMax = Math.floor((origenY + alcance) / S);

  for (let c = cMin; c <= cMax; c++) {
    for (let f = fMin; f <= fMax; f++) {
      for (const p of getSec(c, f).w) {
        const x1 = p.x, y1 = p.y, x2 = p.x + p.w, y2 = p.y + p.h;
        segs.push(
          { x1, y1, x2, y2: y1 },
          { x1: x2, y1, x2, y2 },
          { x1: x2, y2, x2: x1, y2 },
          { x1, y2, x2: x1, y2: y1 }
        );
      }
    }
  }
  return segs;
}

function tieneLineaDeVision(x1, y1, x2, y2) {
  const segs = obtenerSegmentosPared(x1, y1, 500);
  for (const s of segs) {
    const hit = interseccionSegmentos(x1, y1, x2, y2, s.x1, s.y1, s.x2, s.y2);
    if (hit && hit.t < 0.99) return false;
  }
  return true;
}

function calcularPoligonoLinterna(origenX, origenY, angulo, apertura, alcance) {
  const segs = obtenerSegmentosPared(origenX, origenY, alcance + 60);
  const puntos = [];
  const rayos = 90;
  const inicio = angulo - apertura / 2;
  const pasoAng = apertura / rayos;

  for (let i = 0; i <= rayos; i++) {
    const a = inicio + i * pasoAng;
    const finX = origenX + Math.cos(a) * alcance;
    const finY = origenY + Math.sin(a) * alcance;
    let mejor = { x: finX, y: finY, t: 1 };

    for (const s of segs) {
      const hit = interseccionSegmentos(origenX, origenY, finX, finY, s.x1, s.y1, s.x2, s.y2);
      if (hit && hit.t < mejor.t) mejor = hit;
    }
    puntos.push({ x: mejor.x, y: mejor.y });
  }
  return puntos;
}
