/* SnoozyVisuals — full site app */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));
const nf = new Intl.NumberFormat("ru-RU");
const fmt = (n) => nf.format(Number(n) || 0);
const initials = (name) => String(name || "?").replace(/[^a-zA-Zа-яА-Я0-9_]/g, "").slice(0, 2).toUpperCase() || "?";
const stars = (n) => "★".repeat(Math.max(0, Math.min(5, Number(n) || 0))) + "☆".repeat(5 - Math.max(0, Math.min(5, Number(n) || 0)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function timeAgo(ts) {
  const diff = Math.max(0, Date.now() - Number(ts || 0));
  const min = Math.floor(diff / 60000);
  if (min < 1) return "только что";
  if (min < 60) return `${min} мин назад`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} ч назад`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} дн назад`;
  return new Date(Number(ts)).toLocaleDateString("ru-RU", { day: "2-digit", month: "short", year: "numeric" });
}

function dateShort(ts) {
  return new Date(Number(ts)).toLocaleDateString("ru-RU", { day: "2-digit", month: "short", year: "numeric" });
}

const ICONS = {
  download: '<path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  arrow: '<path d="M5 12h14m0 0-5-5m5 5-5 5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 20V9"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>',
  zap: '<path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z"/>',
  snow: '<path d="M12 2v20M4.2 6.5l15.6 11M19.8 6.5l-15.6 11M8 4l4 3 4-3M8 20l4-3 4 3M3.5 10l4.5 2-1 4M20.5 10 16 12l1 4"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h4a5 5 0 0 0 0-10h-4Z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="9.5" cy="6.5" r="1"/><circle cx="14" cy="6.5" r="1"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  heart: '<path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 9a7 7 0 0 1 11.4-2L20 10M4 14l2.5 3a7 7 0 0 0 11.4-2"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  logout: '<path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M15 8l4 4-4 4M19 12H9"/>',
  play: '<path d="m8 5 11 7-11 7V5Z"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  package: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H4V4ZM20 4h-6a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H20V4Z"/>',
  message: '<path d="M21 12a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4Z"/>',
  star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.9L12 3Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 14 4-4"/><circle cx="12" cy="18" r="1"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h10M18 18h2"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  external: '<path d="M14 3h7v7M21 3l-9 9M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>'
};

function icon(name, cls = "") {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.spark}</svg>`;
}

/* ---------- state / api ---------- */
const state = {
  user: null,
  site: {
    version: "2.0.0", downloads: 0, users: 0, comments: 0, visits: 0,
    visitsToday: 0, downloadsToday: 0, avgRating: 0, size: 33069336,
    sha256: "", online: 0
  },
  online: true,
  route: "/"
};

async function api(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  let res;
  try {
    res = await fetch(path, {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      signal: controller.signal,
      ...options
    });
  } catch (err) {
    clearTimeout(timer);
    if (err.name === "AbortError") throw new Error("Сервер не отвечает. Запусти start.bat.");
    throw new Error("Сервер не запущен. Открой start.bat в папке SnoozyVisuals.");
  }
  clearTimeout(timer);
  let data = {};
  try { data = await res.json(); } catch { data = {}; }
  if (!res.ok) throw new Error(data.error || "Ошибка сервера");
  return data;
}

async function refreshSite() {
  try {
    const data = await api("/api/site");
    state.site = data.site || state.site;
    state.user = data.user || state.user;
    updateHeader();
    renderStats();
  } catch {
    state.online = false;
    updateHeader();
  }
}

/* ---------- toasts / modals ---------- */
function toast(message, type = "info") {
  const box = $("#toasts");
  if (!box) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `<i></i><span>${esc(message)}</span>`;
  box.appendChild(el);
  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => el.remove(), 300);
  }, 3200);
  while (box.children.length > 4) box.firstElementChild.remove();
}

let escHandler = null;
function closeModal() {
  const root = $("#modalRoot");
  if (root) root.innerHTML = "";
  document.body.classList.remove("no-scroll");
  if (escHandler) { document.removeEventListener("keydown", escHandler); escHandler = null; }
}

function openModal(html, wide = false) {
  closeModal();
  const root = $("#modalRoot");
  root.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-backdrop" data-close></div><div class="modal-card ${wide ? "modal-wide" : ""}">${html}</div></div>`;
  document.body.classList.add("no-scroll");
  root.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
  escHandler = (e) => { if (e.key === "Escape") closeModal(); };
  document.addEventListener("keydown", escHandler);
  return root;
}

function confirmAction(title, text, label = "Удалить") {
  return new Promise((resolve) => {
    const root = openModal(`
      <div class="modal-head"><b>${esc(title)}</b><button class="icon-btn" data-close type="button">${icon("close")}</button></div>
      <div class="modal-body">
        <p class="muted" style="font-size:12px;line-height:1.7">${esc(text)}</p>
        <div style="display:flex;gap:8px;margin-top:18px">
          <button class="btn btn-ghost btn-block" data-cancel type="button">Отмена</button>
          <button class="btn btn-danger btn-block" data-ok type="button">${esc(label)}</button>
        </div>
      </div>`);
    const done = (value) => { closeModal(); resolve(value); };
    root.querySelector("[data-cancel]").addEventListener("click", () => done(false));
    root.querySelector("[data-ok]").addEventListener("click", () => done(true));
  });
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Скопировано", "ok");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); toast("Скопировано", "ok"); }
    catch { toast("Не удалось скопировать", "err"); }
    ta.remove();
  }
}

/* ---------- data ---------- */
const THEMES = [
  { id: "midnight", name: "Frost", sub: "акцент сайта", c1: "#8b7cf6", c2: "#ffd27a", accent: "#9ad7ff", accent2: "#4da9ff", rgb: "77,169,255" },
  { id: "candy", name: "Rose", sub: "акцент сайта", c1: "#e8505b", c2: "#5be3b3", accent: "#ffb3ba", accent2: "#e8505b", rgb: "232,80,91" },
  { id: "aurora", name: "Ocean", sub: "акцент сайта", c1: "#5be3b3", c2: "#8b7cf6", accent: "#9fffe0", accent2: "#5be3b3", rgb: "91,227,179" },
  { id: "cozy", name: "Sunset", sub: "акцент сайта", c1: "#ffb066", c2: "#ffd27a", accent: "#ffd2a1", accent2: "#ffb066", rgb: "255,176,102" }
];

const MODULES = [
  { id: "watermark", name: "Watermark", cat: "HUD", icon: "spark", on: true, desc: "Ник, FPS, пинг и логотип в углу экрана." },
  { id: "targethud", name: "TargetHUD", cat: "HUD", icon: "layers", on: true, desc: "Карточка цели: здоровье, броня и дистанция." },
  { id: "potionhud", name: "PotionHUD", cat: "HUD", icon: "layers", on: true, desc: "Активные зелья и эффекты с таймерами." },
  { id: "coordinateshud", name: "Coordinates", cat: "HUD", icon: "layers", on: false, desc: "Координаты и направление взгляда." },
  { id: "cooldownshud", name: "Cooldowns", cat: "HUD", icon: "layers", on: true, desc: "Кулдауны предметов и способностей." },
  { id: "keybindshud", name: "KeyBinds", cat: "HUD", icon: "keyboard", on: true, desc: "WASD, пробел и другие клавиши." },
  { id: "helperitemshud", name: "Helper Items", cat: "HUD", icon: "layers", on: false, desc: "Полезные предметы и их количество." },
  { id: "armorhud", name: "ArmorHUD", cat: "HUD", icon: "layers", on: false, desc: "Прочность брони и экипировки." },
  { id: "inventoryhud", name: "Inventory", cat: "HUD", icon: "layers", on: false, desc: "Содержимое инвентаря на экране." },
  { id: "scoreboardhud", name: "Scoreboard", cat: "HUD", icon: "layers", on: false, desc: "Кастомный скорборд сервера." },
  { id: "lowarmornotificationshud", name: "LowArmor", cat: "HUD", icon: "layers", on: false, desc: "Предупреждение о низкой прочности брони." },
  { id: "dynamicisland", name: "Dynamic Island", cat: "HUD", icon: "layers", on: false, desc: "Компактная строка состояния." },
  { id: "livegui", name: "LiveGUI", cat: "HUD", icon: "layers", on: false, desc: "Мини-превью ClickGUI поверх игры." },
  { id: "autoswap", name: "AutoSwap", cat: "Бой", icon: "spark", on: false, desc: "Автоматически меняет талисман в руке при угрозе." },
  { id: "shifttap", name: "ShiftTap", cat: "Бой", icon: "spark", on: false, desc: "Короткий шифт-тап для сброса спринта в бою." },
  { id: "friendhelper", name: "FriendHelper", cat: "Бой", icon: "spark", on: false, desc: "Помощник по друзьям: выделение и защита." },
  { id: "hitrange", name: "HitRange", cat: "Отрисовка", icon: "palette", on: false, desc: "Показывает дистанцию удара и хитбокс." },
  { id: "targetesp", name: "TargetESP", cat: "Отрисовка", icon: "palette", on: false, desc: "Подсветка цели сквозь стены." },
  { id: "sprint", name: "Sprint", cat: "Движение", icon: "play", on: true, desc: "Автоматический спринт без зажатия клавиши." },
  { id: "clickguiwalk", name: "ClickGUI Walk", cat: "Движение", icon: "play", on: false, desc: "Движение с открытым ClickGUI." },
  { id: "movementhelper", name: "MovementHelper", cat: "Движение", icon: "play", on: false, desc: "Настройки передвижения и прыжков." },
  { id: "elytraswap", name: "ElytraSwap", cat: "Игрок", icon: "settings", on: false, desc: "Быстрое переключение элитр и нагрудника." },
  { id: "norender", name: "NoRender", cat: "Отрисовка", icon: "palette", on: false, desc: "Отключает лишние эффекты и частицы." },
  { id: "chinahat", name: "ChinaHat", cat: "Отрисовка", icon: "palette", on: false, desc: "Шляпа над головой персонажа." },
  { id: "fullbright", name: "Fullbright", cat: "Отрисовка", icon: "palette", on: true, desc: "Полная яркость без факелов." },
  { id: "zoom", name: "Zoom", cat: "Отрисовка", icon: "palette", on: false, desc: "Плавный зум по клавише." },
  { id: "viewmodel", name: "ViewModel", cat: "Отрисовка", icon: "palette", on: false, desc: "Настройка положения рук и предметов." },
  { id: "motionblur", name: "Motion Blur", cat: "Отрисовка", icon: "palette", on: false, desc: "Мягкое размытие движения." },
  { id: "skychanger", name: "SkyChanger", cat: "Отрисовка", icon: "palette", on: false, desc: "Кастомное небо и туман." },
  { id: "superresolution", name: "Super Resolution", cat: "Отрисовка", icon: "palette", on: false, desc: "FSR/DLSS-подобное масштабирование для FPS." },
  { id: "autoaccept", name: "AutoAccept", cat: "Игрок", icon: "settings", on: false, desc: "Автопринятие запросов." },
  { id: "chathelper", name: "ChatHelper", cat: "Игрок", icon: "settings", on: false, desc: "Удобные команды и подсказки в чате." },
  { id: "deathcoords", name: "DeathCoords", cat: "Игрок", icon: "settings", on: false, desc: "Координаты смерти в чат." },
  { id: "itemhelper", name: "ItemHelper", cat: "Игрок", icon: "settings", on: false, desc: "Подсказки по предметам и аукциону." },
  { id: "potiontracker", name: "PotionTracker", cat: "Игрок", icon: "settings", on: false, desc: "Таймеры зелий и эффектов." },
  { id: "totemcounter", name: "TotemCounter", cat: "Игрок", icon: "settings", on: false, desc: "Счётчик талисманов." },
  { id: "waypoints", name: "Waypoints", cat: "Игрок", icon: "settings", on: false, desc: "Точки на карте и маршруты." },
  { id: "fastexp", name: "FastExp", cat: "Игрок", icon: "settings", on: false, desc: "Быстрый обмен опыта." },
  { id: "ui", name: "UI", cat: "Другое", icon: "package", on: false, desc: "Настройки ClickGUI, темы и HUD." },
  { id: "elements", name: "Elements", cat: "Другое", icon: "package", on: false, desc: "Включение и настройка 13 HUD-элементов." },
  { id: "allskins", name: "AllSkins", cat: "Другое", icon: "package", on: false, desc: "Показ скинов всех игроков." },
  { id: "auctionhelper", name: "AuctionHelper", cat: "Другое", icon: "package", on: false, desc: "Помощник на аукционе." },
  { id: "discordrpc", name: "DiscordRPC", cat: "Другое", icon: "package", on: false, desc: "Статус клиента в Discord." }
];

const CATS = ["Бой", "Движение", "Отрисовка", "Игрок", "Другое", "HUD"];

const FEATURES = [
  { icon: "layout", title: "Frost ClickGUI", text: "Ледяная панель с поиском, категориями и тумблерами. Матовый фон и морозные акценты вместо тяжёлого blur.", tag: "right shift" },
  { icon: "layers", title: "83 модуля", text: "Бой, движение, отрисовка, игрок и другое. В демо на сайте — 30 популярных модулей и все 13 HUD-элементов.", tag: "5 категорий" },
  { icon: "monitor", title: "13 HUD-элементов", text: "Watermark, TargetHUD, PotionHUD, KeyBinds, Cooldowns, Scoreboard, LiveGUI и другие. Позиции сохраняются.", tag: "elements" },
  { icon: "zap", title: "Слабые ПК", text: "HUD-кэши, статичный фон и Windows-only сборка на 31,5 МБ. Без лишних шейдеров и анимаций.", tag: "optimization" },
  { icon: "settings", title: "Конфиги .crystall", text: "Настройки и профили лежат в .minecraft/crystallvisual/configs. Формат и внутренний id не менялись.", tag: "configs" },
  { icon: "spark", title: "Атмосфера", text: "Музыка в главном меню, кастомный скорборд и зимние акценты. Based on Crystall Visual by method.", tag: "cozy" }
];

const CHANGELOG = [
  {
    version: "2.0.0", date: "7 декабря 2026", tag: "release",
    items: [
      "<b>Frost-редизайн.</b> Новый ClickGUI, зимние акценты и кастомный скорборд.",
      "Восстановлены все <b>13 HUD-элементов</b>: TargetHUD, PotionHUD, Coordinates, Cooldowns, KeyBinds, Helper Items, ArmorHUD, Inventory, Scoreboard, LowArmor, Watermark, Dynamic Island и LiveGUI.",
      "В клиенте <b>83 модуля</b> в пяти категориях: бой, движение, отрисовка, игрок и другое.",
      "Исправлена синхронизация Elements: Scoreboard и LiveGUI теперь включаются из списка, Watermark получил русское название.",
      "Убраны blur, liquid glass и тяжёлые анимации; добавлены HUD-кэши. Сборка только под Windows — <b>31,5 МБ</b> вместо 48,9 МБ.",
      "Конфиги остались в формате <b>.crystall</b>, внутренний id — <b>crystallvisual-fabric</b>.",
      "Музыка в главном меню и атмосферные детали на месте. Based on Crystall Visual by method."
    ]
  },
  {
    version: "1.1.0", date: "5 декабря 2026", tag: "release",
    items: [
      "Предыдущая публичная сборка на Fabric 1.21.4.",
      "HUD-элементы, ClickGUI и конфиги .crystall.",
      "Подготовка к frost-редизайну интерфейса."
    ]
  },
  {
    version: "1.0.0", date: "2 декабря 2026", tag: "release",
    items: [
      "<b>Первый публичный релиз.</b> ClickGUI, HUD и базовые настройки.",
      "Fabric 1.21.4, Java 21.",
      "Клиентская сборка на базе Crystall Visual."
    ]
  }
];

/* ---------- live preferences ---------- */
const PREFS_KEY = "sv-prefs";
const DEFAULT_PREFS = { snow: 65, glow: 100, motion: true, cursor: true };
let prefs = (() => {
  try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") }; }
  catch { return { ...DEFAULT_PREFS }; }
})();

function savePrefs() {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
}

function rangeFill(el) {
  if (!el) return;
  const min = Number(el.min || 0);
  const max = Number(el.max || 100);
  const pct = ((Number(el.value) - min) / Math.max(1, max - min)) * 100;
  el.style.setProperty("--range", `${pct}%`);
}

function applyPreferences() {
  const root = document.documentElement;
  root.style.setProperty("--snow-opacity", String(0.05 + (Number(prefs.snow) / 100) * 1.05));
  root.style.setProperty("--glow-strength", String(Number(prefs.glow) / 100));
  root.dataset.motion = prefs.motion ? "on" : "off";
  root.dataset.cursor = prefs.cursor ? "on" : "off";
  $$("[data-snow-range]").forEach((el) => {
    if (document.activeElement !== el) el.value = prefs.snow;
    rangeFill(el);
    const out = el.closest(".settings-section, .lab-control")?.querySelector("output, b");
    if (out && out.tagName !== "B") out.textContent = `${prefs.snow}%`;
    if (out && out.tagName === "B") out.textContent = `${prefs.snow}%`;
  });
  const qs = $("#quickSnowValue");
  if (qs) qs.textContent = `${prefs.snow}%`;
  $$("[data-glow-range]").forEach((el) => {
    if (document.activeElement !== el) el.value = prefs.glow;
    rangeFill(el);
    const out = el.closest(".settings-section, .lab-control")?.querySelector("output, b");
    if (out) out.textContent = `${prefs.glow}%`;
  });
  const qg = $("#quickGlowValue");
  if (qg) qg.textContent = `${prefs.glow}%`;
  $$("[data-motion-toggle]").forEach((el) => { el.checked = !!prefs.motion; });
  $$("[data-cursor-toggle]").forEach((el) => { el.checked = !!prefs.cursor; });
  window.dispatchEvent(new CustomEvent("sv:snow", { detail: Number(prefs.snow) / 100 }));
}

function setPreference(key, value) {
  prefs[key] = value;
  savePrefs();
  applyPreferences();
}

function applyTheme(id) {
  const theme = THEMES.find((t) => t.id === id) || THEMES[0];
  const root = document.documentElement;
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--accent-2", theme.accent2);
  root.style.setProperty("--accent-rgb", theme.rgb);
  try { localStorage.setItem("sv-theme", theme.id); } catch {}
  $$(".theme-card").forEach((el) => el.classList.toggle("active", el.dataset.theme === theme.id));
  $$("[data-quick-theme]").forEach((el) => el.classList.toggle("active", el.dataset.quickTheme === theme.id));
  const labName = $("#labThemeName");
  if (labName) labName.textContent = theme.name;
  return theme;
}

function updateHeader() {
  const avatar = $("#avatar");
  if (avatar) {
    avatar.textContent = state.user ? initials(state.user.username) : "?";
    avatar.classList.toggle("admin", state.user?.role === "admin");
    avatar.title = state.user ? state.user.username : "Войти";
  }
  const status = $("#footerStatus");
  if (status) {
    status.textContent = state.online ? "сервер работает" : "сервер не запущен";
    const line = status.closest(".status-line");
    if (line) line.querySelector("i").style.background = state.online ? "var(--good)" : "var(--warn)";
  }
  const fv = $("#footerVersion");
  if (fv) fv.textContent = `версия ${state.site.version || "2.0.0"}`;
}

function animateNumber(el, to) {
  const from = Number(el.dataset.value || 0);
  const target = Number(to) || 0;
  if (from === target) { el.textContent = fmt(target); return; }
  el.dataset.value = String(target);
  const start = performance.now();
  const dur = 650;
  const tick = (now) => {
    const p = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(from + (target - from) * eased));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function renderStats() {
  $$("[data-stat]").forEach((el) => {
    const key = el.dataset.stat;
    let value = state.site[key];
    if (key === "size") {
      const bytes = Number(value || 0);
      el.textContent = bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
      return;
    }
    if (key === "avgRating") { el.textContent = `${Number(value || 0).toFixed(1)} / 5`; return; }
    animateNumber(el, value || 0);
  });
  $$("[data-stat-text]").forEach((el) => {
    const key = el.dataset.statText;
    el.textContent = state.site[key] ?? "";
  });
}

/* ---------- auth ---------- */
function authFormHTML(mode) {
  const isLogin = mode === "login";
  return `
    <div class="auth-tabs" role="tablist">
      <button type="button" class="${isLogin ? "on" : ""}" data-auth-tab="login">Вход</button>
      <button type="button" class="${!isLogin ? "on" : ""}" data-auth-tab="register">Регистрация</button>
    </div>
    <form novalidate>
      ${isLogin ? `
        <div class="field"><label for="auth-login">Ник или e-mail</label><input class="input" id="auth-login" name="login" autocomplete="username" placeholder="snowman" required></div>
      ` : `
        <div class="field"><label for="auth-user">Ник</label><input class="input" id="auth-user" name="username" autocomplete="username" placeholder="snowman" minlength="3" maxlength="20" required></div>
        <div class="field"><label for="auth-email">E-mail</label><input class="input" id="auth-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div>
      `}
      <div class="field"><label for="auth-pass">Пароль</label><input class="input" id="auth-pass" name="password" type="password" autocomplete="${isLogin ? "current-password" : "new-password"}" placeholder="••••••••" minlength="6" required></div>
      <div class="form-error" hidden></div>
      <button class="btn btn-primary btn-block" type="submit" style="margin-top:14px">${isLogin ? "Войти" : "Создать аккаунт"}</button>
    </form>
    <div class="auth-alt">${isLogin ? "Нет аккаунта?" : "Уже есть аккаунт?"} <button type="button" data-auth-switch="${isLogin ? "register" : "login"}">${isLogin ? "Зарегистрироваться" : "Войти"}</button></div>
  `;
}

function bindAuthForm(container, mode, onSuccess, onSwitch) {
  const form = container.querySelector("form");
  if (!form) return;
  const error = container.querySelector(".form-error");
  const switchTo = (next) => {
    if (onSwitch) onSwitch(next);
    else openAuth(next);
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type=submit]");
    const fd = new FormData(form);
    const payload = Object.fromEntries(fd.entries());
    error.hidden = true;
    btn.disabled = true;
    const old = btn.innerHTML;
    btn.innerHTML = `<span class="spin"></span> Подожди…`;
    try {
      const data = await api(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      state.user = data.user;
      state.online = true;
      updateHeader();
      toast(mode === "login" ? "С возвращением!" : "Аккаунт создан. Добро пожаловать!", "ok");
      onSuccess?.(data.user);
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
    } finally {
      btn.disabled = false;
      btn.innerHTML = old;
    }
  });
  container.querySelectorAll("[data-auth-tab]").forEach((b) => {
    b.addEventListener("click", () => switchTo(b.dataset.authTab));
  });
  container.querySelectorAll("[data-auth-switch]").forEach((b) => {
    b.addEventListener("click", () => switchTo(b.dataset.authSwitch));
  });
}

function openAuth(mode = "login") {
  const root = openModal(`
    <div class="modal-head">
      <b>${mode === "login" ? "Вход в аккаунт" : "Регистрация"}</b>
      <button class="icon-btn" data-close type="button" aria-label="Закрыть">${icon("close")}</button>
    </div>
    <div class="modal-body" id="authBody">${authFormHTML(mode)}</div>
  `);
  const body = root.querySelector("#authBody");
  bindAuthForm(body, mode, () => {
    closeModal();
    if (["/account", "/community", "/admin"].includes(state.route)) renderRoute();
  });
  setTimeout(() => body.querySelector("input")?.focus(), 80);
}

/* ---------- router / pages ---------- */
const pages = {};

pages.home = () => ({
  title: "Зимний визуал для Minecraft",
  html: () => `
  <div class="page-enter">
    <section class="hero wrap">
      <div class="hero-grid">
        <div class="hero-copy">
          <span class="pill hero-badge"><i></i> Fabric · Minecraft 1.21.4 · Windows · бесплатно</span>
          <h1>Ледяной интерфейс.<br><span class="grad">Твой Minecraft.</span></h1>
          <p class="lead">SnoozyVisuals 2.0 — frost-клиент на базе Crystall Visual: 83 модуля, 13 HUD-элементов и лёгкий ClickGUI. Без тяжёлых шейдеров — для слабых ПК.</p>
          <div class="hero-actions">
            <a class="btn btn-primary btn-lg" href="/api/download" data-download>${icon("download")} Скачать бесплатно</a>
            <a class="btn btn-ghost btn-lg" href="/features" data-link>Посмотреть мод ${icon("arrow")}</a>
          </div>
          <div class="hero-meta">
            <span>${icon("check")} Java 21</span>
            <span>${icon("check")} Fabric API</span>
            <span>${icon("check")} ~${(Number(state.site.size || 33069336) / 1048576).toFixed(1)} MB</span>
            <span>${icon("check")} Windows 10/11</span>
          </div>
          <div class="countdown">
            <span class="countdown-label"><i></i> До Нового года</span>
            <span class="countdown-digits" id="countdownDigits">
              <b>00</b><em>д</em><b>00</b><em>ч</em><b>00</b><em>мин</em><b>00</b><em>сек</em>
            </span>
          </div>
        </div>
        <div class="hero-visual">
          <div class="stage">
            <div class="stage-bar">
              <span class="traffic"><i></i><i></i><i></i></span>
              <span class="stage-title"><b>SnoozyVisuals</b> · 2.0 preview</span>
              <span class="stage-key">R-SHIFT</span>
            </div>
            <div class="stage-shot-wrap">
              <img class="stage-shot" src="/assets/shot.jpg" alt="Скриншот SnoozyVisuals 2.0 в Minecraft: HUD, TargetHUD и кастомный скорборд">
              <div class="stage-shade"></div>
              <span class="stage-live"><i></i> live preview</span>
              <span class="stage-res">1280 × 596</span>
              <div class="stage-keys"><span><b>W</b></span><span><b>A</b><b>S</b><b>D</b></span></div>
              <div class="stage-fps"><b>247</b> FPS</div>
              <div class="stage-bottom"><span>ClickGUI · 13 HUD · Elements</span><span>RIGHT SHIFT</span></div>
            </div>
          </div>
        </div>
      </div>
      <div class="stats-strip">
        <div class="stat"><b data-stat="downloads">0</b><span>скачиваний</span></div>
        <div class="stat"><b data-stat="users">0</b><span>участников</span></div>
        <div class="stat"><b data-stat="comments">0</b><span>отзывов</span></div>
        <div class="stat"><b data-stat="avgRating">0</b><span>средняя оценка</span></div>
      </div>
    </section>

    <div class="marquee" aria-hidden="true">
      <div class="marquee-track">
        ${[1,2].map(() => `<span><b>❄</b> 83 модуля <b>✦</b> 13 hud <b>✦</b> frost clickgui <b>✦</b> fabric 1.21.4 <b>✦</b> windows <b>✦</b> .crystall <b>✦</b> based on crystall visual <b>✦</b> бесплатно</span>`).join("")}
      </div>
    </div>

    <section class="section wrap">
      <div class="section-head">
        <span class="eyebrow">Возможности</span>
        <h2 class="h2">Всё, чтобы вечер стал уютнее</h2>
        <p class="lead">SnoozyVisuals 2.0 — визуальный клиент с модулями. Он меняет интерфейс и помогает в игре; используй его там, где это разрешено правилами сервера.</p>
      </div>
      <div class="feature-grid stagger">
        ${FEATURES.map((f) => `
          <article class="card feature-card">
            <span class="ficon">${icon(f.icon)}</span>
            <h3>${f.title}</h3>
            <p>${f.text}</p>
            <span class="tag">${f.tag}</span>
          </article>`).join("")}
      </div>
    </section>

    <section class="section wrap">
      <div class="section-head">
        <span class="eyebrow">Живой HUD</span>
        <h2 class="h2">Собери интерфейс под себя</h2>
        <p class="lead">Перетащи любой элемент — позиция сохранится. Это тот же HUD Editor, что и в моде.</p>
      </div>
      <div class="card editor-card reveal">
        <div class="editor-top">
          <b>HUD Editor · drag & drop</b>
          <span class="pill"><i></i> live preview</span>
        </div>
        <div class="editor-canvas" id="hudCanvas">
          <div class="hud-chip wm" data-chip="wm" style="left:4%;top:6%"><i></i> SnoozyVisuals</div>
          <div class="hud-chip al" data-chip="al" style="left:78%;top:6%"><span>TargetHUD</span><span>PotionHUD</span><span>Cooldowns</span><span>Scoreboard</span></div>
          <div class="hud-chip keys" data-chip="keys" style="left:4%;top:64%"><span><b>W</b></span><span><b>A</b><b>S</b><b>D</b></span></div>
          <div class="hud-chip fps" data-chip="fps" style="left:80%;top:64%"><b>247</b> FPS</div>
          <div class="hud-chip snow" data-chip="snow" style="left:42%;top:86%">❄ LiveGUI · 2.0</div>
          <div class="editor-hint">Перетащи элементы · позиция сохранится</div>
        </div>
        <div class="editor-foot">
          <span>Позиции хранятся локально в браузере</span>
          <button class="btn btn-ghost btn-sm" id="resetHud" type="button">${icon("refresh")} Сбросить</button>
        </div>
      </div>
    </section>

    <section class="section wrap">
      <div class="section-head">
        <span class="eyebrow">Темы</span>
        <h2 class="h2">Четыре акцента сайта</h2>
        <p class="lead">Карточки меняют только оформление страницы. В клиенте — 12 тем ClickGUI: Frost, Graphite, Amethyst, Ocean, Rose, Emerald, Light, Purple, SnoozyVisuals, Neon, Dark Gray и Sunset.</p>
      </div>
      <div class="theme-grid reveal">
        ${THEMES.map((t) => `
          <button class="theme-card" data-theme="${t.id}" style="--tile:${t.c1};--c1:${t.c1};--c2:${t.c2}" type="button">
            <span class="swatches"><i></i><i></i></span>
            <b>${t.name}</b><small>${t.sub}</small>
          </button>`).join("")}
      </div>
    </section>

    <section class="section wrap">
      <div class="lab reveal">
        <div class="lab-copy">
          <span class="eyebrow">Winter lab</span>
          <h2 class="h2">Собери свою зиму</h2>
          <p class="lead">Живой конструктор настроения. Меняй тему, плотность снега и силу сияния — сайт и мини-превью реагируют мгновенно.</p>
          <div class="lab-presets" id="labPresets">
            <button class="lab-preset" data-lab-preset="cozy" type="button" style="--pc1:#ffb066"><i></i>Sunset</button>
            <button class="lab-preset" data-lab-preset="midnight" type="button" style="--pc1:#9ad7ff"><i></i>Frost</button>
            <button class="lab-preset" data-lab-preset="aurora" type="button" style="--pc1:#5be3b3"><i></i>Ocean</button>
            <button class="lab-preset" data-lab-preset="candy" type="button" style="--pc1:#e8505b"><i></i>Rose</button>
          </div>
          <div class="lab-controls">
            <label class="lab-control"><span>Снег <b data-lab-snow>65%</b></span><input class="range" type="range" min="0" max="100" value="65" data-snow-range aria-label="Снег в Winter Lab"></label>
            <label class="lab-control"><span>Сияние <b data-lab-glow>100%</b></span><input class="range" type="range" min="0" max="100" value="100" data-glow-range aria-label="Сияние в Winter Lab"></label>
          </div>
          <div class="lab-actions">
            <button class="btn btn-primary btn-sm" data-lab-apply type="button">${icon("check")} Применить</button>
            <button class="btn btn-ghost btn-sm" data-lab-random type="button">${icon("spark")} Случайно</button>
          </div>
          <div class="lab-hint"><i></i><span>Настройки сохраняются и работают на всех страницах</span></div>
        </div>
        <div class="lab-stage" id="labStage">
          <div class="lab-sky"></div>
          <div class="lab-stars"></div>
          <div class="lab-moon"></div>
          <div class="lab-hills"></div>
          <div class="lab-snow" id="labSnow"></div>
          <div class="lab-hud">
            <div class="lab-hud-wm">SnoozyVisuals</div>
            <div class="lab-hud-al"><span>TargetHUD</span><span>PotionHUD</span><span>Scoreboard</span></div>
            <div class="lab-hud-keys"><span><b>W</b></span><span><b>A</b><b>S</b><b>D</b></span></div>
            <div class="lab-hud-fps"><b id="labFps">247</b> FPS</div>
          </div>
          <div class="lab-gui">
            <div class="lab-gui-head"><b>SnoozyVisuals</b><span>ClickGUI</span></div>
            <button class="lab-mod on" data-lab-mod="watermark" type="button"><i></i>Watermark<span>ON</span></button>
            <button class="lab-mod on" data-lab-mod="targethud" type="button"><i></i>TargetHUD<span>ON</span></button>
            <button class="lab-mod on" data-lab-mod="potionhud" type="button"><i></i>PotionHUD<span>ON</span></button>
            <button class="lab-mod" data-lab-mod="scoreboardhud" type="button"><i></i>Scoreboard<span>OFF</span></button>
          </div>
          <div class="lab-stage-tag"><i></i><span>live</span><span id="labThemeName">Frost</span><span id="labActive">3 HUD</span></div>
        </div>
      </div>
    </section>

    <section class="section wrap">
      <div class="section-head">
        <span class="eyebrow">Установка</span>
        <h2 class="h2">Три шага — и ты в снегу</h2>
      </div>
      <div class="steps reveal">
        <div class="step"><span class="step-num">01</span><h3>Скачай jar и Fabric API</h3><p><code>SnoozyVisuals-2.0.jar</code> и <code>Fabric API</code> для 1.21.4. Нужен Windows 10/11.</p></div>
        <div class="step"><span class="step-num">02</span><h3>Положи в mods</h3><p>Оба файла — в <code>%appdata%\\.minecraft\\mods</code>. Папку можно создать вручную.</p></div>
        <div class="step"><span class="step-num">03</span><h3>Запусти Fabric</h3><p>Выбери профиль Fabric 1.21.4 в лаунчере. В игре нажми <code>Right Shift</code>.</p></div>
      </div>
    </section>

    <section class="section wrap">
      <div class="cta reveal">
        <span class="eyebrow" style="justify-content:center">Готово к зиме</span>
        <h2 class="h2">Забери SnoozyVisuals себе</h2>
        <p class="lead">Бесплатно. Без регистрации. Просто скачай jar и положи в mods.</p>
        <div class="cta-actions">
          <a class="btn btn-primary btn-lg" href="/api/download" data-download>${icon("download")} Скачать 2.0</a>
          <a class="btn btn-ghost btn-lg" href="/docs" data-link>${icon("book")} Инструкция</a>
        </div>
        <div class="cta-note">Fabric 1.21.4 · Java 21 · Windows · ~${(Number(state.site.size || 33069336) / 1048576).toFixed(1)} MB</div>
      </div>
    </section>
  </div>`,
  mount: () => {
    renderStats();
    startCountdown();
    mountHudEditor();
    mountThemes();
    applyTheme(localStorage.getItem("sv-theme") || "midnight");
    initWinterLab();
    observeReveals();
  }
});

pages.features = () => ({
  title: "Возможности",
  html: () => `
  <div class="page-enter">
    <section class="page-head wrap">
      <span class="pill"><i></i> 83 модуля · 13 hud</span>
      <h1>Возможности</h1>
      <p class="lead">Frost ClickGUI, 13 HUD-элементов и 83 модуля. В демо ниже — 30 популярных модулей и все HUD; переключай их и смотри, как меняется превью.</p>
    </section>

    <section class="section-sm wrap">
      <div class="gui-layout">
        <div class="gui-window">
          <div class="gui-head">
            <b>SnoozyVisuals</b>
            <label class="gui-search">${icon("search")}<input id="guiSearch" placeholder="Поиск модуля…" autocomplete="off"></label>
            <span class="pill" style="font-size:6px"><i></i> live</span>
          </div>
          <div class="gui-body">
            <div class="gui-side" id="guiTabs"></div>
            <div class="gui-main">
              <div class="gui-cat-title"><span id="guiCatTitle">HUD</span><span id="guiCount">0 модулей</span></div>
              <div class="gui-modules" id="guiModules"></div>
            </div>
          </div>
          <div class="gui-foot"><span><i></i> right shift · clickgui</span><span>v2.0.0 · 30 модулей · 13 HUD</span></div>
        </div>
        <div class="preview-panel">
          <div class="preview-bg"></div>
          <div class="preview-shade"></div>
          <span class="preview-label">live preview · 13 hud</span>
          <div class="preview-hud">
            <div class="preview-wm" id="pvWm">SnoozyVisuals</div>
            <div class="preview-al" id="pvAl"></div>
            <div class="preview-keys" id="pvKeys"><span><b>W</b></span><span><b>A</b><b>S</b><b>D</b></span></div>
            <div class="preview-fps" id="pvFps"><b>0 64 0</b> XYZ</div>
            <div class="preview-snow" id="pvSnow">❄ winter ui</div>
          </div>
          <div class="preview-foot"><span>toggle hud on the left</span><span id="pvActive">0 HUD</span></div>
        </div>
      </div>
    </section>

    <section class="section-sm wrap">
      <div class="section-head">
        <span class="eyebrow">Демо</span>
        <h2 class="h2">Собери список модулей</h2>
        <p class="lead">Отметь модули для быстрого старта. Это не файл конфига: клиент хранит настройки в <code>.crystall</code>.</p>
      </div>
      <div class="config-layout">
        <div class="card card-pad">
          <div class="config-toolbar" id="configPresets">
            <button class="config-preset" data-config-preset="minimal" type="button">Минимум</button>
            <button class="config-preset" data-config-preset="pvp" type="button">PvP</button>
            <button class="config-preset" data-config-preset="visual" type="button">Визуал</button>
            <button class="config-preset active" data-config-preset="full" type="button">Всё</button>
            <span class="grow"></span>
            <label class="config-file">${icon("download")} Импорт списка<input id="configImport" type="file" accept="application/json,.json"></label>
          </div>
          <div class="check-list" id="configChecks">
            ${MODULES.map((m) => `<label class="check-item"><input type="checkbox" value="${m.id}" ${m.on ? "checked" : ""}> ${m.name}</label>`).join("")}
          </div>
          <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
            <button class="btn btn-primary btn-sm" id="genConfig" type="button">${icon("settings")} Обновить список</button>
            <button class="btn btn-ghost btn-sm" id="downloadConfig" type="button">${icon("download")} Скачать .json</button>
          </div>
        </div>
        <div class="code-block">
          <button class="btn btn-ghost btn-sm copy-code" id="copyConfig" type="button">${icon("copy")} Копировать</button>
          <pre><code id="configCode">{
  "client": "SnoozyVisuals",
  "version": "2.0.0",
  "modules": []
}</code></pre>
        </div>
      </div>
    </section>

    <section class="section-sm wrap">
      <div class="section-head">
        <span class="eyebrow">Управление</span>
        <h2 class="h2">Клавиши</h2>
      </div>
      <div class="card card-pad reveal">
        <table class="key-table">
          <thead><tr><th>Клавиша</th><th>Действие</th></tr></thead>
          <tbody>
            <tr><td><span class="kbd">Right Shift</span></td><td>Открыть / закрыть ClickGUI</td></tr>
            <tr><td><span class="kbd">ЛКМ</span></td><td>Включить модуль или раскрыть настройки</td></tr>
            <tr><td><span class="kbd">ПКМ</span></td><td>Дополнительные параметры модуля</td></tr>
            <tr><td><span class="kbd">Перетаскивание</span></td><td>Двигать элементы HUD в редакторе</td></tr>
            <tr><td><span class="kbd">Esc</span></td><td>Закрыть меню без сохранения</td></tr>
          </tbody>
        </table>
        <div class="keylab" id="keyLab" aria-label="Тестер клавиш">
          <span class="kcap" data-key="KeyW">W</span>
          <span class="kcap" data-key="KeyA">A</span>
          <span class="kcap" data-key="KeyS">S</span>
          <span class="kcap" data-key="KeyD">D</span>
          <span class="kcap wide" data-key="Space">Space</span>
          <span class="kcap wide" data-key="ShiftRight">Right Shift</span>
          <span class="keylab-note" id="keyLabStatus">Нажми любую клавишу · Right Shift открывает ClickGUI</span>
        </div>
      </div>
    </section>
  </div>`,
  mount: () => {
    mountGuiSimulator();
    mountConfigGenerator();
    initConfigExtras();
    initKeyLab();
    observeReveals();
  }
});

pages.download = () => ({
  title: "Скачать",
  html: () => `
  <div class="page-enter">
    <section class="page-head wrap">
      <span class="pill"><i></i> version 2.0.0 · Windows · fabric 1.21.4</span>
      <h1>Скачать</h1>
      <p class="lead">Один jar для Windows, Fabric API и Java 21. Никаких лаунчеров, подписок и скрытых установщиков.</p>
    </section>

    <section class="section-sm wrap">
      <div class="grid g2" style="align-items:start">
        <div class="card card-pad">
          <div style="display:flex;align-items:center;gap:14px">
            <span class="brand-icon" style="width:54px;height:54px;border-radius:16px"><img src="/assets/icon.png" alt=""></span>
            <div><h2 class="h3">SnoozyVisuals 2.0.0</h2><p class="muted" style="font-size:10px;margin-top:3px">Windows 10/11 · Fabric · Minecraft 1.21.4 · Java 21</p></div>
          </div>
          <div class="stats-strip" style="grid-template-columns:1fr 1fr;margin-top:20px">
            <div class="stat"><b data-stat="size">31,5 MB</b><span>размер</span></div>
            <div class="stat"><b data-stat="downloads">0</b><span>скачиваний</span></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:18px">
            <a class="btn btn-primary btn-lg btn-block" href="/api/download" data-download>${icon("download")} Скачать .jar</a>
            <a class="btn btn-ghost btn-block" href="https://modrinth.com/mod/fabric-api" target="_blank" rel="noopener">${icon("external")} Скачать Fabric API</a>
          </div>
          <p class="muted" style="font-size:9px;margin-top:12px;text-align:center">Файл: <code>SnoozyVisuals-2.0.jar</code> · лицензия MIT</p>
        </div>

        <div class="card card-pad">
          <h3 class="h3" style="font-size:18px">Требования</h3>
          <div style="display:flex;flex-direction:column;gap:9px;margin-top:14px">
            ${[
              ["Windows 10/11", "64-bit, только ПК"],
              ["Minecraft 1.21.4", "точно эта версия"],
              ["Fabric Loader", "0.16+ для 1.21.4"],
              ["Fabric API", "обязательная зависимость"],
              ["Java 21", "64-bit"],
              ["3–4 ГБ RAM", "сборка лёгкая, но Minecraft требует память"]
            ].map(([a,b]) => `<div style="display:flex;align-items:center;gap:9px;font-size:11.5px"><span style="color:var(--good)">${icon("check")}</span><span><b style="font-weight:650">${a}</b> <span class="muted">— ${b}</span></span></div>`).join("")}
          </div>
          <div class="hr" style="margin:18px 0"></div>
          <h3 class="h3" style="font-size:18px">SHA-256</h3>
          <div class="copy-row"><code id="shaText">${esc(state.site.sha256 || "считается…")}</code><button class="icon-btn" data-copy="sha" type="button">${icon("copy")}</button></div>
        </div>
      </div>
    </section>

    <section class="section-sm wrap">
      <div class="section-head"><span class="eyebrow">Установка</span><h2 class="h2">Куда кидать jar</h2></div>
      <div class="steps reveal">
        <div class="step"><span class="step-num">01</span><h3>Открой папку mods</h3><p>Нажми <code>Win + R</code>, введи <code>%appdata%\\.minecraft\\mods</code> и нажми Enter. Папки нет — создай.</p></div>
        <div class="step"><span class="step-num">02</span><h3>Положи два jar</h3><p><code>SnoozyVisuals-2.0.jar</code> и <code>fabric-api-*.jar</code>. Ничего распаковывать не нужно.</p></div>
        <div class="step"><span class="step-num">03</span><h3>Запусти игру</h3><p>Выбери профиль <b>Fabric 1.21.4</b>. В игре нажми <b>Right Shift</b> — откроется ClickGUI.</p></div>
      </div>

      <div class="install-check reveal">
        <div class="install-check-head"><b>Чек-лист установки</b><span id="installProgressLabel">0 / 6</span></div>
        <div class="install-check-progress"><i id="installProgress"></i></div>
        <div class="install-check-list">
          <label><input type="checkbox" data-install="windows"> Windows 10/11</label>
          <label><input type="checkbox" data-install="version"> Minecraft 1.21.4</label>
          <label><input type="checkbox" data-install="loader"> Fabric Loader 0.16+</label>
          <label><input type="checkbox" data-install="api"> Fabric API в mods</label>
          <label><input type="checkbox" data-install="java"> Java 21 (64-bit)</label>
          <label><input type="checkbox" data-install="jar"> SnoozyVisuals-2.0.jar</label>
        </div>
        <div style="margin-top:14px">
          <div class="copy-row"><code id="modsPath">%appdata%\\.minecraft\\mods</code><button class="icon-btn" id="copyModsPath" type="button" aria-label="Скопировать путь к mods">${icon("copy")}</button></div>
        </div>
      </div>
    </section>

    <section class="section-sm wrap">
      <div class="section-head"><span class="eyebrow">Если что-то не так</span><h2 class="h2">Частые проблемы</h2></div>
      <div id="downloadFaq">
        ${[
          ["Мод не появляется в игре", "Проверь, что запущен именно профиль Fabric 1.21.4, а Fabric API лежит в той же папке mods. Посмотри лог: .minecraft/logs/latest.log."],
          ["Игра крашится при запуске", "Скорее всего, не совпала версия Minecraft или Java. Нужны 1.21.4 и Java 21. Удали другие визуальные моды и попробуй снова."],
          ["ClickGUI не открывается", "По умолчанию — Right Shift. Проверь, не занята ли клавиша другим модом, и посмотри настройки управления."],
          ["Скачивание не начинается", "Открой сайт через start.bat, а не как файл. Если браузер блокирует загрузку, разреши её для localhost."]
        ].map(([q,a]) => `<div class="acc"><button class="acc-head" type="button">${q}<span class="plus"></span></button><div class="acc-body"><div>${a}</div></div></div>`).join("")}
      </div>
    </section>
  </div>`,
  mount: () => {
    renderStats();
    mountAccordions();
    initDownloadExtras();
    $$("[data-copy]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.copy === "sha") copyText(state.site.sha256 || "");
    }));
    observeReveals();
  }
});

pages.docs = () => ({
  title: "Документация",
  html: () => `
  <div class="page-enter">
    <section class="page-head wrap">
      <span class="pill"><i></i> docs · v2.0.0</span>
      <h1>Документация</h1>
      <p class="lead">Установка, первые шаги, клавиши, конфиги и ответы на частые вопросы.</p>
    </section>
    <section class="wrap">
      <div class="docs-layout">
        <aside class="docs-side">
          <div class="docs-search">${icon("search")}<input id="docsSearch" placeholder="Поиск по документации…" autocomplete="off"></div>
          <b>Содержание</b>
          <a href="#install">Установка</a>
          <a href="#first-launch">Первый запуск</a>
          <a href="#keybinds">Клавиши</a>
          <a href="#configs">Конфиги</a>
          <a href="#themes">Темы</a>
          <a href="#faq">FAQ</a>
        </aside>
        <div class="docs-body" id="docsBody">
          <section class="doc-section" id="install">
            <h2>Установка</h2>
            <p>SnoozyVisuals — клиентский мод для Fabric с модулями и HUD. Сборка рассчитана на Windows 10/11; macOS и Linux не поддерживаются.</p>
            <h3>Что понадобится</h3>
            <ul><li>Windows 10/11 (64-bit)</li><li>Minecraft 1.21.4</li><li>Fabric Loader для 1.21.4</li><li>Fabric API</li><li>Java 21</li></ul>
            <h3>Порядок действий</h3>
            <p>Скачай jar и Fabric API, затем положи оба файла в папку mods:</p>
            <div class="copy-row"><code>%appdata%\\.minecraft\\mods</code><button class="icon-btn" data-copy="mods" type="button">${icon("copy")}</button></div>
            <p>Запусти профиль Fabric 1.21.4. Если мод не загрузился, проверь <code>logs/latest.log</code>.</p>
          </section>
          <section class="doc-section" id="first-launch">
            <h2>Первый запуск</h2>
            <p>Зайди в мир и нажми <span class="kbd">Right Shift</span>. Откроется ClickGUI с пятью категориями.</p>
            <ul>
              <li><b>Бой</b> — AutoSwap, ShiftTap и другие.</li>
              <li><b>Движение</b> — Sprint, ClickGUI Walk, MovementHelper.</li>
              <li><b>Отрисовка</b> — HitRange, TargetESP, Fullbright, Zoom, ViewModel, SkyChanger.</li>
              <li><b>Игрок</b> — ElytraSwap, AutoAccept, ChatHelper, Waypoints, PotionTracker.</li>
              <li><b>Другое</b> — UI, Elements, AllSkins, AuctionHelper и DiscordRPC.</li>
            </ul>
            <p>HUD-элементы включаются через модуль <b>Elements</b>: Watermark, TargetHUD, PotionHUD, KeyBinds, Cooldowns, Scoreboard, LiveGUI и остальные. Настройки сохраняются автоматически.</p>
          </section>
          <section class="doc-section" id="keybinds">
            <h2>Клавиши</h2>
            <table class="key-table">
              <thead><tr><th>Клавиша</th><th>Действие</th></tr></thead>
              <tbody>
                <tr><td><span class="kbd">Right Shift</span></td><td>ClickGUI</td></tr>
                <tr><td><span class="kbd">ЛКМ</span></td><td>Включить модуль / раскрыть настройки</td></tr>
                <tr><td><span class="kbd">ПКМ</span></td><td>Дополнительные параметры</td></tr>
                <tr><td><span class="kbd">Esc</span></td><td>Закрыть меню</td></tr>
              </tbody>
            </table>
          </section>
          <section class="doc-section" id="configs">
            <h2>Конфиги</h2>
            <p>Клиент хранит настройки в <code>.minecraft/crystallvisual/configs</code>. Каждый профиль — отдельный файл <code>.crystall</code>; формат создаёт и читает сам клиент.</p>
            <div class="copy-row"><code>%appdata%\\.minecraft\\crystallvisual\\configs</code><button class="icon-btn" data-copy="configs" type="button">${icon("copy")}</button></div>
            <p>Скопируй папку <code>crystallvisual</code> на другой ПК, чтобы перенести конфиги, темы и настройки HUD. Внутренний id мода — <code>crystallvisual-fabric</code>; он не менялся.</p>
            <p>Список модулей для быстрого старта можно собрать на странице <a href="/features" data-link style="color:var(--accent)">Возможности</a>, но это демо, а не файл <code>.crystall</code>.</p>
          </section>
          <section class="doc-section" id="themes">
            <h2>Темы</h2>
            <p>В клиенте 12 тем ClickGUI: Frost, Graphite, Amethyst, Ocean, Rose, Emerald, Light, Purple, SnoozyVisuals, Neon, Dark Gray и Sunset. Они меняют акцент интерфейса, не трогая мир.</p>
            <p>Выбрать тему можно в ClickGUI → Theme. На сайте карточки меняют только акцент страницы — это не темы мода.</p>
          </section>
          <section class="doc-section" id="faq">
            <h2>FAQ</h2>
            <div id="docsFaq">
              ${[
                ["Это чит?", "В клиенте есть боевые модули (AutoSwap, ShiftTap и другие), поэтому на части серверов он может считаться запрещённым. Это не «только визуал»: проверь правила сервера перед использованием."],
                ["Нужен ли аккаунт?", "Для игры — нет. Аккаунт на сайте нужен только для отзывов и истории скачиваний."],
                ["Можно ли на сервер?", "Только если правила сервера разрешают клиентские моды с боевыми функциями. Решение всегда за администрацией сервера."],
                ["Где скачать Fabric API?", "На официальном сайте fabricmc.net. Ссылка есть на странице «Скачать»."],
                ["Как удалить мод?", "Удали jar из папки mods и перезапусти игру. Папку crystallvisual с конфигами можно оставить или удалить вручную."]
              ].map(([q,a]) => `<div class="acc"><button class="acc-head" type="button">${q}<span class="plus"></span></button><div class="acc-body"><div>${a}</div></div></div>`).join("")}
            </div>
          </section>
        </div>
      </div>
    </section>
  </div>`,
  mount: () => {
    mountAccordions();
    $$("[data-copy]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.copy === "mods") copyText("%appdata%\\.minecraft\\mods");
      if (b.dataset.copy === "configs") copyText("%appdata%\\.minecraft\\crystallvisual\\configs");
    }));
    const search = $("#docsSearch");
    if (search) {
      search.addEventListener("input", () => {
        const q = search.value.trim().toLowerCase();
        let visible = 0;
        $$(".doc-section").forEach((sec) => {
          const match = !q || sec.textContent.toLowerCase().includes(q);
          sec.style.display = match ? "" : "none";
          if (match) visible += 1;
        });
        let empty = $("#docsEmpty");
        if (!visible) {
          if (!empty) {
            empty = document.createElement("div");
            empty.id = "docsEmpty";
            empty.className = "comment-empty";
            empty.textContent = "Ничего не найдено. Попробуй другой запрос.";
            $("#docsBody").appendChild(empty);
          }
        } else if (empty) empty.remove();
      });
    }
    $$(".docs-side a").forEach((a) => a.addEventListener("click", () => {
      $$(".docs-side a").forEach((x) => x.classList.remove("active"));
      a.classList.add("active");
    }));
    if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: "smooth" }), 80);
  }
});

pages.changelog = () => ({
  title: "Обновления",
  html: () => `
  <div class="page-enter">
    <section class="page-head wrap">
      <span class="pill"><i></i> changelog</span>
      <h1>Обновления</h1>
      <p class="lead">Что нового в SnoozyVisuals. Все релизы — бесплатные.</p>
    </section>
    <section class="section-sm wrap">
      <div class="timeline">
        ${CHANGELOG.map((r) => `
          <article class="release reveal">
            <div class="release-head">
              <h3>v${r.version}</h3>
              <span class="release-tag ${r.tag === "beta" ? "beta" : ""}">${r.tag}</span>
              <span class="release-date">${r.date}</span>
            </div>
            <ul>${r.items.map((i) => `<li>${i}</li>`).join("")}</ul>
          </article>`).join("")}
      </div>
    </section>
    <section class="section-sm wrap">
      <div class="cta reveal">
        <h2 class="h2">Следующее обновление уже в пути</h2>
        <p class="lead">Идеи и баг-репорты можно оставить в сообществе — я читаю всё.</p>
        <div class="cta-actions"><a class="btn btn-primary" href="/community" data-link>${icon("message")} Оставить отзыв</a></div>
      </div>
    </section>
  </div>`,
  mount: () => observeReveals()
});

pages.community = () => ({
  title: "Сообщество",
  html: () => `
  <div class="page-enter">
    <section class="page-head wrap">
      <span class="pill"><i></i> community · reviews</span>
      <h1>Сообщество</h1>
      <p class="lead">Отзывы, идеи и баг-репорты. Аккаунт нужен только чтобы писать и ставить лайки.</p>
    </section>
    <section class="section-sm wrap">
      <div class="stats-strip" style="margin-top:0;margin-bottom:22px">
        <div class="stat"><b data-stat="comments">0</b><span>отзывов</span></div>
        <div class="stat"><b data-stat="avgRating">0</b><span>средняя оценка</span></div>
        <div class="stat"><b data-stat="users">0</b><span>участников</span></div>
        <div class="stat"><b data-stat="online">0</b><span>онлайн</span></div>
      </div>
      <div class="community-layout">
        <div class="card comment-form-card" id="commentFormCard"></div>
        <div>
          <div class="review-summary" id="reviewSummary"></div>
          <div class="review-toolbar">
            <label class="review-search">${icon("search")}<input id="reviewSearch" type="search" placeholder="Поиск по отзывам…" autocomplete="off" aria-label="Поиск по отзывам"></label>
            <select class="select" id="reviewRating" aria-label="Фильтр по оценке">
              <option value="all">Все оценки</option>
              <option value="5">5 звёзд</option>
              <option value="4">4 звезды</option>
              <option value="3">3 звезды</option>
              <option value="2">2 звезды</option>
              <option value="1">1 звезда</option>
            </select>
            <button class="btn btn-ghost btn-sm" id="reviewReset" type="button">Сбросить</button>
          </div>
          <div class="sort-tabs" id="commentSort">
            <button class="on" data-sort="new" type="button">Новые</button>
            <button data-sort="popular" type="button">Популярные</button>
            <span class="review-filter-note" id="reviewCount"></span>
          </div>
          <div class="comment-list" id="commentsList"><div class="comment-empty">Загружаем отзывы…</div></div>
        </div>
      </div>
    </section>
  </div>`,
  mount: () => {
    renderStats();
    mountCommunity();
  }
});

pages.account = () => ({
  title: "Личный кабинет",
  html: () => `
  <div class="page-enter">
    <section class="page-head wrap">
      <span class="pill"><i></i> account</span>
      <h1>Личный кабинет</h1>
      <p class="lead">История скачиваний, смена пароля и доступ к админке.</p>
    </section>
    <section class="section-sm wrap" id="accountContent">
      ${state.user ? accountProfileHTML(state.user) : accountAuthHTML()}
    </section>
  </div>`,
  mount: () => {
    if (state.user) mountAccountProfile();
    else mountAccountAuth();
  }
});

pages.admin = () => ({
  title: "Админ-панель",
  html: () => `
  <div class="page-enter">
    <section class="page-head wrap">
      <span class="pill"><i></i> admin only</span>
      <h1>Админ-панель</h1>
      <p class="lead">Статистика, пользователи и модерация отзывов.</p>
    </section>
    <section class="section-sm wrap" id="adminContent">
      ${state.user?.role === "admin" ? `<div class="comment-empty">Загружаем статистику…</div>` : adminDeniedHTML()}
    </section>
  </div>`,
  mount: () => {
    if (state.user?.role === "admin") mountAdmin();
    else $$("[data-open-auth]").forEach((b) => b.addEventListener("click", () => openAuth("login")));
  }
});

pages.notfound = () => ({
  title: "404",
  html: () => `
  <div class="page-enter">
    <section class="notfound wrap">
      <div class="code">404</div>
      <h1>Страница ушла в снег</h1>
      <p>Такой страницы нет. Вернись на главную или посмотри возможности мода.</p>
      <div style="display:flex;gap:8px;margin-top:18px;flex-wrap:wrap;justify-content:center">
        <a class="btn btn-primary" href="/" data-link>${icon("arrow")} На главную</a>
        <a class="btn btn-ghost" href="/features" data-link>Возможности</a>
      </div>
    </section>
  </div>`,
  mount: () => {}
});

/* ---------- account / admin ---------- */
function accountAuthHTML() {
  return `
    <div class="auth-grid">
      <div class="card auth-card">
        <h3 class="h3" style="font-size:20px">Вход</h3>
        <p class="lead" style="font-size:11px">Войди, чтобы оставлять отзывы и видеть историю скачиваний.</p>
        <div id="accountLogin" style="margin-top:14px">${authFormHTML("login")}</div>
      </div>
      <div class="card auth-card">
        <h3 class="h3" style="font-size:20px">Зачем аккаунт?</h3>
        <div style="display:flex;flex-direction:column;gap:12px;margin-top:16px">
          ${[
            ["message", "Отзывы и лайки", "Пиши идеи и баг-репорты, ставь оценки."],
            ["download", "История скачиваний", "Видно, когда и какую версию ты скачал."],
            ["shield", "Без спама", "Только твои действия. Никаких рассылок."]
          ].map(([ic,t,d]) => `<div style="display:flex;gap:10px"><span class="ficon" style="width:30px;height:30px;flex:none">${icon(ic)}</span><div><b style="font-size:11.5px">${t}</b><p class="muted" style="font-size:10px;line-height:1.6;margin-top:2px">${d}</p></div></div>`).join("")}
        </div>
      </div>
    </div>`;
}

function mountInlineAuth(mode) {
  const box = $("#accountLogin");
  if (!box) return;
  box.innerHTML = authFormHTML(mode);
  bindAuthForm(box, mode, () => renderRoute(), mountInlineAuth);
  setTimeout(() => box.querySelector("input")?.focus(), 60);
}

function mountAccountAuth() {
  mountInlineAuth("login");
}

function accountProfileHTML(user) {
  const days = Math.max(1, Math.ceil((Date.now() - Number(user.createdAt)) / 86400000));
  return `
    <div class="grid g2" style="align-items:start">
      <div class="card">
        <div class="profile-head">
          <span class="profile-avatar">${esc(initials(user.username))}</span>
          <div><h2>${esc(user.username)}</h2><p>${esc(user.email)} · <span class="badge ${user.role === "admin" ? "admin" : "user"}">${user.role}</span></p></div>
        </div>
        <div style="padding:0 24px 24px">
          <div class="profile-stats">
            <div class="profile-stat"><b>${fmt(user.downloads || 0)}</b><span>скачиваний</span></div>
            <div class="profile-stat"><b>${days}</b><span>дней с нами</span></div>
            <div class="profile-stat"><b>${user.role === "admin" ? "ADMIN" : "USER"}</b><span>роль</span></div>
          </div>
          <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
            <a class="btn btn-primary btn-sm" href="/download" data-link>${icon("download")} Скачать мод</a>
            ${user.role === "admin" ? `<a class="btn btn-soft btn-sm" href="/admin" data-link>${icon("shield")} Админка</a>` : ""}
            <button class="btn btn-ghost btn-sm" id="logoutBtn" type="button">${icon("logout")} Выйти</button>
          </div>
        </div>
      </div>
      <div class="grid" style="gap:12px">
        <div class="card panel">
          <h3>История скачиваний</h3>
          <div class="download-log">
            ${(user.downloadLog || []).length ? user.downloadLog.map((d) => `<div><b>v${esc(d.version || "1.0.0")}</b><span>${dateShort(d.at)}</span></div>`).join("") : `<div><span>Пока пусто — скачай мод, и здесь появится запись.</span></div>`}
          </div>
        </div>
        <div class="card panel">
          <h3>Сменить пароль</h3>
          <form id="passwordForm">
            <div class="field"><label>Текущий пароль</label><input class="input" name="currentPassword" type="password" autocomplete="current-password" required></div>
            <div class="field"><label>Новый пароль</label><input class="input" name="newPassword" type="password" autocomplete="new-password" minlength="6" required></div>
            <div class="form-error" hidden></div>
            <button class="btn btn-soft btn-sm" type="submit" style="margin-top:12px">Обновить пароль</button>
          </form>
        </div>
      </div>
    </div>`;
}

function mountAccountProfile() {
  $("#logoutBtn")?.addEventListener("click", async () => {
    try { await api("/api/auth/logout", { method: "POST" }); } catch {}
    state.user = null;
    updateHeader();
    toast("Вышел из аккаунта");
    navigate("/");
  });
  $("#passwordForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const error = form.querySelector(".form-error");
    const btn = form.querySelector("button[type=submit]");
    error.hidden = true;
    btn.disabled = true;
    try {
      const data = await api("/api/auth/password", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
      });
      state.user = data.user;
      updateHeader();
      form.reset();
      toast("Пароль обновлён", "ok");
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });
}

function adminDeniedHTML() {
  return `<div class="denied">
    <div class="big">403</div>
    <h1 style="font-size:24px;margin-top:10px">Нужны права администратора</h1>
    <p class="muted" style="font-size:12px;margin-top:8px">Войди под аккаунтом администратора. Логин и пароль выводятся в консоли при первом запуске сервера.</p>
    <div style="display:flex;gap:8px;justify-content:center;margin-top:18px;flex-wrap:wrap">
      <button class="btn btn-primary" data-open-auth type="button">${icon("lock")} Войти</button>
      <a class="btn btn-ghost" href="/" data-link>На главную</a>
    </div>
  </div>`;
}

async function mountAdmin() {
  const box = $("#adminContent");
  if (!box) return;
  try {
    const data = await api("/api/admin/overview");
    const s = data.site;
    const max = Math.max(1, ...data.days.map((d) => d.downloads + d.visits));
    box.innerHTML = `
      <div class="admin-stats">
        ${[
          ["Пользователи", s.users], ["Отзывы", s.comments], ["Скачивания", s.downloads],
          ["Визиты сегодня", s.visitsToday], ["Онлайн", s.online]
        ].map(([label, value]) => `<div class="admin-stat"><b>${fmt(value)}</b><span>${label}</span></div>`).join("")}
      </div>
      <div class="grid g2" style="margin-top:14px;align-items:start">
        <div class="card panel">
          <h3>Активность за 7 дней</h3>
          <div class="chart" style="margin-top:12px">
            ${data.days.map((d) => `<div class="chart-bar" title="${d.day}: ${d.downloads} скачиваний, ${d.visits} визитов"><i style="height:${Math.max(3, Math.round(((d.downloads + d.visits) / max) * 100))}%"></i><span>${d.day.slice(5)}</span></div>`).join("")}
          </div>
          <p class="muted" style="font-size:9px;margin-top:8px">Скачивания + визиты. Наведи на столбец для деталей.</p>
        </div>
        <div class="card panel">
          <h3>Быстрые действия</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
            <button class="btn btn-soft btn-sm" id="adminRefresh" type="button">${icon("refresh")} Обновить</button>
            <a class="btn btn-ghost btn-sm" href="/" data-link>${icon("external")} Открыть сайт</a>
            <button class="btn btn-ghost btn-sm" id="adminLogout" type="button">${icon("logout")} Выйти</button>
          </div>
          <p class="muted" style="font-size:9px;margin-top:12px">Пароль администратора задаётся при первом запуске. Смени его в личном кабинете.</p>
        </div>
      </div>
      <div class="section-head" style="margin-top:26px;margin-bottom:10px"><span class="eyebrow">Модерация</span><h2 class="h2" style="font-size:26px">Отзывы</h2></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Пользователь</th><th>Оценка</th><th>Отзыв</th><th>Дата</th><th></th></tr></thead>
          <tbody>${data.comments.length ? data.comments.map((c) => `
            <tr>
              <td><b>${esc(c.username)}</b><div class="muted">${c.admin ? "admin" : "user"}</div></td>
              <td style="color:var(--warn);white-space:nowrap">${stars(c.rating)}</td>
              <td style="max-width:340px">${esc(c.text)}</td>
              <td class="muted" style="white-space:nowrap">${dateShort(c.createdAt)}</td>
              <td><button class="btn btn-danger btn-sm" data-del-comment="${c.id}" type="button">${icon("trash")}</button></td>
            </tr>`).join("") : `<tr><td colspan="5" class="muted">Пока нет отзывов.</td></tr>`}</tbody>
        </table>
      </div>
      <div class="section-head" style="margin-top:26px;margin-bottom:10px"><span class="eyebrow">Люди</span><h2 class="h2" style="font-size:26px">Пользователи</h2></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Ник</th><th>E-mail</th><th>Роль</th><th>Скачиваний</th><th>Регистрация</th><th></th></tr></thead>
          <tbody>${data.users.map((u) => `
            <tr>
              <td><b>${esc(u.username)}</b></td>
              <td class="muted">${esc(u.email)}</td>
              <td><span class="badge ${u.role === "admin" ? "admin" : "user"}">${u.role}</span></td>
              <td>${fmt(u.downloads)}</td>
              <td class="muted" style="white-space:nowrap">${dateShort(u.createdAt)}</td>
              <td>${u.id === state.user?.id ? `<span class="muted" style="font-size:8px">это ты</span>` : `<button class="btn btn-danger btn-sm" data-del-user="${u.id}" type="button">${icon("trash")}</button>`}</td>
            </tr>`).join("")}</tbody>
        </table>
      </div>`;
    $("#adminRefresh")?.addEventListener("click", () => mountAdmin());
    $("#adminLogout")?.addEventListener("click", async () => {
      try { await api("/api/auth/logout", { method: "POST" }); } catch {}
      state.user = null;
      updateHeader();
      navigate("/");
    });
    $$("[data-del-comment]").forEach((b) => b.addEventListener("click", async () => {
      if (!(await confirmAction("Удалить отзыв?", "Это действие нельзя отменить."))) return;
      try { await api(`/api/admin/comments/${b.dataset.delComment}`, { method: "DELETE" }); toast("Отзыв удалён", "ok"); mountAdmin(); }
      catch (err) { toast(err.message, "err"); }
    }));
    $$("[data-del-user]").forEach((b) => b.addEventListener("click", async () => {
      if (!(await confirmAction("Удалить пользователя?", "Аккаунт и его отзывы будут удалены навсегда."))) return;
      try { await api(`/api/admin/users/${b.dataset.delUser}`, { method: "DELETE" }); toast("Пользователь удалён", "ok"); mountAdmin(); }
      catch (err) { toast(err.message, "err"); }
    }));
  } catch (err) {
    box.innerHTML = `<div class="comment-empty">${esc(err.message)}</div>`;
  }
}

/* ---------- community ---------- */
let commentSort = "new";
async function mountCommunity() {
  const formCard = $("#commentFormCard");
  const list = $("#commentsList");
  if (!formCard || !list) return;
  communityQuery = "";
  communityRating = "all";
  renderCommentForm(formCard);
  bindCommunityExtras();
  await loadComments();
  $$("#commentSort button").forEach((b) => b.addEventListener("click", () => {
    commentSort = b.dataset.sort;
    $$("#commentSort button").forEach((x) => x.classList.toggle("on", x === b));
    paintCommunity();
  }));
}

function renderCommentForm(box) {
  if (!state.user) {
    box.innerHTML = `
      <h3 class="h3" style="font-size:20px">Оставить отзыв</h3>
      <p class="lead" style="font-size:11px">Войди или создай аккаунт — это займёт 10 секунд. Нужен только ник и пароль.</p>
      <div style="display:flex;gap:8px;margin-top:18px;flex-wrap:wrap">
        <button class="btn btn-primary btn-sm" data-open-auth="login" type="button">${icon("lock")} Войти</button>
        <button class="btn btn-ghost btn-sm" data-open-auth="register" type="button">Регистрация</button>
      </div>
      <div class="hr" style="margin:18px 0"></div>
      <p class="muted" style="font-size:9.5px;line-height:1.7">Пиши по делу: идеи, баг-репорты, впечатления. Спам и оскорбления удаляются.</p>`;
    $$("[data-open-auth]", box).forEach((b) => b.addEventListener("click", () => openAuth(b.dataset.openAuth)));
    return;
  }
  box.innerHTML = `
    <h3 class="h3" style="font-size:20px">Оставить отзыв</h3>
    <p class="lead" style="font-size:11px">Привет, <b style="color:#fff">${esc(state.user.username)}</b>. Как тебе SnoozyVisuals?</p>
    <form id="commentForm">
      <div class="field"><label>Оценка</label>
        <div class="stars-input" id="starsInput">
          ${[1,2,3,4,5].map((n) => `<button type="button" data-star="${n}" aria-label="${n} звёзд">★</button>`).join("")}
        </div>
        <input type="hidden" name="rating" id="ratingInput" value="5">
      </div>
      <div class="field"><label>Отзыв</label><textarea class="textarea" name="text" id="commentText" maxlength="500" placeholder="Что понравилось? Что добавить?" required></textarea></div>
      <div class="form-note"><span>Минимум 5 символов</span><span><span id="charCount">0</span>/500</span></div>
      <div class="form-error" hidden></div>
      <button class="btn btn-primary btn-sm btn-block" type="submit" style="margin-top:12px">${icon("message")} Отправить отзыв</button>
    </form>`;
  const starsBox = $("#starsInput");
  const rating = $("#ratingInput");
  const paint = (n) => $$("[data-star]", starsBox).forEach((b) => b.classList.toggle("on", Number(b.dataset.star) <= n));
  paint(5);
  $$("[data-star]", starsBox).forEach((b) => b.addEventListener("click", () => { rating.value = b.dataset.star; paint(Number(b.dataset.star)); }));
  const text = $("#commentText");
  text.addEventListener("input", () => { $("#charCount").textContent = text.value.length; });
  $("#commentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const error = e.currentTarget.querySelector(".form-error");
    const btn = e.currentTarget.querySelector("button[type=submit]");
    error.hidden = true;
    btn.disabled = true;
    try {
      await api("/api/comments", { method: "POST", body: JSON.stringify({ text: text.value, rating: Number(rating.value) }) });
      text.value = "";
      $("#charCount").textContent = "0";
      toast("Отзыв опубликован. Спасибо!", "ok");
      await refreshSite();
      await loadComments();
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });
}

async function loadComments() {
  const list = $("#commentsList");
  if (!list) return;
  try {
    const data = await api("/api/comments");
    state.site = data.site || state.site;
    renderStats();
    allComments = data.comments || [];
    renderReviewSummary(allComments);
    paintCommunity();
  } catch (err) {
    list.innerHTML = `<div class="comment-empty">${esc(err.message)}</div>`;
  }
}

/* ---------- HUD editor / themes / GUI simulator / config ---------- */
function mountHudEditor() {
  const canvas = $("#hudCanvas");
  if (!canvas) return;
  const chips = $$(".hud-chip", canvas);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("sv-hud") || "{}"); } catch {}
  const resetPositions = () => {
    const defaults = { wm: [4, 6], al: [78, 6], keys: [4, 64], fps: [80, 64], snow: [42, 86] };
    Object.entries(defaults).forEach(([id, [x, y]]) => {
      const el = canvas.querySelector(`[data-chip="${id}"]`);
      if (el) { el.style.left = x + "%"; el.style.top = y + "%"; }
    });
  };
  resetPositions();
  chips.forEach((chip) => {
    const id = chip.dataset.chip;
    if (saved[id]) { chip.style.left = saved[id][0] + "%"; chip.style.top = saved[id][1] + "%"; }
    let drag = null;
    chip.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      const chipRect = chip.getBoundingClientRect();
      drag = { dx: e.clientX - chipRect.left, dy: e.clientY - chipRect.top, rect };
      chip.classList.add("dragging");
      chip.setPointerCapture(e.pointerId);
    });
    chip.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const x = Math.max(0, Math.min(drag.rect.width - chip.offsetWidth, e.clientX - drag.rect.left - drag.dx));
      const y = Math.max(0, Math.min(drag.rect.height - chip.offsetHeight, e.clientY - drag.rect.top - drag.dy));
      chip.style.left = (x / drag.rect.width) * 100 + "%";
      chip.style.top = (y / drag.rect.height) * 100 + "%";
    });
    const stop = () => {
      if (!drag) return;
      drag = null;
      chip.classList.remove("dragging");
      saved[id] = [parseFloat(chip.style.left), parseFloat(chip.style.top)];
      try { localStorage.setItem("sv-hud", JSON.stringify(saved)); } catch {}
    };
    chip.addEventListener("pointerup", stop);
    chip.addEventListener("pointercancel", stop);
  });
  $("#resetHud")?.addEventListener("click", () => {
    saved = {};
    try { localStorage.removeItem("sv-hud"); } catch {}
    resetPositions();
    toast("Позиции HUD сброшены");
  });
}

function mountThemes() {
  $$(".theme-card").forEach((b) => b.addEventListener("click", () => {
    const theme = applyTheme(b.dataset.theme);
    toast(`Тема: ${theme.name}`, "ok");
  }));
}

function mountGuiSimulator() {
  const tabs = $("#guiTabs");
  const modulesBox = $("#guiModules");
  const title = $("#guiCatTitle");
  const count = $("#guiCount");
  if (!tabs || !modulesBox) return;
  let cat = "HUD";
  let query = "";
  let mods = {};
  try { mods = JSON.parse(localStorage.getItem("sv-modules") || "{}"); } catch {}
  MODULES.forEach((m) => { if (mods[m.id] === undefined) mods[m.id] = m.on; });

  const renderTabs = () => {
    tabs.innerHTML = CATS.map((c) => {
      const n = MODULES.filter((m) => m.cat === c).length;
      return `<button class="gui-tab ${c === cat ? "on" : ""}" data-cat="${c}" type="button"><span class="dot"></span>${c}<span class="count">${n}</span></button>`;
    }).join("");
    $$("[data-cat]", tabs).forEach((b) => b.addEventListener("click", () => { cat = b.dataset.cat; renderTabs(); renderModules(); }));
  };

  const renderModules = () => {
    const list = MODULES.filter((m) => m.cat === cat && (!query || (m.name + " " + m.desc).toLowerCase().includes(query)));
    title.textContent = cat;
    count.textContent = `${list.length} ${cat === "HUD" ? "элементов" : "модулей"}`;
    modulesBox.innerHTML = list.length ? list.map((m) => `
      <button class="gui-module ${mods[m.id] ? "on" : ""}" data-mod="${m.id}" type="button">
        <span class="mi">${m.icon === "snow" ? "❄" : m.icon === "spark" ? "✦" : m.icon === "layers" ? "≡" : m.icon === "keyboard" ? "⌨" : m.icon === "gauge" ? "◔" : m.icon === "palette" ? "◐" : m.icon === "layout" ? "▦" : m.icon === "play" ? "▶" : m.icon === "sliders" ? "⇔" : "•"}</span>
        <span class="mn">${m.name}<small style="display:block;font-size:8px;color:var(--muted);margin-top:1px">${m.desc}</small></span>
        <span class="switch"></span>
      </button>`).join("") : `<div class="gui-empty">Ничего не найдено</div>`;
    $$("[data-mod]", modulesBox).forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.mod;
      mods[id] = !mods[id];
      try { localStorage.setItem("sv-modules", JSON.stringify(mods)); } catch {}
      b.classList.toggle("on", mods[id]);
      updatePreview();
    }));
    updatePreview();
  };

  const updatePreview = () => {
    const on = (id) => !!mods[id];
    const hud = MODULES.filter((m) => m.cat === "HUD" && on(m.id));
    $("#pvWm").style.display = on("watermark") ? "" : "none";
    $("#pvKeys").style.display = on("keybindshud") ? "" : "none";
    $("#pvFps").style.display = on("coordinateshud") ? "" : "none";
    $("#pvSnow").style.display = on("scoreboardhud") ? "" : "none";
    const al = $("#pvAl");
    const extra = hud.filter((m) => !["watermark", "keybindshud", "coordinateshud", "scoreboardhud"].includes(m.id));
    al.innerHTML = extra.map((m) => `<span>${m.name}</span>`).join("");
    al.style.display = extra.length ? "" : "none";
    $("#pvActive").textContent = `${hud.length} HUD`;
  };

  $("#guiSearch")?.addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); renderModules(); });
  renderTabs();
  renderModules();
}

function mountConfigGenerator() {
  const code = $("#configCode");
  if (!code) return;
  const gen = () => {
    const checked = $$("#configChecks input:checked").map((i) => i.value);
    const picked = MODULES.filter((m) => checked.includes(m.id));
    const config = {
      client: "SnoozyVisuals",
      version: "2.0.0",
      demo: true,
      modules: picked.filter((m) => m.cat !== "HUD").map((m) => m.name),
      hud: picked.filter((m) => m.cat === "HUD").map((m) => m.name)
    };
    code.textContent = JSON.stringify(config, null, 2);
    return config;
  };
  gen();
  $("#genConfig")?.addEventListener("click", () => { gen(); toast("Список обновлён", "ok"); });
  $("#copyConfig")?.addEventListener("click", () => copyText(code.textContent));
  $("#downloadConfig")?.addEventListener("click", () => {
    const config = gen();
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "snoozyvisuals-2.0-modules.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Список модулей скачан", "ok");
  });
}

/* ---------- common mount ---------- */
function mountAccordions() {
  $$(".acc-head").forEach((head) => {
    head.addEventListener("click", () => {
      const item = head.closest(".acc");
      const body = item.querySelector(".acc-body");
      const open = item.classList.toggle("open");
      body.style.maxHeight = open ? body.scrollHeight + "px" : "0";
    });
  });
}

let countdownTimer = null;
function startCountdown() {
  const box = $("#countdownDigits");
  if (!box) return;
  if (countdownTimer) clearInterval(countdownTimer);
  const tick = () => {
    if (!document.body.contains(box)) { clearInterval(countdownTimer); countdownTimer = null; return; }
    const now = new Date();
    let year = now.getFullYear() + 1;
    let target = new Date(year, 0, 1, 0, 0, 0);
    if (now >= target) { year += 1; target = new Date(year, 0, 1, 0, 0, 0); }
    const diff = Math.max(0, target - now);
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const b = box.querySelectorAll("b");
    if (b.length === 4) {
      b[0].textContent = String(d).padStart(2, "0");
      b[1].textContent = String(h).padStart(2, "0");
      b[2].textContent = String(m).padStart(2, "0");
      b[3].textContent = String(s).padStart(2, "0");
    }
  };
  tick();
  countdownTimer = setInterval(tick, 1000);
}

let revealObserver = null;
function observeReveals() {
  const items = $$(".reveal");
  if (!items.length) return;
  if (!("IntersectionObserver" in window)) { items.forEach((i) => i.classList.add("in")); return; }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("in"); revealObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px" });
  }
  items.forEach((i) => revealObserver.observe(i));
}

function initSnow() {
  const canvas = $("#snow");
  if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1;
  let flakes = [];
  let density = Number(prefs.snow) / 100;
  const make = () => {
    const base = Math.min(180, Math.max(40, Math.round(w / 12)));
    const count = Math.round(base * (0.22 + density * 1.25));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.9 + 0.45,
      vy: Math.random() * 0.4 + 0.1,
      drift: Math.random() * 0.55 - 0.275,
      a: Math.random() * 0.48 + 0.12
    }));
    canvas.style.opacity = String(0.16 + density * 0.72);
  };
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    make();
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.vy * (0.4 + density);
      f.x += f.drift + Math.sin((f.y + f.x) * 0.01) * 0.12;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      if (f.x > w + 4) f.x = -4;
      if (f.x < -4) f.x = w + 4;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.a})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  resize();
  addEventListener("resize", resize);
  addEventListener("sv:snow", (event) => {
    density = Math.max(0, Math.min(1, Number(event.detail) || 0));
    make();
  });
  requestAnimationFrame(draw);
}

/* ---------- router ---------- */
const ROUTES = {
  "/": pages.home,
  "/features": pages.features,
  "/download": pages.download,
  "/docs": pages.docs,
  "/changelog": pages.changelog,
  "/community": pages.community,
  "/account": pages.account,
  "/admin": pages.admin
};

function normalizePath(path) {
  const cleanPath = (path || "/").split("?")[0].replace(/\/+$/, "");
  return cleanPath || "/";
}

function updateNav(path) {
  $$("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === (path === "/" ? "home" : path.slice(1))));
}

function renderRoute() {
  const path = normalizePath(location.pathname);
  state.route = path;
  const factory = ROUTES[path] || pages.notfound;
  const page = factory();
  const view = $("#view");
  if (!view) return;
  document.title = `${page.title} — SnoozyVisuals`;
  view.innerHTML = page.html();
  updateNav(path);
  try { page.mount?.(); } catch (err) { console.error(err); }
  observeReveals();
  window.scrollTo(0, 0);
  if (location.hash) {
    setTimeout(() => {
      const el = document.querySelector(location.hash);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }
}

function navigate(href, push = true) {
  const url = new URL(href, location.origin);
  if (url.origin !== location.origin) { location.href = href; return; }
  const path = normalizePath(url.pathname);
  if (push) history.pushState({}, "", url.pathname + url.hash);
  closeMobileMenu();
  renderRoute();
}

/* ---------- header / menu ---------- */
function openMobileMenu() {
  $("#mobileMenu")?.classList.add("open");
  $("#mobileMenu")?.setAttribute("aria-hidden", "false");
  $("#menuScrim")?.removeAttribute("hidden");
  $("#burger")?.setAttribute("aria-expanded", "true");
  document.body.classList.add("no-scroll");
}
function closeMobileMenu() {
  $("#mobileMenu")?.classList.remove("open");
  $("#mobileMenu")?.setAttribute("aria-hidden", "true");
  $("#menuScrim")?.setAttribute("hidden", "");
  $("#burger")?.setAttribute("aria-expanded", "false");
  document.body.classList.remove("no-scroll");
}

function initHeader() {
  const header = $("#siteHeader");
  const onScroll = () => header?.classList.toggle("scrolled", scrollY > 12);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });
  $("#burger")?.addEventListener("click", () => {
    if ($("#mobileMenu")?.classList.contains("open")) closeMobileMenu();
    else openMobileMenu();
  });
  $("#mobileClose")?.addEventListener("click", closeMobileMenu);
  $("#menuScrim")?.addEventListener("click", closeMobileMenu);
  $("#accountBtn")?.addEventListener("click", () => {
    if (state.user) navigate("/account");
    else openAuth("login");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMobileMenu();
  });
}

function initDownloads() {
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-download]");
    if (!link) return;
    e.preventDefault();
    const href = state.online ? "/api/download" : "assets/mod.jar";
    const a = document.createElement("a");
    a.href = href;
    a.download = "SnoozyVisuals-2.0.jar";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("Скачивание началось — проверь загрузки", "ok");
    setTimeout(refreshSite, 1500);
  });
}

function initLinks() {
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-link]");
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href || href.startsWith("http") || href.startsWith("mailto:")) return;
    e.preventDefault();
    navigate(href);
  });
  addEventListener("popstate", renderRoute);
}

function initCardGlow() {
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, { passive: true });
}

function showOfflineBanner() {
  if ($(".server-banner")) return;
  const el = document.createElement("div");
  el.className = "server-banner";
  el.innerHTML = `<b>Сервер не запущен.</b> Открой <code>start.bat</code> в папке SnoozyVisuals — тогда заработают аккаунты, отзывы и статистика.`;
  document.body.prepend(el);
}

/* ---------- interactive layer ---------- */
const LAB_PRESETS = {
  cozy: { theme: "cozy", snow: 76, glow: 72, label: "Sunset" },
  midnight: { theme: "midnight", snow: 56, glow: 100, label: "Frost" },
  aurora: { theme: "aurora", snow: 88, glow: 94, label: "Ocean" },
  candy: { theme: "candy", snow: 42, glow: 62, label: "Rose" }
};

let labFpsTimer = null;
let snowBurstTimer = null;

function syncLabPreset() {
  const current = localStorage.getItem("sv-theme") || "midnight";
  $$("[data-lab-preset]").forEach((btn) => {
    const p = LAB_PRESETS[btn.dataset.labPreset];
    const active = p && p.theme === current && Math.abs(p.snow - prefs.snow) < 4 && Math.abs(p.glow - prefs.glow) < 4;
    btn.classList.toggle("active", !!active);
  });
}

function renderQuickThemes() {
  const box = $("#quickThemes");
  if (!box) return;
  box.innerHTML = THEMES.map((t) => `
    <button class="quick-theme" data-quick-theme="${t.id}" type="button" style="--c1:${t.c1};--c2:${t.c2}">
      <i></i><span>${t.name}</span>
    </button>`).join("");
  $$("[data-quick-theme]", box).forEach((b) => b.addEventListener("click", () => {
    const theme = applyTheme(b.dataset.quickTheme);
    syncLabPreset();
    toast(`Тема: ${theme.name}`, "ok");
  }));
}

function openSettings() {
  closeCommandPalette();
  const panel = $("#settingsPanel");
  const scrim = $("#settingsScrim");
  if (!panel) return;
  panel.classList.add("open");
  panel.setAttribute("aria-hidden", "false");
  if (scrim) scrim.hidden = false;
  document.body.classList.add("no-scroll");
  applyPreferences();
}
function closeSettings() {
  const panel = $("#settingsPanel");
  const scrim = $("#settingsScrim");
  if (!panel) return;
  panel.classList.remove("open");
  panel.setAttribute("aria-hidden", "true");
  if (scrim) scrim.hidden = true;
  if (!$("#modalRoot")?.children.length) document.body.classList.remove("no-scroll");
}

function initQuickSettings() {
  renderQuickThemes();
  $("#settingsOpen")?.addEventListener("click", openSettings);
  $("#settingsClose")?.addEventListener("click", closeSettings);
  $("#settingsScrim")?.addEventListener("click", closeSettings);
  $("#settingsReset")?.addEventListener("click", () => {
    prefs = { ...DEFAULT_PREFS };
    savePrefs();
    applyTheme("midnight");
    applyPreferences();
    syncLabPreset();
    toast("Настройки сброшены", "ok");
  });
  $("#snowBurstBtn")?.addEventListener("click", () => {
    burstSnow(84);
    toast("Снегопад начался", "ok");
  });
  document.addEventListener("input", (event) => {
    const snow = event.target.closest("[data-snow-range]");
    if (snow) { setPreference("snow", Number(snow.value)); syncLabPreset(); return; }
    const glow = event.target.closest("[data-glow-range]");
    if (glow) { setPreference("glow", Number(glow.value)); syncLabPreset(); }
  });
  document.addEventListener("change", (event) => {
    const motion = event.target.closest("[data-motion-toggle]");
    if (motion) { setPreference("motion", motion.checked); toast(motion.checked ? "Анимации включены" : "Анимации выключены"); return; }
    const cursor = event.target.closest("[data-cursor-toggle]");
    if (cursor) { setPreference("cursor", cursor.checked); }
  });
  applyPreferences();
}

function burstSnow(count = 70) {
  const box = $("#snowBurst");
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (snowBurstTimer) clearTimeout(snowBurstTimer);
  box.innerHTML = "";
  const chars = ["❄", "✦", "•", "❅"];
  for (let i = 0; i < count; i += 1) {
    const el = document.createElement("span");
    el.className = "burst-flake";
    el.textContent = chars[Math.floor(Math.random() * chars.length)];
    el.style.left = `${Math.random() * 100}%`;
    el.style.fontSize = `${Math.random() * 16 + 8}px`;
    el.style.setProperty("--dur", `${Math.random() * 2.6 + 2.2}s`);
    el.style.setProperty("--drift", `${Math.random() * 240 - 120}px`);
    el.style.setProperty("--spin", `${Math.random() * 540 - 270}deg`);
    el.style.animationDelay = `${Math.random() * 0.5}s`;
    box.appendChild(el);
  }
  snowBurstTimer = setTimeout(() => { box.innerHTML = ""; }, 5600);
}

function initWinterLab() {
  const stage = $("#labStage");
  if (!stage) return;
  const snow = $("#labSnow");
  if (snow) {
    snow.innerHTML = Array.from({ length: 36 }, () => {
      const x = Math.random() * 100;
      const size = Math.random() * 3.2 + 1.2;
      const dur = Math.random() * 4 + 4.5;
      const delay = Math.random() * -9;
      const drift = Math.random() * 80 - 40;
      const alpha = Math.random() * 0.45 + 0.35;
      return `<i class="lab-flake" style="--x:${x}%;--s:${size}px;--dur:${dur}s;--delay:${delay}s;--drift:${drift}px;--a:${alpha}"></i>`;
    }).join("");
  }
  $$("[data-lab-preset]").forEach((btn) => btn.addEventListener("click", () => {
    const preset = LAB_PRESETS[btn.dataset.labPreset];
    if (!preset) return;
    applyTheme(preset.theme);
    prefs.snow = preset.snow;
    prefs.glow = preset.glow;
    savePrefs();
    applyPreferences();
    syncLabPreset();
    toast(`Настроение: ${preset.label}`, "ok");
  }));
  $("[data-lab-apply]")?.addEventListener("click", () => {
    savePrefs();
    applyPreferences();
    burstSnow(52);
    toast("Зима применена ко всему сайту", "ok");
  });
  $("[data-lab-random]")?.addEventListener("click", () => {
    const theme = THEMES[Math.floor(Math.random() * THEMES.length)];
    applyTheme(theme.id);
    prefs.snow = Math.round(Math.random() * 70 + 30);
    prefs.glow = Math.round(Math.random() * 65 + 35);
    savePrefs();
    applyPreferences();
    syncLabPreset();
    burstSnow(38);
    toast(`Случайная зима: ${theme.name}`, "ok");
  });
  $$("[data-lab-mod]").forEach((btn) => btn.addEventListener("click", () => {
    btn.classList.toggle("on");
    const led = btn.querySelector("span");
    if (led) led.textContent = btn.classList.contains("on") ? "ON" : "OFF";
    const active = $$("[data-lab-mod].on").length;
    const counter = $("#labActive");
    if (counter) counter.textContent = `${active} HUD`;
  }));
  syncLabPreset();
  if (labFpsTimer) clearInterval(labFpsTimer);
  labFpsTimer = setInterval(() => {
    const el = $("#labFps");
    if (!el) { clearInterval(labFpsTimer); labFpsTimer = null; return; }
    el.textContent = String(238 + Math.floor(Math.random() * 24));
  }, 2400);
}

/* command palette */
let commandItems = [];
let commandIndex = 0;

function downloadMod() {
  const a = document.createElement("a");
  a.href = state.online ? "/api/download" : "assets/mod.jar";
  a.download = "SnoozyVisuals-2.0.jar";
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast("Скачивание началось — проверь загрузки", "ok");
  setTimeout(refreshSite, 1500);
}

function commandList() {
  const pages = [
    ["/", "Главная", "зимний визуал", "spark"],
    ["/features", "Возможности", "ClickGUI, HUD, конфиги", "layout"],
    ["/download", "Скачать", "jar, Fabric API, установка", "download"],
    ["/docs", "Документация", "установка и FAQ", "book"],
    ["/changelog", "Обновления", "история версий", "clock"],
    ["/community", "Сообщество", "отзывы и оценки", "message"],
    ["/account", "Личный кабинет", state.user ? `@${state.user.username}` : "вход и профиль", "user"]
  ];
  const out = pages.map(([path, label, hint, ic]) => ({
    group: "Страницы", label, hint, icon: ic, run: () => navigate(path)
  }));
  out.push(
    { group: "Действия", label: "Скачать SnoozyVisuals 2.0", hint: "jar · 31,5 MB", icon: "download", shortcut: "D", run: downloadMod },
    { group: "Действия", label: "Открыть настройки зимы", hint: "тема, снег, анимации", icon: "sliders", run: openSettings },
    { group: "Действия", label: "Устроить снегопад", hint: "разово, поверх страницы", icon: "snow", run: () => burstSnow(92) },
    { group: "Действия", label: "Скопировать ссылку на сайт", hint: location.host, icon: "copy", run: () => copyText(location.href) },
    { group: "Действия", label: prefs.motion ? "Выключить анимации" : "Включить анимации", hint: "режим экономии", icon: "zap", run: () => setPreference("motion", !prefs.motion) },
    { group: "Действия", label: "Наверх", hint: "к началу страницы", icon: "arrow", run: () => scrollTo({ top: 0, behavior: "smooth" }) }
  );
  if (state.user) {
    out.push({ group: "Аккаунт", label: "Выйти из аккаунта", hint: `@${state.user.username}`, icon: "logout", run: async () => {
      try { await api("/api/auth/logout", { method: "POST" }); } catch {}
      state.user = null;
      updateHeader();
      toast("Вышел из аккаунта");
      renderRoute();
    }});
    if (state.user.role === "admin") {
      out.push({ group: "Аккаунт", label: "Админ-панель", hint: "статистика и модерация", icon: "shield", run: () => navigate("/admin") });
    }
  } else {
    out.push({ group: "Аккаунт", label: "Войти в аккаунт", hint: "отзывы и история", icon: "lock", run: () => openAuth("login") });
    out.push({ group: "Аккаунт", label: "Создать аккаунт", hint: "10 секунд", icon: "user", run: () => openAuth("register") });
  }
  THEMES.forEach((t) => out.push({
    group: "Темы", label: `Тема: ${t.name}`, hint: t.sub, icon: "palette",
    run: () => { applyTheme(t.id); toast(`Тема: ${t.name}`, "ok"); }
  }));
  MODULES.forEach((m) => out.push({
    group: "Модули", label: `Модуль: ${m.name}`, hint: m.desc, icon: "layers",
    run: () => { navigate("/features"); setTimeout(() => toast("Открой модуль в ClickGUI на странице «Возможности»"), 350); }
  }));
  return out;
}

function renderCommandPalette() {
  const list = $("#cmdkList");
  const input = $("#cmdkInput");
  if (!list) return;
  const q = String(input?.value || "").trim().toLowerCase();
  commandItems = commandList().filter((c) => !q || `${c.label} ${c.hint} ${c.group}`.toLowerCase().includes(q));
  commandIndex = Math.min(commandIndex, Math.max(0, commandItems.length - 1));
  let group = "";
  list.innerHTML = commandItems.length ? commandItems.map((c, i) => {
    const heading = c.group !== group ? `<div class="cmdk-group">${esc(c.group)}</div>` : "";
    group = c.group;
    return `${heading}<button class="cmdk-item ${i === commandIndex ? "active" : ""}" data-cmd-index="${i}" type="button" role="option" aria-selected="${i === commandIndex}">
      ${icon(c.icon)}
      <span class="cmd-copy">${esc(c.label)}<small>${esc(c.hint || "")}</small></span>
      ${c.shortcut ? `<kbd>${esc(c.shortcut)}</kbd>` : ""}
    </button>`;
  }).join("") : `<div class="cmdk-empty">Ничего не найдено. Попробуй «тема», «снег» или «скачать».</div>`;
  list.querySelectorAll("[data-cmd-index]").forEach((b) => b.addEventListener("click", () => runCommand(Number(b.dataset.cmdIndex))));
  list.querySelector(".cmdk-item.active")?.scrollIntoView({ block: "nearest" });
}

function setCommandIndex(index) {
  if (!commandItems.length) return;
  commandIndex = (index + commandItems.length) % commandItems.length;
  $$("#cmdkList .cmdk-item").forEach((b) => {
    const on = Number(b.dataset.cmdIndex) === commandIndex;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", String(on));
  });
  $("#cmdkList .cmdk-item.active")?.scrollIntoView({ block: "nearest" });
}

function runCommand(index) {
  const item = commandItems[index];
  if (!item) return;
  closeCommandPalette();
  setTimeout(() => item.run?.(), 30);
}

function openCommandPalette() {
  closeSettings();
  const box = $("#cmdk");
  const input = $("#cmdkInput");
  if (!box) return;
  box.hidden = false;
  commandIndex = 0;
  if (input) { input.value = ""; }
  renderCommandPalette();
  setTimeout(() => input?.focus(), 30);
  document.body.classList.add("no-scroll");
}

function closeCommandPalette() {
  const box = $("#cmdk");
  if (box) box.hidden = true;
  if (!$("#modalRoot")?.children.length) document.body.classList.remove("no-scroll");
}

function initCommandPalette() {
  $("#cmdOpen")?.addEventListener("click", openCommandPalette);
  $$("[data-cmd-close]").forEach((el) => el.addEventListener("click", closeCommandPalette));
  $("#cmdkInput")?.addEventListener("input", () => { commandIndex = 0; renderCommandPalette(); });
  $("#cmdkInput")?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") { event.preventDefault(); setCommandIndex(commandIndex + 1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setCommandIndex(commandIndex - 1); }
    else if (event.key === "Enter") { event.preventDefault(); runCommand(commandIndex); }
    else if (event.key === "Escape") { event.preventDefault(); closeCommandPalette(); }
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if ($("#cmdk")?.hidden === false) closeCommandPalette();
      else openCommandPalette();
    }
    if (event.key === "Escape") {
      if ($("#cmdk")?.hidden === false) closeCommandPalette();
      else if ($("#settingsPanel")?.classList.contains("open")) closeSettings();
    }
  });
}

function initChrome() {
  const bar = $("#scrollProgress i");
  const top = $("#toTop");
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, scrollY / max) : 0;
      if (bar) bar.style.transform = `scaleX(${p})`;
      if (top) top.classList.toggle("is-visible", scrollY > 520);
      ticking = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  top?.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

  const aura = $("#cursorAura");
  if (aura && matchMedia("(pointer: fine)").matches) {
    let raf = 0;
    let x = 0, y = 0;
    addEventListener("pointermove", (event) => {
      x = event.clientX; y = event.clientY;
      if (!raf) raf = requestAnimationFrame(() => {
        aura.style.left = `${x}px`;
        aura.style.top = `${y}px`;
        aura.classList.add("on");
        raf = 0;
      });
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => aura.classList.remove("on"));
  }

  document.addEventListener("click", (event) => {
    const shot = event.target.closest(".stage-shot");
    if (!shot) return;
    const root = openModal(`
      <div class="modal-head"><b>ClickGUI · real in-game</b><button class="icon-btn" data-close type="button">${icon("close")}</button></div>
      <div class="modal-body" style="padding:0"><img src="${esc(shot.getAttribute("src"))}" alt="Скриншот ClickGUI SnoozyVisuals" style="width:100%;height:auto;display:block"></div>
    `, true);
    root.querySelector(".modal-card")?.classList.add("lightbox-card");
  });
}

function initKeyLab() {
  if (initKeyLab.bound) return;
  initKeyLab.bound = true;
  const map = { KeyW: "KeyW", KeyA: "KeyA", KeyS: "KeyS", KeyD: "KeyD", Space: "Space", ShiftRight: "ShiftRight" };
  document.addEventListener("keydown", (event) => {
    const code = map[event.code];
    if (!code) return;
    const caps = $$(`#keyLab [data-key="${code}"]`);
    if (!caps.length) return;
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
    event.preventDefault();
    caps.forEach((el) => el.classList.add("down"));
    if (code === "ShiftRight") {
      const status = $("#keyLabStatus");
      if (status) status.textContent = "ClickGUI открыт · Right Shift";
    }
  });
  document.addEventListener("keyup", (event) => {
    const code = map[event.code];
    if (!code) return;
    $$(`#keyLab [data-key="${code}"]`).forEach((el) => el.classList.remove("down"));
    if (code === "ShiftRight") {
      const status = $("#keyLabStatus");
      if (status) status.textContent = "Нажми любую клавишу · Right Shift открывает ClickGUI";
    }
  });
}

/* download extras */
function initDownloadExtras() {
  const pathEl = $("#modsPath");
  if (!pathEl) return;
  pathEl.textContent = "%appdata%\\.minecraft\\mods";
  const saved = (() => { try { return JSON.parse(localStorage.getItem("sv-install") || "{}"); } catch { return {}; } })();
  const checks = $$("[data-install]");
  const progress = $("#installProgress");
  const label = $("#installProgressLabel");
  const paint = () => {
    const done = checks.filter((i) => i.checked).length;
    const pct = checks.length ? Math.round((done / checks.length) * 100) : 0;
    if (progress) progress.style.width = `${pct}%`;
    if (label) label.textContent = `${done} / ${checks.length}`;
  };
  checks.forEach((input) => {
    input.checked = !!saved[input.dataset.install];
    input.addEventListener("change", () => {
      saved[input.dataset.install] = input.checked;
      try { localStorage.setItem("sv-install", JSON.stringify(saved)); } catch {}
      paint();
      if (checks.every((i) => i.checked)) toast("Всё готово. Запускай Fabric 1.21.4!", "ok");
    });
  });
  paint();
  $("#copyModsPath")?.addEventListener("click", () => copyText(pathEl.textContent));
}

/* config extras */
function initConfigExtras() {
  const code = $("#configCode");
  if (!code) return;
  const configPresets = {
    minimal: ["watermark", "targethud", "keybindshud", "sprint", "fullbright"],
    pvp: ["watermark", "targethud", "potionhud", "cooldownshud", "keybindshud", "autoswap", "shifttap", "sprint", "hitrange", "targetesp", "totemcounter"],
    visual: ["watermark", "targethud", "potionhud", "norender", "chinahat", "fullbright", "zoom", "viewmodel", "motionblur", "skychanger", "superresolution"],
    full: MODULES.map((m) => m.id)
  };
  const applyPreset = (id) => {
    const preset = configPresets[id];
    if (!preset) return;
    const checks = $$("#configChecks input");
    checks.forEach((i) => { i.checked = preset.includes(i.value); });
    $$("#configPresets [data-config-preset]").forEach((b) => b.classList.toggle("active", b.dataset.configPreset === id));
    $("#genConfig")?.click();
    toast(`Набор: ${id}`, "ok");
  };
  $$("#configPresets [data-config-preset]").forEach((b) => b.addEventListener("click", () => applyPreset(b.dataset.configPreset)));
  $("#configImport")?.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const active = new Set();
      const add = (value) => {
        const m = MODULES.find((x) => x.id === String(value).toLowerCase() || x.name.toLowerCase() === String(value).toLowerCase());
        if (m) active.add(m.id);
      };
      if (Array.isArray(data.modules)) data.modules.forEach(add);
      else if (data.modules && typeof data.modules === "object") Object.entries(data.modules).forEach(([id, on]) => { if (on) add(id); });
      if (Array.isArray(data.hud)) data.hud.forEach(add);
      else if (data.hud && typeof data.hud === "object") Object.entries(data.hud).forEach(([id, on]) => { if (on) add(id); });
      $$("#configChecks input").forEach((i) => { i.checked = active.has(i.value); });
      $("#genConfig")?.click();
      toast("Список импортирован", "ok");
    } catch {
      toast("Не удалось прочитать JSON", "err");
    } finally {
      event.target.value = "";
    }
  });
}

/* community filters */
let allComments = [];
let communityQuery = "";
let communityRating = "all";

function renderReviewSummary(comments) {
  const box = $("#reviewSummary");
  if (!box) return;
  const total = comments.length;
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;
  comments.forEach((c) => { const n = Math.max(1, Math.min(5, Number(c.rating) || 0)); counts[n] += 1; sum += n; });
  const avg = total ? sum / total : 0;
  box.innerHTML = `
    <div class="review-score"><b>${total ? avg.toFixed(1) : "—"}</b><span>${total ? stars(Math.round(avg)) : "☆☆☆☆☆"}</span><small>${total ? `${total} отзывов` : "пока пусто"}</small></div>
    <div class="rating-bars">
      ${[5,4,3,2,1].map((n) => `<div class="rating-bar"><em>${n}</em><i><b style="width:${total ? (counts[n] / total) * 100 : 0}%"></b></i><span>${counts[n]}</span></div>`).join("")}
    </div>`;
}

function paintCommunity() {
  const list = $("#commentsList");
  if (!list) return;
  const q = communityQuery.trim().toLowerCase();
  let comments = allComments.filter((c) => {
    const ratingOk = communityRating === "all" || String(c.rating) === communityRating;
    const queryOk = !q || `${c.username} ${c.text}`.toLowerCase().includes(q);
    return ratingOk && queryOk;
  });
  if (commentSort === "popular") comments = [...comments].sort((a, b) => b.likes - a.likes || b.createdAt - a.createdAt);
  const count = $("#reviewCount");
  if (count) count.textContent = `${comments.length} из ${allComments.length}`;
  list.innerHTML = comments.length ? comments.map((c) => `
    <article class="comment" data-comment="${c.id}">
      <div class="comment-head">
        <span class="comment-avatar">${esc(initials(c.username))}</span>
        <div class="comment-meta"><b>${esc(c.username)} ${c.admin ? `<span class="badge admin">admin</span>` : ""}</b><small>${timeAgo(c.createdAt)}</small></div>
        <span class="comment-rating" title="${c.rating} из 5">${stars(c.rating)}</span>
      </div>
      <p class="comment-text">${esc(c.text)}</p>
      <div class="comment-actions">
        <button class="like-btn ${c.liked ? "liked" : ""}" data-like="${c.id}" type="button">${icon("heart")} <span>${c.likes || 0}</span></button>
        <span class="spacer"></span>
        ${c.mine || state.user?.role === "admin" ? `<button class="like-btn" data-del="${c.id}" type="button">${icon("trash")} Удалить</button>` : ""}
      </div>
    </article>`).join("") : `<div class="comment-empty">${allComments.length ? "Ничего не найдено. Сбрось фильтры." : "Пока нет отзывов. Будь первым — это займёт минуту."}</div>`;
  $$("[data-like]", list).forEach((b) => b.addEventListener("click", async () => {
    if (!state.user) return openAuth("login");
    try {
      const res = await api(`/api/comments/${b.dataset.like}/like`, { method: "POST" });
      b.classList.toggle("liked", res.comment.liked);
      b.querySelector("span").textContent = res.comment.likes;
      const item = allComments.find((c) => c.id === b.dataset.like);
      if (item) { item.liked = res.comment.liked; item.likes = res.comment.likes; }
    } catch (err) { toast(err.message, "err"); }
  }));
  $$("[data-del]", list).forEach((b) => b.addEventListener("click", async () => {
    if (!(await confirmAction("Удалить отзыв?", "Он исчезнет навсегда."))) return;
    try {
      await api(`/api/comments/${b.dataset.del}`, { method: "DELETE" });
      toast("Отзыв удалён", "ok");
      await refreshSite();
      await loadComments();
    } catch (err) { toast(err.message, "err"); }
  }));
}

function bindCommunityExtras() {
  $("#reviewSearch")?.addEventListener("input", (event) => {
    communityQuery = event.target.value;
    paintCommunity();
  });
  $("#reviewRating")?.addEventListener("change", (event) => {
    communityRating = event.target.value;
    paintCommunity();
  });
  $("#reviewReset")?.addEventListener("click", () => {
    communityQuery = "";
    communityRating = "all";
    const search = $("#reviewSearch");
    const rating = $("#reviewRating");
    if (search) search.value = "";
    if (rating) rating.value = "all";
    paintCommunity();
  });
}

/* ---------- init ---------- */
async function init() {
  initHeader();
  initLinks();
  initDownloads();
  initCardGlow();
  initSnow();
  initQuickSettings();
  initCommandPalette();
  initChrome();
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  try {
    const [siteData, meData] = await Promise.all([api("/api/site"), api("/api/auth/me")]);
    state.site = siteData.site || state.site;
    state.user = meData.user || null;
    state.online = true;
  } catch {
    state.online = false;
    showOfflineBanner();
  }

  applyTheme(localStorage.getItem("sv-theme") || "midnight");
  updateHeader();
  renderRoute();
  renderStats();

  if (state.online && !sessionStorage.getItem("sv-visit")) {
    sessionStorage.setItem("sv-visit", "1");
    api("/api/visit", { method: "POST" }).then((data) => {
      if (data.site) { state.site = data.site; renderStats(); updateHeader(); }
    }).catch(() => {});
  }
}

init();
