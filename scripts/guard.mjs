#!/usr/bin/env node
/**
 * Гейт проекта ПРАКТИКА.
 *
 * Запускается перед коммитом и перед деплоем. Работает независимо от того,
 * что решила модель в конкретной сессии — обычный скрипт, обычный exit code.
 *
 *   node scripts/guard.mjs          проверить исходники
 *   node scripts/guard.mjs --dist   плюс проверить собранный dist
 *
 * Ненулевой код выхода = не пропускать дальше.
 */

import { readdir, readFile, stat } from 'node:fs/promises';
import { join, extname, relative, sep } from 'node:path';

const ROOT = process.cwd();
const CHECK_DIST = process.argv.includes('--dist');

/* Бюджет ловит смену категории (фреймворк, библиотека, возврат к бандлу),
   а не байты — см. .claude/skills/perf-guard. Запас от текущих ~7 КБ
   намеренный: микроэкономия ради последних байтов читаемость не окупает. */
const JS_BUDGET_BYTES = 12 * 1024;

// Папки, которые не сканируем вообще
const SKIP_DIRS = new Set([
  'node_modules', '.git', '.astro', 'dist', 'public/fonts',
  'reference', 'design-system', '.claude',
]);

// Файлы, где сырые цвета разрешены по делу
const COLOR_ALLOWLIST = [
  'src/styles/tokens.css',   // здесь цвета и определяются
  'src/layouts/Layout.astro', // meta theme-color: var() в мета-тег не подставить
];

const problems = [];
const notes = [];

/* ---------------------------------------------------------------- секреты */

const SECRET_PATTERNS = [
  {
    name: 'токен Telegram-бота',
    re: /\b\d{8,10}:[A-Za-z0-9_-]{35}\b/,
    why: 'Токен бота. В статике его увидит любой, кто откроет исходник.',
  },
  {
    name: 'присвоение токена',
    re: /\b(BOT_TOKEN|TELEGRAM_TOKEN|TELEGRAM_BOT_TOKEN|CHAT_ID|TELEGRAM_CHAT_ID)\s*[:=]\s*['"`][^'"`\s]{6,}/i,
    why: 'Значение секрета прописано в коде. Должно приходить из окружения сервера.',
  },
  {
    name: 'ключ OpenAI/Anthropic',
    re: /\b(sk-[A-Za-z0-9_-]{20,}|sk-ant-[A-Za-z0-9_-]{20,})\b/,
    why: 'Ключ доступа к API в коде.',
  },
  {
    name: 'обращение к api.telegram.org из клиента',
    re: /api\.telegram\.org/,
    why: 'Клиент не должен обращаться к Telegram напрямую — только через свой сервер.',
    clientOnly: true,
  },
];

/* ------------------------------------------------------------------ цвета */

// #fff, #ffffff, rgb(...), hsl(...) — всё, что не через var()
const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\(/;

/* ----------------------------------------------------------------- обход */

async function walk(dir, out = []) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const full = join(dir, e.name);
    const rel = relative(ROOT, full).split(sep).join('/');
    if (SKIP_DIRS.has(e.name) || SKIP_DIRS.has(rel)) continue;
    if (e.isDirectory()) await walk(full, out);
    else out.push(full);
  }
  return out;
}

const isClientFile = (rel) =>
  rel.startsWith('src/') || rel.startsWith('public/');

const SCAN_EXT = new Set([
  '.astro', '.ts', '.js', '.mjs', '.tsx', '.jsx',
  '.css', '.html', '.json', '.md', '.svelte', '.vue',
]);

/* ---------------------------------------------------------------- проверки */

async function checkSources() {
  const files = await walk(ROOT);

  for (const file of files) {
    const rel = relative(ROOT, file).split(sep).join('/');
    if (!SCAN_EXT.has(extname(file))) continue;

    let text;
    try {
      text = await readFile(file, 'utf8');
    } catch {
      continue;
    }
    const lines = text.split('\n');

    // --- секреты: ищем во всём репозитории
    for (const pat of SECRET_PATTERNS) {
      if (pat.clientOnly && !isClientFile(rel)) continue;
      lines.forEach((line, i) => {
        if (line.trimStart().startsWith('//')) return;
        if (pat.re.test(line)) {
          problems.push(`СЕКРЕТ  ${rel}:${i + 1}\n        ${pat.name}. ${pat.why}`);
        }
      });
    }

    // --- сырые цвета: только в клиентских стилях и разметке
    if (
      isClientFile(rel) &&
      !COLOR_ALLOWLIST.includes(rel) &&
      ['.astro', '.css', '.ts', '.js'].includes(extname(file))
    ) {
      lines.forEach((line, i) => {
        if (line.includes('var(--')) return;
        if (COLOR_RE.test(line)) {
          problems.push(
            `ЦВЕТ    ${rel}:${i + 1}\n        Сырой цвет вместо var(--…). Токены — единственный источник правды.`
          );
        }
      });
    }
  }

  // --- .env не должен быть в индексе git
  const files2 = files.map((f) => relative(ROOT, f).split(sep).join('/'));
  for (const f of files2) {
    if (/(^|\/)\.env(\.|$)/.test(f) && !f.endsWith('.example')) {
      problems.push(
        `СЕКРЕТ  ${f}\n        Файл с переменными окружения лежит в проекте. Добавьте в .gitignore.`
      );
    }
  }
}

async function checkDist() {
  const distDir = join(ROOT, 'dist');
  try {
    await stat(distDir);
  } catch {
    problems.push('СБОРКА  Нет папки dist. Сначала npm run build.');
    return;
  }

  const files = [];
  const walkDist = async (dir) => {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const full = join(dir, e.name);
      if (e.isDirectory()) await walkDist(full);
      else files.push(full);
    }
  };
  await walkDist(distDir);

  // --- секреты в собранных файлах: последняя линия обороны
  for (const file of files) {
    if (!['.html', '.js', '.css', '.json'].includes(extname(file))) continue;
    const rel = relative(ROOT, file).split(sep).join('/');
    const text = await readFile(file, 'utf8');
    for (const pat of SECRET_PATTERNS) {
      if (pat.re.test(text)) {
        problems.push(
          `СЕКРЕТ  ${rel}\n        ${pat.name} попал в собранный файл. Деплоить нельзя.`
        );
      }
    }
  }

  // --- бюджет JS: и отдельные файлы, и инлайн-скрипты
  let jsBytes = 0;
  for (const file of files) {
    if (extname(file) === '.js') jsBytes += (await stat(file)).size;
    if (extname(file) === '.html') {
      const html = await readFile(file, 'utf8');
      for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
        if (/type=["']application\/(ld\+json|json)["']/i.test(m[0])) continue;
        jsBytes += Buffer.byteLength(m[1], 'utf8');
      }
    }
  }
  const kb = (jsBytes / 1024).toFixed(2);
  if (jsBytes > JS_BUDGET_BYTES) {
    problems.push(
      `БЮДЖЕТ  JS ${kb} КБ при лимите ${JS_BUDGET_BYTES / 1024} КБ.\n        Либо сокращайте, либо осознанно поднимайте лимит в scripts/guard.mjs.`
    );
  } else {
    notes.push(`JS ${kb} КБ из ${JS_BUDGET_BYTES / 1024} КБ`);
  }
}

/* -------------------------------------------------------------------- run */

await checkSources();
if (CHECK_DIST) await checkDist();

if (problems.length) {
  console.error('\n  ГЕЙТ НЕ ПРОЙДЕН\n');
  for (const p of problems) console.error('  ' + p + '\n');
  console.error(`  Проблем: ${problems.length}\n`);
  process.exit(1);
}

console.log('\n  Гейт пройден' + (notes.length ? ' · ' + notes.join(' · ') : '') + '\n');
