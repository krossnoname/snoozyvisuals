"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, "public");
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const JAR_FILE = path.join(PUBLIC, "assets", "mod.jar");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
const VERSION = "1.0.0";
const SESSION_TTL = 30 * 24 * 60 * 60 * 1000;
const ADMIN_PASSWORD = process.env.SV_ADMIN_PASSWORD || "snoozy2026";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".jar": "application/java-archive",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8"
};

const SPA_ROUTES = new Set([
  "/", "/features", "/download", "/docs", "/changelog",
  "/community", "/account", "/admin", "/404"
]);

let adminSeeded = false;
let jarSize = 0;
let jarSha = "";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function defaults() {
  return {
    users: [],
    sessions: [],
    comments: [],
    stats: { downloads: 0, visits: 0, daily: {}, dailyDownloads: {} },
    createdAt: Date.now()
  };
}

function makeSalt() {
  return crypto.randomBytes(16).toString("hex");
}

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), salt, 64).toString("hex");
}

function verifyPassword(password, salt, expected) {
  try {
    const actual = Buffer.from(hashPassword(password, salt), "hex");
    const stored = Buffer.from(expected, "hex");
    return actual.length === stored.length && crypto.timingSafeEqual(actual, stored);
  } catch {
    return false;
  }
}

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    downloads: (user.downloads || []).length,
    downloadLog: (user.downloads || []).slice(-10).reverse()
  };
}

function saveDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_FILE);
}

function seedAdmin(db) {
  if (db.users.some((u) => u.role === "admin")) return;
  const salt = makeSalt();
  db.users.push({
    id: crypto.randomUUID(),
    username: "admin",
    email: "admin@snoozy.local",
    salt,
    pass: hashPassword(ADMIN_PASSWORD, salt),
    role: "admin",
    createdAt: Date.now(),
    downloads: []
  });
  adminSeeded = true;
}

function seedWelcome(db) {
  if (db.comments.length) return;
  const admin = db.users.find((u) => u.role === "admin");
  if (!admin) return;
  db.comments.push({
    id: crypto.randomUUID(),
    userId: admin.id,
    username: admin.username,
    text: "Добро пожаловать в SnoozyVisuals! Пишите отзывы, идеи и баг-репорты — всё читаю.",
    rating: 5,
    likes: [],
    createdAt: Date.now() - 1000 * 60 * 60 * 6
  });
}

function loadDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  let db;
  try {
    db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch {
    db = defaults();
  }
  db.users ||= [];
  db.sessions ||= [];
  db.comments ||= [];
  db.stats ||= defaults().stats;
  db.stats.daily ||= {};
  db.stats.dailyDownloads ||= {};
  db.stats.downloads ||= 0;
  db.stats.visits ||= 0;

  seedAdmin(db);
  seedWelcome(db);
  db.sessions = db.sessions.filter((s) => s.expiresAt > Date.now());
  saveDb(db);
  return db;
}

const db = loadDb();

try {
  jarSize = fs.statSync(JAR_FILE).size;
  jarSha = crypto.createHash("sha256").update(fs.readFileSync(JAR_FILE)).digest("hex");
} catch {
  jarSize = 0;
  jarSha = "файл не найден";
}

function siteStats() {
  const today = todayKey();
  const ratings = db.comments.map((c) => Number(c.rating) || 0).filter(Boolean);
  const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
  return {
    version: VERSION,
    downloads: db.stats.downloads,
    users: db.users.length,
    comments: db.comments.length,
    visits: db.stats.visits,
    visitsToday: db.stats.daily[today] || 0,
    downloadsToday: db.stats.dailyDownloads[today] || 0,
    avgRating: Math.round(avg * 10) / 10,
    size: jarSize,
    sha256: jarSha,
    online: db.sessions.filter((s) => s.lastSeen && s.lastSeen > Date.now() - 15 * 60 * 1000).length
  };
}

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) {
      try {
        out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
      } catch {
        out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
      }
    }
  }
  return out;
}

function createSession(user) {
  const token = crypto.randomBytes(32).toString("hex");
  db.sessions.push({
    token,
    userId: user.id,
    createdAt: Date.now(),
    lastSeen: Date.now(),
    expiresAt: Date.now() + SESSION_TTL
  });
  return token;
}

function currentUser(req) {
  const token = parseCookies(req).sv_session;
  if (!token) return null;
  const session = db.sessions.find((s) => s.token === token && s.expiresAt > Date.now());
  if (!session) return null;
  session.lastSeen = Date.now();
  return db.users.find((u) => u.id === session.userId) || null;
}

function sessionCookie(token, req) {
  const secure = isSecureRequest(req) ? "; Secure" : "";
  return `sv_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL / 1000)}${secure}`;
}

function clearCookie(req) {
  const secure = isSecureRequest(req) ? "; Secure" : "";
  return `sv_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

function isSecureRequest(req) {
  return process.env.SV_SECURE_COOKIE === "1" ||
    String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim() === "https";
}

function sendJson(res, status, data, headers = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers
  });
  res.end(body);
}

function sendError(res, status, message) {
  sendJson(res, status, { error: message });
}

function readBody(req, limit = 120000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("Слишком большой запрос"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("Некорректный JSON"));
      }
    });
    req.on("error", reject);
  });
}

const buckets = new Map();
function rateLimit(key, max, windowMs) {
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket || now > bucket.reset) {
    bucket = { count: 0, reset: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  return bucket.count <= max;
}

function clean(value, max) {
  return String(value == null ? "" : value)
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

function clientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (forwarded) return String(forwarded).split(",")[0].trim();
  return String(req.socket.remoteAddress || "local");
}

function publicComment(comment, me) {
  return {
    id: comment.id,
    username: comment.username,
    text: comment.text,
    rating: comment.rating,
    createdAt: comment.createdAt,
    likes: (comment.likes || []).length,
    liked: me ? (comment.likes || []).includes(me.id) : false,
    mine: me ? comment.userId === me.id : false,
    admin: comment.username === "admin"
  };
}

async function handleApi(req, res, url) {
  const pathname = url.pathname;
  const method = req.method;
  const me = currentUser(req);
  const ip = clientIp(req);

  if (pathname === "/api/health" && method === "GET") {
    return sendJson(res, 200, { ok: true, version: VERSION });
  }

  if (pathname === "/api/site" && method === "GET") {
    return sendJson(res, 200, { site: siteStats(), user: me ? publicUser(me) : null });
  }

  if (pathname === "/api/visit" && method === "POST") {
    const day = todayKey();
    db.stats.visits += 1;
    db.stats.daily[day] = (db.stats.daily[day] || 0) + 1;
    saveDb(db);
    return sendJson(res, 200, { site: siteStats() });
  }

  if (pathname === "/api/download" && method === "GET") {
    if (!fs.existsSync(JAR_FILE)) return sendError(res, 404, "Файл мода не найден");
    const day = todayKey();
    db.stats.downloads += 1;
    db.stats.dailyDownloads[day] = (db.stats.dailyDownloads[day] || 0) + 1;
    if (me) {
      me.downloads ||= [];
      me.downloads.push({ at: Date.now(), version: VERSION });
      if (me.downloads.length > 100) me.downloads = me.downloads.slice(-100);
    }
    saveDb(db);
    const stat = fs.statSync(JAR_FILE);
    res.writeHead(200, {
      "Content-Type": "application/java-archive",
      "Content-Length": stat.size,
      "Content-Disposition": 'attachment; filename="snoozyvisuals-1.0.0.jar"',
      "Cache-Control": "no-store"
    });
    fs.createReadStream(JAR_FILE).pipe(res);
    return;
  }

  if (pathname === "/api/auth/me" && method === "GET") {
    return sendJson(res, 200, { user: me ? publicUser(me) : null });
  }

  if (pathname === "/api/auth/register" && method === "POST") {
    if (!rateLimit(`reg:${ip}`, 10, 10 * 60 * 1000)) {
      return sendError(res, 429, "Слишком много попыток. Попробуй позже.");
    }
    const body = await readBody(req);
    const username = clean(body.username, 20);
    const email = clean(body.email, 120).toLowerCase();
    const password = String(body.password || "");
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      return sendError(res, 400, "Ник: 3–20 символов, латиница, цифры и _");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendError(res, 400, "Укажи нормальный e-mail");
    }
    if (password.length < 6) {
      return sendError(res, 400, "Пароль минимум 6 символов");
    }
    if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      return sendError(res, 409, "Этот ник уже занят");
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return sendError(res, 409, "Этот e-mail уже зарегистрирован");
    }
    const salt = makeSalt();
    const user = {
      id: crypto.randomUUID(),
      username,
      email,
      salt,
      pass: hashPassword(password, salt),
      role: "user",
      createdAt: Date.now(),
      downloads: []
    };
    db.users.push(user);
    const token = createSession(user);
    saveDb(db);
    return sendJson(res, 201, { user: publicUser(user) }, { "Set-Cookie": sessionCookie(token, req) });
  }

  if (pathname === "/api/auth/login" && method === "POST") {
    if (!rateLimit(`login:${ip}`, 20, 10 * 60 * 1000)) {
      return sendError(res, 429, "Слишком много попыток. Попробуй позже.");
    }
    const body = await readBody(req);
    const login = clean(body.login, 120).toLowerCase();
    const password = String(body.password || "");
    const user = db.users.find(
      (u) => u.username.toLowerCase() === login || u.email.toLowerCase() === login
    );
    if (!user || !verifyPassword(password, user.salt, user.pass)) {
      return sendError(res, 401, "Неверный ник/почта или пароль");
    }
    const token = createSession(user);
    saveDb(db);
    return sendJson(res, 200, { user: publicUser(user) }, { "Set-Cookie": sessionCookie(token, req) });
  }

  if (pathname === "/api/auth/logout" && method === "POST") {
    const token = parseCookies(req).sv_session;
    if (token) db.sessions = db.sessions.filter((s) => s.token !== token);
    saveDb(db);
    return sendJson(res, 200, { ok: true }, { "Set-Cookie": clearCookie(req) });
  }

  if (pathname === "/api/auth/password" && method === "POST") {
    if (!me) return sendError(res, 401, "Сначала войди");
    const body = await readBody(req);
    const current = String(body.currentPassword || "");
    const next = String(body.newPassword || "");
    if (!verifyPassword(current, me.salt, me.pass)) {
      return sendError(res, 400, "Текущий пароль неверный");
    }
    if (next.length < 6) return sendError(res, 400, "Новый пароль минимум 6 символов");
    me.salt = makeSalt();
    me.pass = hashPassword(next, me.salt);
    db.sessions = db.sessions.filter((s) => s.userId !== me.id);
    const token = createSession(me);
    saveDb(db);
    return sendJson(res, 200, { user: publicUser(me) }, { "Set-Cookie": sessionCookie(token, req) });
  }

  if (pathname === "/api/comments" && method === "GET") {
    const list = [...db.comments]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 100)
      .map((c) => publicComment(c, me));
    return sendJson(res, 200, { comments: list, site: siteStats() });
  }

  if (pathname === "/api/comments" && method === "POST") {
    if (!me) return sendError(res, 401, "Войди, чтобы оставить отзыв");
    if (!rateLimit(`comment:${ip}`, 8, 10 * 60 * 1000)) {
      return sendError(res, 429, "Слишком часто. Немного подожди.");
    }
    const body = await readBody(req);
    const text = clean(body.text, 500);
    const rating = Math.max(1, Math.min(5, Number(body.rating) || 0));
    if (text.length < 5) return sendError(res, 400, "Отзыв слишком короткий");
    if (!rating) return sendError(res, 400, "Поставь оценку от 1 до 5");
    const last = [...db.comments].reverse().find((c) => c.userId === me.id);
    if (last && Date.now() - last.createdAt < 30000) {
      return sendError(res, 429, "Подожди 30 секунд перед новым отзывом");
    }
    const comment = {
      id: crypto.randomUUID(),
      userId: me.id,
      username: me.username,
      text,
      rating,
      likes: [],
      createdAt: Date.now()
    };
    db.comments.push(comment);
    saveDb(db);
    return sendJson(res, 201, { comment: publicComment(comment, me), site: siteStats() });
  }

  const commentMatch = pathname.match(/^\/api\/comments\/([a-f0-9-]+)(\/like)?$/i);
  if (commentMatch) {
    const comment = db.comments.find((c) => c.id === commentMatch[1]);
    if (!comment) return sendError(res, 404, "Отзыв не найден");
    if (commentMatch[2] && method === "POST") {
      if (!me) return sendError(res, 401, "Войди, чтобы поставить лайк");
      comment.likes ||= [];
      const i = comment.likes.indexOf(me.id);
      if (i >= 0) comment.likes.splice(i, 1);
      else comment.likes.push(me.id);
      saveDb(db);
      return sendJson(res, 200, { comment: publicComment(comment, me) });
    }
    if (!commentMatch[2] && method === "DELETE") {
      if (!me) return sendError(res, 401, "Сначала войди");
      if (comment.userId !== me.id && me.role !== "admin") {
        return sendError(res, 403, "Можно удалять только свои отзывы");
      }
      db.comments = db.comments.filter((c) => c.id !== comment.id);
      saveDb(db);
      return sendJson(res, 200, { ok: true, site: siteStats() });
    }
  }

  if (pathname === "/api/admin/overview" && method === "GET") {
    if (!me) return sendError(res, 401, "Сначала войди");
    if (me.role !== "admin") return sendError(res, 403, "Нужны права администратора");
    const days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({
        day: key,
        visits: db.stats.daily[key] || 0,
        downloads: db.stats.dailyDownloads[key] || 0
      });
    }
    return sendJson(res, 200, {
      site: siteStats(),
      days,
      users: db.users
        .map((u) => ({ ...publicUser(u), comments: db.comments.filter((c) => c.userId === u.id).length }))
        .sort((a, b) => b.createdAt - a.createdAt),
      comments: [...db.comments]
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((c) => ({ ...publicComment(c, me), userId: c.userId }))
    });
  }

  const adminCommentMatch = pathname.match(/^\/api\/admin\/comments\/([a-f0-9-]+)$/i);
  if (adminCommentMatch && method === "DELETE") {
    if (!me || me.role !== "admin") return sendError(res, 403, "Нужны права администратора");
    db.comments = db.comments.filter((c) => c.id !== adminCommentMatch[1]);
    saveDb(db);
    return sendJson(res, 200, { ok: true, site: siteStats() });
  }

  const adminUserMatch = pathname.match(/^\/api\/admin\/users\/([a-f0-9-]+)$/i);
  if (adminUserMatch && method === "DELETE") {
    if (!me || me.role !== "admin") return sendError(res, 403, "Нужны права администратора");
    if (adminUserMatch[1] === me.id) return sendError(res, 400, "Нельзя удалить самого себя");
    const target = db.users.find((u) => u.id === adminUserMatch[1]);
    if (!target) return sendError(res, 404, "Пользователь не найден");
    if (target.role === "admin" && db.users.filter((u) => u.role === "admin").length <= 1) {
      return sendError(res, 400, "Нельзя удалить последнего администратора");
    }
    db.users = db.users.filter((u) => u.id !== target.id);
    db.sessions = db.sessions.filter((s) => s.userId !== target.id);
    db.comments = db.comments.filter((c) => c.userId !== target.id);
    saveDb(db);
    return sendJson(res, 200, { ok: true, site: siteStats() });
  }

  return sendError(res, 404, "API-метод не найден");
}

function serveFile(res, filePath, type, cache = "public, max-age=3600") {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return sendError(res, 404, "Файл не найден");
    res.writeHead(200, {
      "Content-Type": type || "application/octet-stream",
      "Content-Length": stat.size,
      "Cache-Control": cache
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

function serveStatic(req, res, url) {
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return sendError(res, 400, "Некорректный путь");
  }

  if (pathname === "/favicon.ico") {
    return serveFile(res, path.join(PUBLIC, "assets", "icon.png"), "image/png");
  }

  if (SPA_ROUTES.has(pathname) || !path.extname(pathname)) {
    return serveFile(res, path.join(PUBLIC, "index.html"), MIME[".html"], "no-cache");
  }

  const filePath = path.resolve(PUBLIC, "." + pathname);
  if (!filePath.startsWith(PUBLIC + path.sep)) {
    return sendError(res, 403, "Доступ запрещён");
  }
  const type = MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream";
  const cache = pathname.startsWith("/assets/") ? "public, max-age=86400" : "public, max-age=300";
  return serveFile(res, filePath, type, cache);
}

const server = http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  if (isSecureRequest(req)) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
  );

  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (url.pathname.startsWith("/api/")) {
    try {
      await handleApi(req, res, url);
    } catch (error) {
      if (!res.headersSent) {
        sendError(res, 500, error.message || "Внутренняя ошибка сервера");
      } else {
        res.destroy();
      }
    }
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendError(res, 405, "Метод не разрешён");
  }

  serveStatic(req, res, url);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`\nПорт ${PORT} занят. Закрой другой сервер или запусти с PORT=3001.\n`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log("");
  console.log("  SnoozyVisuals site");
  console.log(`  http://localhost:${PORT}`);
  console.log("");
  console.log(`  Версия мода: ${VERSION}`);
  console.log(`  Размер jar: ${(jarSize / 1024).toFixed(1)} KB`);
  if (adminSeeded) {
    console.log("");
    console.log("  Создан администратор:");
    console.log(`  логин: admin`);
    console.log(`  пароль: ${ADMIN_PASSWORD}`);
    console.log("  Смени пароль в личном кабинете после входа.");
  }
  console.log("");
  console.log("  Не закрывай это окно, пока пользуешься сайтом.");
  console.log("");
});
