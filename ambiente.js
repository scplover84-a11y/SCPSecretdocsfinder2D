const RUTA_AUDIO_AMBIENTE = "ambiente.mp3";
const AMB_VOL_STORAGE_KEY = "explorador2d_amb_vol_v1";

let ambVolumenActual = 0.5;
let ambActivo = false;
let ambTiempo = 0;
let ambNotaTimer = 2.4;
let ambParedTimer = 4.8;
let ambPulsoAlerta = 0;

let ambCtx = null;
let ambMaster = null;
let ambPadOsc1 = null;
let ambPadOsc2 = null;
let ambPadFiltro = null;
let ambPadGain = null;

function leerVolumenAmbientePredeterminado() {
  try {
    const raw = localStorage.getItem(AMB_VOL_STORAGE_KEY);
    if (raw === null) return 0.5;
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 0 && n <= 1) return n;
  } catch {}
  return 0.5;
}

ambVolumenActual = leerVolumenAmbientePredeterminado();

function setVolumenAmbiente(nuevoVol) {
  const clamped = Math.min(1, Math.max(0, Number(Number(nuevoVol).toFixed(2))));
  ambVolumenActual = clamped;
  if (typeof volumenAmbiente !== "undefined") {
    volumenAmbiente = clamped;
  }
  try {
    localStorage.setItem(AMB_VOL_STORAGE_KEY, String(clamped));
  } catch {}
  aplicarGananciaAmbienteEnVivo();
  return clamped;
}

function getVolumenAmbiente() {
  if (typeof volumenAmbiente === "number" && Number.isFinite(volumenAmbiente)) {
    return Math.min(1, Math.max(0, volumenAmbiente));
  }
  return ambVolumenActual;
}

function obtenerContextoAmbiente() {
  if (typeof actx !== "undefined" && actx) return actx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ambCtx) {
    ambCtx = new AudioCtx();
  }
  return ambCtx;
}

function aplicarGananciaAmbienteEnVivo() {
  const vol = getVolumenAmbiente();
  const ctxAudio = obtenerContextoAmbiente();
  if (ctxAudio && ambMaster) {
    try {
      const ahora = ctxAudio.currentTime;
      const objetivo = vol <= 0.001 ? 0 : vol * 0.45;
      ambMaster.gain.cancelScheduledValues(ahora);
      ambMaster.gain.setValueAtTime(objetivo, ahora);
    } catch {}
  }
}

function desbloquearYArrancarAmbiente() {
  const ctxAudio = obtenerContextoAmbiente();
  if (!ctxAudio) return;

  if (ctxAudio.state === "suspended") {
    ctxAudio.resume().then(() => {
      iniciarSintesisAmbiente();
      aplicarGananciaAmbienteEnVivo();
    }).catch(() => {});
  } else if (ctxAudio.state === "running") {
    iniciarSintesisAmbiente();
    aplicarGananciaAmbienteEnVivo();
  }
}

function iniciarSintesisAmbiente() {
  const ctxAudio = obtenerContextoAmbiente();
  if (!ctxAudio || ctxAudio.state !== "running") return;
  if (ambActivo && ambMaster) return;

  try {
    ambMaster = ctxAudio.createGain();
    const vol = getVolumenAmbiente();
    ambMaster.gain.value = vol <= 0.001 ? 0 : vol * 0.45;
    ambMaster.connect(ctxAudio.destination);

    // Colchón frío y melancólico (D2 + A2)
    ambPadOsc1 = ctxAudio.createOscillator();
    ambPadOsc1.type = "triangle";
    ambPadOsc1.frequency.value = 73.42;

    ambPadOsc2 = ctxAudio.createOscillator();
    ambPadOsc2.type = "sine";
    ambPadOsc2.frequency.value = 110.0;

    ambPadFiltro = ctxAudio.createBiquadFilter();
    ambPadFiltro.type = "lowpass";
    ambPadFiltro.frequency.value = 175;
    ambPadFiltro.Q.value = 1.5;

    ambPadGain = ctxAudio.createGain();
    ambPadGain.gain.value = 0.14;

    ambPadOsc1.connect(ambPadFiltro);
    ambPadOsc2.connect(ambPadFiltro);
    ambPadFiltro.connect(ambPadGain);
    ambPadGain.connect(ambMaster);

    ambPadOsc1.start();
    ambPadOsc2.start();
    ambActivo = true;
  } catch {
    ambActivo = false;
  }
}

function resetAmbiente() {
  ambTiempo = 0;
  ambNotaTimer = 1.8 + Math.random() * 2.5;
  ambParedTimer = 3.5 + Math.random() * 4.5;
  ambPulsoAlerta = 0;
  desbloquearYArrancarAmbiente();
}

function obtenerDistanciaEntidadMasCercana() {
  if (typeof jug === "undefined" || !jug) return Infinity;
  let minDist = Infinity;

  const revisarLista = (arr) => {
    if (!Array.isArray(arr)) return;
    for (const e of arr) {
      if (!e || typeof e.x !== "number" || typeof e.y !== "number") continue;
      const d = Math.hypot(e.x - jug.x, e.y - jug.y);
      if (d < minDist) minDist = d;
    }
  };

  if (typeof ene !== "undefined") revisarLista(ene);
  if (typeof acechadores !== "undefined") revisarLista(acechadores);
  if (typeof llorones !== "undefined") revisarLista(llorones);
  if (typeof entidades4 !== "undefined") revisarLista(entidades4);

  return minDist;
}

function hayEntidadAgresivaCerca() {
  if (typeof llorones !== "undefined" && Array.isArray(llorones)) {
    if (llorones.some(e => e.modo === "anger" || e.modo === "hunt" || e.modo === "chase")) return true;
  }
  if (typeof entidades4 !== "undefined" && Array.isArray(entidades4)) {
    if (entidades4.some(e => e.modo === "chase")) return true;
  }
  return false;
}

function sonarNotaMelancolica(tension) {
  const ctxAudio = obtenerContextoAmbiente();
  const vol = getVolumenAmbiente();
  if (!ctxAudio || ctxAudio.state !== "running" || !ambMaster || vol <= 0.001) return;

  const ahora = ctxAudio.currentTime;
  const notasHz = [146.83, 174.61, 196.0, 220.0, 233.08, 261.63];
  const freq = notasHz[Math.floor(Math.random() * notasHz.length)];
  const dur = 2.4 + Math.random() * 1.6;

  const osc = ctxAudio.createOscillator();
  osc.type = Math.random() < 0.65 ? "sine" : "triangle";
  osc.frequency.setValueAtTime(freq, ahora);
  osc.frequency.linearRampToValueAtTime(freq * (0.992 + Math.random() * 0.014), ahora + dur);

  const filtro = ctxAudio.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(420 + tension * 220, ahora);
  filtro.frequency.exponentialRampToValueAtTime(140, ahora + dur);
  filtro.Q.value = 1.2;

  const gain = ctxAudio.createGain();
  const pico = Math.min(0.28, (0.09 + tension * 0.1) * vol);
  gain.gain.setValueAtTime(0.0005, ahora);
  gain.gain.linearRampToValueAtTime(pico, ahora + dur * 0.22);
  gain.gain.exponentialRampToValueAtTime(0.0005, ahora + dur);

  osc.connect(filtro);
  filtro.connect(gain);
  gain.connect(ambMaster);

  osc.start(ahora);
  osc.stop(ahora + dur + 0.05);
}

function sonarAlgoEnLasParedes(tension) {
  const ctxAudio = obtenerContextoAmbiente();
  const vol = getVolumenAmbiente();
  if (!ctxAudio || ctxAudio.state !== "running" || !ambMaster || vol <= 0.001) return;

  const ahora = ctxAudio.currentTime;
  const dur = 0.5 + Math.random() * 0.55;
  const tam = Math.floor(ctxAudio.sampleRate * dur);
  const buf = ctxAudio.createBuffer(1, tam, ctxAudio.sampleRate);
  const data = buf.getChannelData(0);

  let prev = 0;
  for (let i = 0; i < tam; i++) {
    const tNorm = i / tam;
    const grano = Math.sin(i * 0.09) > 0.15 ? 1 : 0.25;
    const r = Math.random() * 2 - 1;
    prev = prev * 0.75 + r * 0.25;
    const env = Math.sin(tNorm * Math.PI);
    data[i] = prev * grano * env;
  }

  const src = ctxAudio.createBufferSource();
  src.buffer = buf;

  const filtro = ctxAudio.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.setValueAtTime(200 + Math.random() * 140, ahora);
  filtro.frequency.linearRampToValueAtTime(115 + Math.random() * 80, ahora + dur);
  filtro.Q.value = 3.5;

  const gain = ctxAudio.createGain();
  const pico = Math.min(0.32, (0.08 + tension * 0.14) * vol);
  gain.gain.setValueAtTime(0.0008, ahora);
  gain.gain.linearRampToValueAtTime(pico, ahora + dur * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0008, ahora + dur);

  src.connect(filtro);
  filtro.connect(gain);
  gain.connect(ambMaster);

  src.start(ahora);
  src.stop(ahora + dur + 0.04);
}

function actualizarAmbiente(dt) {
  const estaPausado = typeof pausado !== "undefined" && pausado;
  const muerto = typeof jug !== "undefined" && jug && jug.dead;
  const delta = typeof dt === "number" ? dt : 0.016;
  const vol = getVolumenAmbiente();
  const ctxAudio = obtenerContextoAmbiente();

  if (ctxAudio && ctxAudio.state === "running" && !ambActivo && !estaPausado && !muerto) {
    iniciarSintesisAmbiente();
  }

  if (estaPausado || muerto) return;

  ambTiempo += delta;

  const distCercana = obtenerDistanciaEntidadMasCercana();
  const proximidad = isFinite(distCercana) ? Math.max(0, Math.min(1, 1 - distCercana / 900)) : 0;
  const agresiva = hayEntidadAgresivaCerca();
  const tension = Math.min(1, proximidad * 0.8 + (agresiva ? 0.25 : 0));

  ambPulsoAlerta = Math.max(0, ambPulsoAlerta - delta * 0.8);

  if (ctxAudio && ctxAudio.state === "running" && ambMaster && ambPadFiltro && ambPadGain) {
    const ahora = ctxAudio.currentTime;
    if (vol <= 0.001) {
      ambMaster.gain.cancelScheduledValues(ahora);
      ambMaster.gain.setValueAtTime(0, ahora);
    } else {
      const nivelTension = 0.75 + tension * 0.55;
      ambMaster.gain.setTargetAtTime(vol * 0.45 * nivelTension, ahora, 0.25);
    }
    ambPadFiltro.frequency.setTargetAtTime(160 + tension * 120 + Math.sin(ambTiempo * 0.35) * 24, ahora, 0.35);
    ambPadGain.gain.setTargetAtTime(0.12 + tension * 0.06, ahora, 0.35);
  }

  ambNotaTimer -= delta;
  if (ambNotaTimer <= 0) {
    ambNotaTimer = Math.max(4.5, (10.0 - tension * 4.0) + Math.random() * 6.5);
    sonarNotaMelancolica(tension);
    ambPulsoAlerta = Math.min(0.45, ambPulsoAlerta + 0.12);
  }

  ambParedTimer -= delta;
  if (ambParedTimer <= 0) {
    ambParedTimer = Math.max(4.0, (11.0 - tension * 5.5) + Math.random() * 6.5);
    sonarAlgoEnLasParedes(tension);
    ambPulsoAlerta = Math.min(0.65, ambPulsoAlerta + 0.22 + tension * 0.2);
  }
}

function dibujarAmbiente() {
  if (typeof ctx === "undefined" || !ctx || typeof canvas === "undefined" || !canvas) return;
  if (typeof jug !== "undefined" && jug && jug.dead) return;

  const w = canvas.width;
  const h = canvas.height;
  const distCercana = obtenerDistanciaEntidadMasCercana();
  const proximidad = isFinite(distCercana) ? Math.max(0, Math.min(1, 1 - distCercana / 900)) : 0;
  const agresiva = hayEntidadAgresivaCerca();
  const tension = Math.min(1, proximidad * 0.8 + (agresiva ? 0.25 : 0));

  ctx.save();

  const radioExt = Math.max(w, h) * 0.8;
  const radioInt = Math.min(w, h) * 0.22;
  const grad = ctx.createRadialGradient(w / 2, h / 2, Math.max(50, radioInt), w / 2, h / 2, radioExt);
  grad.addColorStop(0, "rgba(15, 23, 42, 0)");
  grad.addColorStop(0.68, `rgba(15, 23, 42, ${(0.18 + tension * 0.12).toFixed(3)})`);
  grad.addColorStop(1, `rgba(3, 7, 18, ${(0.58 + tension * 0.16).toFixed(3)})`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (tension > 0.2 || agresiva) {
    const alfa = Math.min(0.12, tension * 0.09 + ambPulsoAlerta * 0.04);
    ctx.fillStyle = agresiva
      ? `rgba(69, 10, 10, ${alfa.toFixed(3)})`
      : `rgba(30, 41, 59, ${alfa.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  const motas = 14;
  for (let i = 0; i < motas; i++) {
    const mx = (((i * 211.3 + ambTiempo * (4 + (i % 3) * 1.5)) % w) + w) % w;
    const my = (((i * 331.9 + Math.sin(ambTiempo * 0.35 + i) * 18) % h) + h) % h;
    const alfa = 0.025 + 0.02 * Math.sin(ambTiempo * 1.1 + i);
    ctx.fillStyle = `rgba(203, 213, 225, ${alfa.toFixed(3)})`;
    ctx.fillRect(mx, my, 1.5, 1.5);
  }

  ctx.restore();
}

window.addEventListener("pointerdown", desbloquearYArrancarAmbiente, { passive: true });
window.addEventListener("keydown", desbloquearYArrancarAmbiente, { passive: true });