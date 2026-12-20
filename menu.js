const STORAGE_KEY = "explorador2d_leaderboard_v1";
const LANG_KEY = "explorador2d_lang_v1";
const PLAYER_ID_KEY = "explorador2d_player_id_v1";
const MIS_PUNTOS_KEY = "explorador2d_mis_puntos_v1";
const IDIOMAS = ["es", "en", "pt", "pl", "ru", "zh"];

// Pega aquí la URL de tu servidor / base de datos cuando la tengas.
// Mientras esté vacía (""), usará el almacenamiento local del navegador.
const API_URL = "";

let pausado = false, puntajeGuardado = false, origenLeaderboard = "pause";
let idiomaActual = localStorage.getItem(LANG_KEY) || "es";
if (!IDIOMAS.includes(idiomaActual)) idiomaActual = "es";

const TEXTOS = {
  es: {
    tituloPagina: "Explorador 2D",
    btnIdioma: "Idioma: Español",
    hudMover: "Mover",
    keyRaton: "Ratón",
    hudApuntar: "Apuntar",
    hudPausa: "Pausa",
    hudLinterna: "Linterna:",
    linternaApagada: "APAGADA",
    linternaEncendida: "ENCENDIDA",
    keyClic: "Clic",
    hudPistola: "Pistola:",
    hudBalas: "balas",
    hudRalentizado: "¡RALENTIZADO!",
    hudPuntuacion: "Puntuación:",
    hudRecord: "Récord:",
    gpsTitulo: "RADAR GPS",
    muerteTitulo: "HAS MUERTO",
    puntuacionFinal: "Puntuación final:",
    placeholderNombre: "Escribe tu nombre...",
    guardar: "Guardar en Leaderboard",
    guardadoMsg: "¡Puntuación guardada!",
    verLeaderboard: "Ver Leaderboard",
    volverJugar: "Volver a jugar",
    pausaTitulo: "PAUSA",
    continuar: "Continuar",
    leaderboard: "Leaderboard",
    salir: "Salir",
    leaderboardTitulo: "LEADERBOARD",
    volver: "Volver",
    sinPuntuaciones: "Aún no hay puntuaciones guardadas",
    anonimo: "Anónimo",
    gpsActiva: "Activa",
    gpsPasiva: "Pasiva",
    gpsIra: "Ira",
    gpsCaza: "Caza",
    gpsProxima: "Próxima en",
    gpsBuscando: "Buscando..."
  },
  en: {
    tituloPagina: "2D Explorer",
    btnIdioma: "Language: English",
    hudMover: "Move",
    keyRaton: "Mouse",
    hudApuntar: "Aim",
    hudPausa: "Pause",
    hudLinterna: "Flashlight:",
    linternaApagada: "OFF",
    linternaEncendida: "ON",
    keyClic: "Click",
    hudPistola: "Pistol:",
    hudBalas: "bullets",
    hudRalentizado: "SLOWED!",
    hudPuntuacion: "Score:",
    hudRecord: "Best:",
    gpsTitulo: "GPS RADAR",
    muerteTitulo: "YOU DIED",
    puntuacionFinal: "Final score:",
    placeholderNombre: "Enter your name...",
    guardar: "Save to Leaderboard",
    guardadoMsg: "Score saved!",
    verLeaderboard: "View Leaderboard",
    volverJugar: "Play again",
    pausaTitulo: "PAUSED",
    continuar: "Continue",
    leaderboard: "Leaderboard",
    salir: "Quit",
    leaderboardTitulo: "LEADERBOARD",
    volver: "Back",
    sinPuntuaciones: "No saved scores yet",
    anonimo: "Anonymous",
    gpsActiva: "Active",
    gpsPasiva: "Passive",
    gpsIra: "Rage",
    gpsCaza: "Hunt",
    gpsProxima: "Next in",
    gpsBuscando: "Searching..."
  },
  pt: {
    tituloPagina: "Explorador 2D",
    btnIdioma: "Idioma: Português",
    hudMover: "Mover",
    keyRaton: "Rato",
    hudApuntar: "Mirar",
    hudPausa: "Pausa",
    hudLinterna: "Lanterna:",
    linternaApagada: "DESLIGADA",
    linternaEncendida: "LIGADA",
    keyClic: "Clique",
    hudPistola: "Pistola:",
    hudBalas: "balas",
    hudRalentizado: "LENTO!",
    hudPuntuacion: "Pontuação:",
    hudRecord: "Recorde:",
    gpsTitulo: "RADAR GPS",
    muerteTitulo: "VOCÊ MORREU",
    puntuacionFinal: "Pontuação final:",
    placeholderNombre: "Digite seu nome...",
    guardar: "Salvar no Ranking",
    guardadoMsg: "Pontuação salva!",
    verLeaderboard: "Ver Ranking",
    volverJugar: "Jogar novamente",
    pausaTitulo: "PAUSA",
    continuar: "Continuar",
    leaderboard: "Ranking",
    salir: "Sair",
    leaderboardTitulo: "RANKING",
    volver: "Voltar",
    sinPuntuaciones: "Nenhuma pontuação salva ainda",
    anonimo: "Anônimo",
    gpsActiva: "Ativa",
    gpsPasiva: "Passiva",
    gpsIra: "Fúria",
    gpsCaza: "Caça",
    gpsProxima: "Próxima em",
    gpsBuscando: "Procurando..."
  },
  pl: {
    tituloPagina: "Odkrywca 2D",
    btnIdioma: "Język: Polski",
    hudMover: "Ruch",
    keyRaton: "Mysz",
    hudApuntar: "Celuj",
    hudPausa: "Pauza",
    hudLinterna: "Latarka:",
    linternaApagada: "WYŁ.",
    linternaEncendida: "WŁ.",
    keyClic: "Klik",
    hudPistola: "Pistolet:",
    hudBalas: "naboi",
    hudRalentizado: "SPOWOLNIENIE!",
    hudPuntuacion: "Wynik:",
    hudRecord: "Rekord:",
    gpsTitulo: "RADAR GPS",
    muerteTitulo: "NIE ŻYJESZ",
    puntuacionFinal: "Końcowy wynik:",
    placeholderNombre: "Wpisz swoje imię...",
    guardar: "Zapisz wynik",
    guardadoMsg: "Wynik zapisany!",
    verLeaderboard: "Tabela wyników",
    volverJugar: "Zagraj ponownie",
    pausaTitulo: "PAUZA",
    continuar: "Kontynuuj",
    leaderboard: "Tabela wyników",
    salir: "Wyjdź",
    leaderboardTitulo: "TABELA WYNIKÓW",
    volver: "Wróć",
    sinPuntuaciones: "Brak zapisanych wyników",
    anonimo: "Anonim",
    gpsActiva: "Aktywna",
    gpsPasiva: "Pasywna",
    gpsIra: "Furia",
    gpsCaza: "Polowanie",
    gpsProxima: "Następna za",
    gpsBuscando: "Szukanie..."
  },
  ru: {
    tituloPagina: "2D Исследователь",
    btnIdioma: "Язык: Русский",
    hudMover: "Движение",
    keyRaton: "Мышь",
    hudApuntar: "Прицел",
    hudPausa: "Пауза",
    hudLinterna: "Фонарик:",
    linternaApagada: "ВЫКЛ",
    linternaEncendida: "ВКЛ",
    keyClic: "Клик",
    hudPistola: "Пистолет:",
    hudBalas: "патр.",
    hudRalentizado: "ЗАМЕДЛЕНИЕ!",
    hudPuntuacion: "Счёт:",
    hudRecord: "Рекорд:",
    gpsTitulo: "GPS РАДАР",
    muerteTitulo: "ВЫ ПОГИБЛИ",
    puntuacionFinal: "Итоговый счёт:",
    placeholderNombre: "Введите ваше имя...",
    guardar: "Сохранить рекорд",
    guardadoMsg: "Счёт сохранён!",
    verLeaderboard: "Таблица лидеров",
    volverJugar: "Играть снова",
    pausaTitulo: "ПАУЗА",
    continuar: "Продолжить",
    leaderboard: "Таблица лидеров",
    salir: "Выйти",
    leaderboardTitulo: "ТАБЛИЦА ЛИДЕРОВ",
    volver: "Назад",
    sinPuntuaciones: "Пока нет сохранённых рекордов",
    anonimo: "Аноним",
    gpsActiva: "Активна",
    gpsPasiva: "Пассивна",
    gpsIra: "Ярость",
    gpsCaza: "Охота",
    gpsProxima: "След. через",
    gpsBuscando: "Поиск..."
  },
  zh: {
    tituloPagina: "2D 探索者",
    btnIdioma: "语言：中文",
    hudMover: "移动",
    keyRaton: "鼠标",
    hudApuntar: "瞄准",
    hudPausa: "暂停",
    hudLinterna: "手电筒：",
    linternaApagada: "关闭",
    linternaEncendida: "开启",
    keyClic: "点击",
    hudPistola: "手枪：",
    hudBalas: "发子弹",
    hudRalentizado: "减速中！",
    hudPuntuacion: "得分：",
    hudRecord: "最高分：",
    gpsTitulo: "GPS 雷达",
    muerteTitulo: "你已死亡",
    puntuacionFinal: "最终得分：",
    placeholderNombre: "输入你的名字...",
    guardar: "保存到排行榜",
    guardadoMsg: "得分已保存！",
    verLeaderboard: "查看排行榜",
    volverJugar: "再玩一次",
    pausaTitulo: "暂停",
    continuar: "继续",
    leaderboard: "排行榜",
    salir: "退出",
    leaderboardTitulo: "排行榜",
    volver: "返回",
    sinPuntuaciones: "暂无保存的得分",
    anonimo: "匿名",
    gpsActiva: "活跃",
    gpsPasiva: "游荡",
    gpsIra: "暴怒",
    gpsCaza: "狩猎",
    gpsProxima: "下一个：",
    gpsBuscando: "搜索中..."
  }
};

const VALORES_APAGADA = new Set(Object.values(TEXTOS).map(l => l.linternaApagada));
const VALORES_ENCENDIDA = new Set(Object.values(TEXTOS).map(l => l.linternaEncendida));

function t(clave) {
  return (TEXTOS[idiomaActual] && TEXTOS[idiomaActual][clave]) || TEXTOS.es[clave] || clave;
}

function aplicarIdiomaDOM() {
  document.documentElement.lang = idiomaActual;
  document.title = t("tituloPagina");

  const btnLang = document.getElementById("btn-lang");
  if (btnLang) btnLang.textContent = t("btnIdioma");

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const clave = el.getAttribute("data-i18n");
    if (el.tagName === "INPUT") {
      el.placeholder = t(clave);
    } else {
      el.textContent = t(clave);
    }
  });

  const stEl = document.getElementById("st");
  if (stEl) {
    const estaEncendida = VALORES_ENCENDIDA.has(stEl.textContent);
    stEl.textContent = estaEncendida ? t("linternaEncendida") : t("linternaApagada");
  }

  const lbModal = document.getElementById("lb-modal");
  if (lbModal && lbModal.style.display === "flex") {
    abrirLeaderboard(origenLeaderboard);
  }
}

function cambiarIdioma() {
  const idx = IDIOMAS.indexOf(idiomaActual);
  idiomaActual = IDIOMAS[(idx + 1) % IDIOMAS.length];
  localStorage.setItem(LANG_KEY, idiomaActual);
  aplicarIdiomaDOM();
}

(function iniciarTraductoresDinamicos() {
  const stEl = document.getElementById("st");
  if (stEl) {
    const obsSt = new MutationObserver(() => {
      if (idiomaActual === "es") return;
      if (stEl.textContent === "APAGADA" || VALORES_APAGADA.has(stEl.textContent)) {
        if (stEl.textContent !== t("linternaApagada")) stEl.textContent = t("linternaApagada");
      } else if (stEl.textContent === "ENCENDIDA" || VALORES_ENCENDIDA.has(stEl.textContent)) {
        if (stEl.textContent !== t("linternaEncendida")) stEl.textContent = t("linternaEncendida");
      }
    });
    obsSt.observe(stEl, { childList: true, characterData: true, subtree: true });
  }

  const gpsList = document.getElementById("gps-list");
  if (gpsList) {
    const obsGps = new MutationObserver(() => {
      if (idiomaActual === "es") return;
      gpsList.querySelectorAll("span:last-child").forEach(sp => {
        const txt = sp.textContent;
        const nuevo = txt
          .replace("Activa", t("gpsActiva"))
          .replace("Pasiva", t("gpsPasiva"))
          .replace("Ira", t("gpsIra"))
          .replace("Caza", t("gpsCaza"))
          .replace("Próxima en", t("gpsProxima"))
          .replace("Buscando...", t("gpsBuscando"));
        if (nuevo !== txt) sp.textContent = nuevo;
      });
    });
    obsGps.observe(gpsList, { childList: true });
  }
})();

function obtenerPlayerId() {
  let id = localStorage.getItem(PLAYER_ID_KEY);
  if (!id) {
    id = "p_" + Math.random().toString(36).slice(2, 10);
    localStorage.setItem(PLAYER_ID_KEY, id);
  }
  return id;
}

function guardarMiRecordLocal(pts) {
  try {
    const actual = Number(localStorage.getItem(MIS_PUNTOS_KEY)) || 0;
    if (pts > actual) {
      localStorage.setItem(MIS_PUNTOS_KEY, String(pts));
    }
  } catch {}
}

function obtenerMiRecordLocal() {
  try {
    return Number(localStorage.getItem(MIS_PUNTOS_KEY)) || 0;
  } catch {
    return 0;
  }
}

function obtenerLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const lista = raw ? JSON.parse(raw) : [];
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

async function obtenerPuntuacionesDeOtros() {
  const miId = obtenerPlayerId();
  let lista = [];

  if (API_URL) {
    try {
      const res = await fetch(API_URL);
      if (res.ok) {
        const datos = await res.json();
        if (Array.isArray(datos)) lista = datos;
      }
    } catch {}
  } else {
    lista = obtenerLeaderboard();
  }

  return lista
    .filter(item => item && item.playerId !== miId)
    .map(item => ({
      nombre: String(item.nombre || t("anonimo")).slice(0, 16),
      pts: Number(item.pts) || 0,
      fecha: Number(item.fecha) || 0
    }))
    .sort((a, b) => b.pts - a.pts || a.fecha - b.fecha)
    .slice(0, 10);
}

async function actualizarRecordHUD() {
  const bestEl = document.getElementById("best");
  let ptsActuales = 0;
  try {
    if (typeof jug !== "undefined" && jug) ptsActuales = jug.pts || 0;
  } catch {}
  const recordLocal = obtenerMiRecordLocal();
  if (bestEl) bestEl.textContent = Math.max(recordLocal, ptsActuales);
}

async function guardarPuntuacion() {
  if (puntajeGuardado) return;
  const input = document.getElementById("player-name");
  const nombre = (input && input.value.trim()) ? input.value.trim().slice(0, 16) : t("anonimo");
  const pts = (typeof jug !== "undefined" && jug) ? (jug.pts || 0) : 0;
  const playerId = obtenerPlayerId();

  guardarMiRecordLocal(pts);

  if (API_URL) {
    try {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId, nombre, pts, fecha: Date.now() })
      });
    } catch {}
  } else {
    const lista = obtenerLeaderboard();
    lista.push({ playerId, nombre, pts, fecha: Date.now() });
    lista.sort((a, b) => b.pts - a.pts || a.fecha - b.fecha);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista.slice(0, 20)));
  }

  puntajeGuardado = true;
  const saveBox = document.getElementById("save-box");
  const savedMsg = document.getElementById("saved-msg");
  if (saveBox) saveBox.style.display = "none";
  if (savedMsg) savedMsg.style.display = "block";
  await actualizarRecordHUD();
}

async function abrirLeaderboard(origen) {
  origenLeaderboard = origen || "pause";
  const lbModal = document.getElementById("lb-modal");
  const listEl = document.getElementById("lb-list");
  if (!lbModal || !listEl) return;

  lbModal.style.display = "flex";
  listEl.innerHTML = "";
  const liCargando = document.createElement("li");
  const spCargando = document.createElement("span");
  spCargando.textContent = t("gpsBuscando");
  liCargando.appendChild(spCargando);
  listEl.appendChild(liCargando);

  const otros = await obtenerPuntuacionesDeOtros();
  listEl.innerHTML = "";

  if (otros.length === 0) {
    const li = document.createElement("li");
    li.textContent = t("sinPuntuaciones");
    listEl.appendChild(li);
    return;
  }

  otros.forEach((item, idx) => {
    const li = document.createElement("li");
    if (idx === 0) li.classList.add("top1");
    const spanNombre = document.createElement("span");
    spanNombre.textContent = `#${idx + 1} ${item.nombre}`;
    const spanPts = document.createElement("span");
    spanPts.textContent = item.pts;
    li.appendChild(spanNombre);
    li.appendChild(spanPts);
    listEl.appendChild(li);
  });
}

function cerrarLeaderboard() {
  const lbModal = document.getElementById("lb-modal");
  if (lbModal) lbModal.style.display = "none";
}

function togglePausa(forzarEstado) {
  if (typeof jug !== "undefined" && jug.dead) return;
  const pauseEl = document.getElementById("pause-menu");
  const lbModal = document.getElementById("lb-modal");
  if (!pauseEl) return;

  if (lbModal && lbModal.style.display === "flex" && forzarEstado === undefined) {
    lbModal.style.display = "none";
    return;
  }

  pausado = typeof forzarEstado === "boolean" ? forzarEstado : !pausado;
  pauseEl.style.display = pausado ? "flex" : "none";
  if (pausado && typeof duracionOscuro !== "undefined") duracionOscuro = 0;
}

function mostrarMuerte() {
  if (typeof jug !== "undefined") jug.dead = true;
  pausado = false;
  puntajeGuardado = false;
  if (typeof duracionOscuro !== "undefined") duracionOscuro = 0;

  const fpts = document.getElementById("fpts");
  const saveBox = document.getElementById("save-box");
  const savedMsg = document.getElementById("saved-msg");
  const input = document.getElementById("player-name");
  const goEl = document.getElementById("go");

  if (fpts && typeof jug !== "undefined") fpts.textContent = jug.pts || 0;
  if (saveBox) saveBox.style.display = "flex";
  if (savedMsg) savedMsg.style.display = "none";
  if (input) input.value = "";
  if (goEl) goEl.style.display = "flex";
  actualizarRecordHUD();
}

function salirPartida() {
  togglePausa(false);
  if (typeof reset === "function") reset();
}

addEventListener("keydown", e => {
  if (e.key === "Escape" && !e.repeat) {
    if (typeof jug !== "undefined" && jug.dead) return;
    togglePausa();
  }
});

aplicarIdiomaDOM();
actualizarRecordHUD();
