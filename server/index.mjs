/**
 * Обработчик заявок ПРАКТИКИ. Отдельное приложение, деплоится в Coolify
 * вторым — рядом со статическим сайтом (см. .claude/skills/deploy).
 *
 * Node 22, без зависимостей: встроенный http и глобальный fetch.
 * Все секреты — только из process.env. В логи не попадают ни токен,
 * ни персональные данные; клиент не видит внутренних ошибок.
 */
import { createServer } from 'node:http';

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const ORIGIN = process.env.ALLOWED_ORIGIN;
const PORT = Number(process.env.PORT ?? 3000);

const missing = [
  !TOKEN && 'TELEGRAM_BOT_TOKEN',
  !CHAT_ID && 'TELEGRAM_CHAT_ID',
  !ORIGIN && 'ALLOWED_ORIGIN',
].filter(Boolean);
if (missing.length) {
  console.error(`Не заданы переменные окружения: ${missing.join(', ')}`);
  process.exit(1);
}

const MAX_BODY_BYTES = 8 * 1024;
const MIN_FILL_MS = 2000; // форма, заполненная быстрее, — бот
const NAME_MAX = 100;
const COMMENT_MAX = 500;
const LOSSES_MAX = 700; // отмеченные пункты чек-листа, текстом через «; »

/* Ограничение частоты по IP: в памяти, окно 10 минут */
const RATE_WINDOW_MS = 10 * 60_000;
const RATE_MAX = 5;
const hits = new Map(); // ip -> { count, windowStart }

setInterval(() => {
  const now = Date.now();
  for (const [ip, h] of hits) {
    if (now - h.windowStart > RATE_WINDOW_MS) hits.delete(ip);
  }
}, RATE_WINDOW_MS).unref();

function rateLimited(ip) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.windowStart > RATE_WINDOW_MS) {
    hits.set(ip, { count: 1, windowStart: now });
    return false;
  }
  h.count += 1;
  return h.count > RATE_MAX;
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length) return fwd.split(',')[0].trim();
  return req.socket.remoteAddress ?? 'unknown';
}

function send(res, status, body, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

/** Читает тело. При превышении лимита прекращает чтение — соединение
 *  закрывается после того, как клиенту ушёл ответ 413. */
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        req.removeAllListeners('data');
        req.pause();
        reject(new Error('too_large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

/** null, если заявка невалидна по формату (не бот, а мусор на входе). */
function validate(payload) {
  if (typeof payload !== 'object' || payload === null) return null;

  const name = String(payload.name ?? '').trim();
  if (name.length < 2 || name.length > NAME_MAX) return null;

  const phoneRaw = String(payload.phone ?? '').trim();
  const phone = phoneRaw.replace(/[\s()\-]/g, '');
  if (!/^\+?\d{10,15}$/.test(phone)) return null;

  const comment = String(payload.comment ?? '').trim().slice(0, COMMENT_MAX);
  const losses = String(payload.losses ?? '').trim().slice(0, LOSSES_MAX);

  return { name, phone, comment, losses };
}

/** Бот-сигналы: отвечаем 200 и молча ничего не отправляем. */
function isBot(payload) {
  if (String(payload?.honeypot ?? '').length > 0) return true;
  const ts = Number(payload?.ts);
  if (!Number.isFinite(ts) || ts < MIN_FILL_MS) return true;
  return false;
}

async function deliver({ name, phone, comment, losses }) {
  const text = [
    'Заявка с ПРАКТИКИ',
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    comment ? `Комментарий: ${comment}` : null,
    // Пункты чек-листа приходят строкой через «; » — разворачиваем в список
    losses ? `Узнали у себя:\n— ${losses.split('; ').join('\n— ')}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: CHAT_ID, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`telegram_status_${res.status}`);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    send(res, 200, { ok: true });
    return;
  }

  if (url.pathname !== '/api/lead') {
    send(res, 404, { ok: false });
    return;
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders());
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    send(res, 405, { ok: false }, corsHeaders());
    return;
  }

  // Браузерные запросы приходят с Origin; чужой источник отсекаем сразу
  const origin = req.headers.origin;
  if (origin && origin !== ORIGIN) {
    send(res, 403, { ok: false }, corsHeaders());
    return;
  }

  if (rateLimited(clientIp(req))) {
    send(res, 429, { ok: false }, corsHeaders());
    return;
  }

  let payload;
  try {
    payload = JSON.parse(await readBody(req));
  } catch (e) {
    const tooLarge = e instanceof Error && e.message === 'too_large';
    send(res, tooLarge ? 413 : 400, { ok: false }, { ...corsHeaders(), Connection: 'close' });
    if (tooLarge) res.once('finish', () => req.destroy());
    return;
  }

  if (isBot(payload)) {
    send(res, 200, { ok: true }, corsHeaders());
    return;
  }

  const lead = validate(payload);
  if (!lead) {
    send(res, 422, { ok: false }, corsHeaders());
    return;
  }

  try {
    await deliver(lead);
    console.log('lead delivered');
    send(res, 200, { ok: true }, corsHeaders());
  } catch (e) {
    // Ни персональных данных, ни токена — только класс ошибки
    console.error('delivery failed:', e instanceof Error ? e.message : 'unknown');
    send(res, 502, { ok: false }, corsHeaders());
  }
});

server.listen(PORT, () => {
  console.log(`lead server on :${PORT}`);
});
