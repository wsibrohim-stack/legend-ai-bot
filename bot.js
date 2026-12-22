/**
 * 🤖 LEGEND AI — Kunlik yordamchi Telegram bot (24/7)
 *
 * Lokal ishga tushirish:  npm run bot   (tokenlar .env faylida bo'lishi kerak)
 * Hosting (Render):       npm install && npm start
 *
 * Muhit o'zgaruvchilari:
 *   BOT_TOKEN        - Telegram bot tokeni (majburiy)
 *   BOT_PASSWORD     - botga kirish paroli (standart: aix_917)
 *   QWEN_API_KEY     - Alibaba DashScope (Qwen) API kaliti (sk-...)
 *   QWEN_MODEL       - Qwen modeli (standart: qwen-plus)
 *   QWEN_BASE_URL    - ixtiyoriy, OpenAI-mos endpoint
 *   PORT             - hosting beradigan port (health-check server uchun)
 */

import TelegramBot from 'node-telegram-bot-api';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ---------------------------------------------------------------------------
// .env faylini yuklash (lokal ishlatish uchun; mavjud env o'zgaruvchilarni bosmaydi)
// ---------------------------------------------------------------------------
function loadDotEnv(file) {
  try {
    if (!fs.existsSync(file)) return;
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!(key in process.env)) process.env[key] = value;
    }
  } catch (err) {
    console.error('.env faylini o\'qish xatosi:', err.message);
  }
}
loadDotEnv(path.join(__dirname, '.env'));

// ---------------------------------------------------------------------------
// Sozlamalar
// ---------------------------------------------------------------------------
const TOKEN = (process.env.BOT_TOKEN || '').trim();
const BOT_PASSWORD = process.env.BOT_PASSWORD || 'aix_917';
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 soat

const QWEN_API_KEY = (process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY || '').trim();
const QWEN_MODEL = (process.env.QWEN_MODEL || 'qwen-plus').trim();
const QWEN_BASE_URLS = process.env.QWEN_BASE_URL
  ? [process.env.QWEN_BASE_URL.trim().replace(/\/+$/, '')]
  : [
      'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
      'https://dashscope.aliyuncs.com/compatible-mode/v1',
    ];
// Qwen kaliti bo'lmaganda ishlatiladigan bepul zaxira AI xizmati
const FALLBACK_AI_URL = 'https://text.pollinations.ai/openai';
const FALLBACK_AI_MODEL = process.env.FALLBACK_AI_MODEL || 'openai-fast';

const DATA_FILE = path.join(__dirname, 'bot-data.json');

const SYSTEM_PROMPT =
  "Siz LEGEND AI — Telegram orqali ishlaydigan aqlli yordamchisiz. " +
  "Foydalanuvchiga asosan o'zbek tilida, qisqa, aniq va do'stona javob bering. " +
  "Agar foydalanuvchi boshqa tilda yozsa, o'sha tilda javob bering. " +
  "Matematik hisob-kitoblarni aniq bajaring va keraksiz uzun izohlardan qoching.";

// ---------------------------------------------------------------------------
// Holat (xotira + disk)
// ---------------------------------------------------------------------------
const users = {};
const todos = {};
const notes = {};
const reminders = {};
const gameSessions = {};
const aiHistory = {};
// Ertalabki xabar (digest) obunachilari: { [chatId]: { name, enabled, addedAt } }
const subscribers = {};
// Qaysi kuni qaysi slot yuborilgani: { [chatId]: { '05:00': 'YYYY-MM-DD', '07:00': 'YYYY-MM-DD' } }
const digestLog = {};
const DIGEST_SLOTS = ['05:00', '07:00'];

// Avtomatik sinxronlash uchun muhit o'zgaruvchilari:
//   RENDER_API_KEY + RENDER_SERVICE_ID -> obunachilarni Render env'iga yozadi
//   GH_STATE_TOKEN + GH_STATE_REPO (+ GH_STATE_PATH) -> holatni GitHub'dagi xususiy repo'ga saqlaydi
const RENDER_API_KEY = (process.env.RENDER_API_KEY || '').trim();
const RENDER_SERVICE_ID = (process.env.RENDER_SERVICE_ID || '').trim();
const GH_STATE_TOKEN = (process.env.GH_STATE_TOKEN || '').trim();
const GH_STATE_REPO = (process.env.GH_STATE_REPO || '').trim();
const GH_STATE_PATH = (process.env.GH_STATE_PATH || 'bot-data.json').trim();
const GH_STATE_BRANCH = (process.env.GH_STATE_BRANCH || '').trim();

function getDigestRecipients() {
  const recipients = new Map();
  for (const [chatId, sub] of Object.entries(subscribers)) {
    if (sub && sub.enabled !== false) recipients.set(chatId, sub.name || 'Foydalanuvchi');
  }
  return recipients;
}

function collectState() {
  return { todos, notes, reminders, subscribers, digestLog };
}

function applyState(raw) {
  for (const [name, store] of [
    ['todos', todos],
    ['notes', notes],
    ['reminders', reminders],
    ['subscribers', subscribers],
    ['digestLog', digestLog],
  ]) {
    const saved = raw && raw[name];
    if (saved && typeof saved === 'object') {
      for (const [chatId, value] of Object.entries(saved)) {
        if (value && typeof value === 'object') store[chatId] = value;
      }
    }
  }
}

// Render env'idagi DIGEST_CHAT_IDS / OWNER_NAME ni obunachilarga qo'shish
function seedSubscribersFromEnv() {
  const ids = (process.env.DIGEST_CHAT_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  for (const chatId of ids) {
    if (!subscribers[chatId]) {
      subscribers[chatId] = {
        name: process.env.OWNER_NAME || 'Foydalanuvchi',
        enabled: true,
        addedAt: Date.now(),
      };
    }
  }
}

let remoteStateSha = null;

function encodeBase64Utf8(text) {
  return Buffer.from(text, 'utf8').toString('base64');
}

function decodeBase64Utf8(b64) {
  return Buffer.from(String(b64).replace(/\n/g, ''), 'base64').toString('utf8');
}

async function fetchRemoteState() {
  if (!GH_STATE_TOKEN || !GH_STATE_REPO) return null;
  try {
    const url =
      `https://api.github.com/repos/${GH_STATE_REPO}/contents/${encodeURIComponent(GH_STATE_PATH)}` +
      (GH_STATE_BRANCH ? `?ref=${encodeURIComponent(GH_STATE_BRANCH)}` : '');
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${GH_STATE_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'legend-ai-bot',
      },
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 404) return {};
    if (!res.ok) {
      console.error('Masofaviy holatni o\'qish xatosi:', res.status);
      return null;
    }
    const json = await res.json();
    remoteStateSha = json.sha || null;
    return JSON.parse(decodeBase64Utf8(json.content || ''));
  } catch (err) {
    console.error('Masofaviy holatni o\'qish xatosi:', err.message);
    return null;
  }
}

async function saveRemoteState() {
  if (!GH_STATE_TOKEN || !GH_STATE_REPO) return;
  try {
    const body = {
      message: `Bot holati yangilandi (${new Date().toISOString()})`,
      content: encodeBase64Utf8(JSON.stringify(collectState(), null, 2)),
    };
    if (remoteStateSha) body.sha = remoteStateSha;
    if (GH_STATE_BRANCH) body.branch = GH_STATE_BRANCH;
    const res = await fetch(
      `https://api.github.com/repos/${GH_STATE_REPO}/contents/${encodeURIComponent(GH_STATE_PATH)}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${GH_STATE_TOKEN}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'User-Agent': 'legend-ai-bot',
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(20000),
      },
    );
    if (!res.ok) {
      console.error('Masofaviy holatni saqlash xatosi:', res.status, (await res.text()).slice(0, 200));
      return;
    }
    const json = await res.json();
    remoteStateSha = json?.content?.sha || remoteStateSha;
  } catch (err) {
    console.error('Masofaviy holatni saqlash xatosi:', err.message);
  }
}

export async function loadState() {
  let raw = null;
  const remote = await fetchRemoteState();
  if (remote) {
    raw = remote;
    console.log('☁️ Holat GitHub\'dagi xususiy repo\'dan yuklandi');
  } else {
    try {
      if (fs.existsSync(DATA_FILE)) raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (err) {
      console.error('Ma\'lumotlarni yuklash xatosi:', err.message);
    }
  }
  if (raw) applyState(raw);
  seedSubscribersFromEnv();
  console.log('💾 Saqlangan ma\'lumotlar yuklandi');
}

let saveTimer = null;
function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(collectState(), null, 2), 'utf8');
    } catch (err) {
      console.error('Ma\'lumotlarni saqlash xatosi:', err.message);
    }
    saveRemoteState();
  }, 800);
}

export async function saveStateNow() {
  clearTimeout(saveTimer);
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(collectState(), null, 2), 'utf8');
  } catch (err) {
    console.error('Ma\'lumotlarni saqlash xatosi:', err.message);
  }
  await saveRemoteState();
}

export const store = { todos, notes, reminders, subscribers, digestLog };

// Obunachilar ro'yxatini Render env'iga avtomatik yozish (qayta ishga tushganda yo'qolmasligi uchun)
let subscriberSyncTimer = null;
function scheduleSubscriberEnvSync() {
  if (!RENDER_API_KEY || !RENDER_SERVICE_ID) return;
  clearTimeout(subscriberSyncTimer);
  subscriberSyncTimer = setTimeout(() => {
    syncSubscribersToRender().catch((err) =>
      console.error('Render env sinxronlash xatosi:', err.message),
    );
  }, 1500);
}

async function syncSubscribersToRender() {
  if (!RENDER_API_KEY || !RENDER_SERVICE_ID) return;
  const headers = {
    Authorization: `Bearer ${RENDER_API_KEY}`,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  const base = `https://api.render.com/v1/services/${RENDER_SERVICE_ID}/env-vars`;
  const listRes = await fetch(`${base}?limit=100`, {
    headers,
    signal: AbortSignal.timeout(15000),
  });
  if (!listRes.ok) {
    console.error('Render env o\'qish xatosi:', listRes.status);
    return;
  }
  const list = await listRes.json();
  const vars = new Map();
  for (const item of list || []) {
    const ev = item.envVar || item;
    if (ev?.key) vars.set(ev.key, ev.value ?? '');
  }

  const enabledIds = Object.entries(subscribers)
    .filter(([, sub]) => sub && sub.enabled !== false)
    .map(([id]) => id);
  const nextIds = enabledIds.join(',');
  const firstName = Object.values(subscribers).find((s) => s && s.name)?.name || '';
  const prevIds = vars.get('DIGEST_CHAT_IDS') || '';
  const prevName = vars.get('OWNER_NAME') || '';

  // Faqat haqiqatan o'zgargan bo'lsa yozamiz (keraksiz qayta deploy bo'lmasligi uchun)
  if (prevIds === nextIds && (!firstName || prevName === firstName)) return;

  vars.set('DIGEST_CHAT_IDS', nextIds);
  if (firstName) vars.set('OWNER_NAME', firstName);
  const body = [...vars.entries()].map(([key, value]) => ({ key, value }));
  const putRes = await fetch(base, {
    method: 'PUT',
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  if (!putRes.ok) {
    console.error('Render env yangilash xatosi:', putRes.status, (await putRes.text()).slice(0, 200));
    return;
  }
  console.log(`🔁 Render env yangilandi: DIGEST_CHAT_IDS=${nextIds}`);
}

function getUser(chatId) {
  const key = String(chatId);
  if (!users[key]) {
    users[key] = {
      authenticated: false,
      sessionStart: null,
      loginAttempts: 0,
      waitingForPassword: false,
      waitingForNote: false,
      waitingForReminder: false,
      waitingForReminderTime: false,
      pendingReminder: null,
      waitingForCalc: false,
      waitingForTranslate: false,
      waitingForTranslateLang: false,
      pendingTranslate: null,
      waitingForAI: false,
    };
  }
  return users[key];
}

function isAuthenticated(chatId) {
  const user = getUser(chatId);
  if (!user.authenticated) return false;
  if (Date.now() - user.sessionStart > SESSION_DURATION) {
    user.authenticated = false;
    return false;
  }
  return true;
}

function resetWaitingStates(user) {
  user.waitingForAI = false;
  user.waitingForNote = false;
  user.waitingForReminder = false;
  user.waitingForReminderTime = false;
  user.pendingReminder = null;
  user.waitingForCalc = false;
  user.waitingForTranslate = false;
  user.waitingForTranslateLang = false;
  user.pendingTranslate = null;
}

// ---------------------------------------------------------------------------
// Yordamchi funksiyalar
// ---------------------------------------------------------------------------
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function truncate(text, max = 3900) {
  const str = String(text ?? '');
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + '…';
}

function formatTime() {
  try {
    return new Intl.DateTimeFormat('uz-UZ', {
      timeZone: 'Asia/Tashkent',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    }).format(new Date());
  } catch {
    return new Date().toLocaleString();
  }
}

function tashkentParts(date = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts = {};
  for (const p of fmt.formatToParts(date)) parts[p.type] = p.value;
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

// ---------------------------------------------------------------------------
// Bot obyekti va xabar yuborish
// ---------------------------------------------------------------------------
let bot = null;
let healthServer = null;

async function sendMessage(chatId, text, options = {}) {
  const payload = { parse_mode: 'HTML', ...options };
  try {
    return await bot.sendMessage(chatId, text, payload);
  } catch (err) {
    console.error('sendMessage xatosi:', err.message);
    try {
      const plain = String(text).replace(/<[^>]+>/g, '');
      return await bot.sendMessage(chatId, plain, { ...options, parse_mode: undefined });
    } catch (err2) {
      console.error('sendMessage (oddiy) xatosi:', err2.message);
      return null;
    }
  }
}

function command(regex, handler) {
  bot.onText(regex, (msg, match) => {
    Promise.resolve(handler(msg, match)).catch((err) => {
      console.error(`Buyruq xatosi (${regex}):`, err);
    });
  });
}

// ---------------------------------------------------------------------------
// HTTP / AI yordamchilari
// ---------------------------------------------------------------------------
async function postJson(url, headers, body, timeoutMs = 45000) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // matn javob
  }
  return { ok: res.ok, status: res.status, json, text };
}

async function callQwen(messages) {
  if (!QWEN_API_KEY) return null;
  for (const base of QWEN_BASE_URLS) {
    try {
      const r = await postJson(
        `${base}/chat/completions`,
        { Authorization: `Bearer ${QWEN_API_KEY}` },
        { model: QWEN_MODEL, messages, temperature: 0.7 },
      );
      const content = r.json?.choices?.[0]?.message?.content;
      if (r.ok && typeof content === 'string' && content.trim()) return content.trim();
      console.error(`Qwen API xatosi (${base}): ${r.status} ${String(r.text).slice(0, 200)}`);
    } catch (err) {
      console.error(`Qwen API bilan bog'lanish xatosi (${base}): ${err.message}`);
    }
  }
  return null;
}

async function callFallbackAI(messages) {
  try {
    const r = await postJson(
      FALLBACK_AI_URL,
      {},
      { model: FALLBACK_AI_MODEL, messages },
      60000,
    );
    const content = r.json?.choices?.[0]?.message?.content;
    if (r.ok && typeof content === 'string' && content.trim()) return content.trim();
    console.error('Zaxira AI xatosi:', r.status, String(r.text).slice(0, 200));
  } catch (err) {
    console.error("Zaxira AI bilan bog'lanish xatosi:", err.message);
  }
  return null;
}

async function callAI(messages) {
  if (QWEN_API_KEY) {
    const qwen = await callQwen(messages);
    if (qwen) return qwen;
  }
  return callFallbackAI(messages);
}

async function getAIResponse(chatId, text) {
  if (!aiHistory[chatId]) aiHistory[chatId] = [];
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...aiHistory[chatId].slice(-12),
    { role: 'user', content: text },
  ];
  const reply = await callAI(messages);
  if (!reply) return null;

  aiHistory[chatId].push(
    { role: 'user', content: text },
    { role: 'assistant', content: reply },
  );
  if (aiHistory[chatId].length > 20) aiHistory[chatId] = aiHistory[chatId].slice(-20);
  return reply;
}

async function sendAIAnswer(chatId, text) {
  await sendMessage(chatId, "🤔 O'ylayapman...");
  const reply = await getAIResponse(chatId, text);
  if (!reply) {
    const hint = QWEN_API_KEY ? '' : '\n\nℹ️ Qwen API kaliti (QWEN_API_KEY) hali sozlanmagan.';
    await sendMessage(
      chatId,
      `❌ AI xizmatiga ulanib bo'lmadi. Birozdan so'ng qayta urinib ko'ring.${hint}`,
    );
    return;
  }
  await sendMessage(chatId, `🤖 <b>AI javobi:</b>\n\n${escapeHtml(truncate(reply))}`);
}

// ---------------------------------------------------------------------------
// Kalkulyator (xavfsiz parser, eval'siz)
// ---------------------------------------------------------------------------
export function evaluateExpression(input) {
  const expr = String(input ?? '').replace(/\s+/g, '');
  if (!expr || expr.length > 120) throw new Error("Noto'g'ri ifoda");
  if (!/^[0-9+\-*/%().]+$/.test(expr)) throw new Error("Noto'g'ri belgilar");

  let i = 0;
  const peek = () => expr[i];

  function parseExpression() {
    let value = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = expr[i++];
      const rhs = parseTerm();
      value = op === '+' ? value + rhs : value - rhs;
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = expr[i++];
      const rhs = parseFactor();
      if ((op === '/' || op === '%') && rhs === 0) throw new Error("Nolga bo'lish mumkin emas");
      value = op === '*' ? value * rhs : op === '/' ? value / rhs : value % rhs;
    }
    return value;
  }

  function parseFactor() {
    if (peek() === '+') {
      i++;
      return parseFactor();
    }
    if (peek() === '-') {
      i++;
      return -parseFactor();
    }
    if (peek() === '(') {
      i++;
      const value = parseExpression();
      if (peek() !== ')') throw new Error('Qavs yopilmagan');
      i++;
      return value;
    }
    const start = i;
    while (i < expr.length && /[0-9.]/.test(expr[i])) i++;
    if (start === i) throw new Error("Noto'g'ri ifoda");
    const num = Number(expr.slice(start, i));
    if (!Number.isFinite(num)) throw new Error("Noto'g'ri son");
    return num;
  }

  const result = parseExpression();
  if (i !== expr.length) throw new Error("Noto'g'ri ifoda");
  if (!Number.isFinite(result)) throw new Error('Natija cheksiz');
  return Math.round(result * 1e10) / 1e10;
}

// ---------------------------------------------------------------------------
// Ob-havo (wttr.in; ishlamasa taxminiy ma'lumot)
// ---------------------------------------------------------------------------
const CITY_ALIASES = {
  toshkent: 'Tashkent',
  tashkent: 'Tashkent',
  samarqand: 'Samarkand',
  samarkand: 'Samarkand',
  buxoro: 'Bukhara',
  buxara: 'Bukhara',
  xorazm: 'Khiva',
  urganch: 'Urgench',
  fargona: "Fergana",
  "farg'ona": 'Fergana',
  andijon: 'Andijan',
  namangan: 'Namangan',
  nukus: 'Nukus',
  qarshi: 'Qarshi',
  termiz: 'Termez',
  jizzax: 'Jizzakh',
  guliston: 'Guliston',
  navoiy: 'Navoi',
  navoi: 'Navoi',
};

const MOCK_WEATHER = {
  tashkent: { temp: 28, condition: '☀️ Quyoshli', humidity: 35 },
  samarkand: { temp: 26, condition: '⛅ Qisman bulutli', humidity: 40 },
  bukhara: { temp: 32, condition: '☀️ Quyoshli', humidity: 25 },
  nukus: { temp: 30, condition: '🌤 Ochiq', humidity: 30 },
  fergana: { temp: 27, condition: '⛅ Qisman bulutli', humidity: 45 },
  andijan: { temp: 26, condition: '🌤 Ochiq', humidity: 42 },
  namangan: { temp: 27, condition: '☀️ Quyoshli', humidity: 38 },
  khiva: { temp: 31, condition: '☀️ Quyoshli', humidity: 28 },
  urgench: { temp: 31, condition: '☀️ Quyoshli', humidity: 28 },
};

export function weatherDescUz(code, fallback = '') {
  if (code === 113) return '☀️ Quyoshli';
  if ([116].includes(code)) return '⛅ Qisman bulutli';
  if ([119, 122].includes(code)) return '☁️ Bulutli';
  if ([143, 248, 260].includes(code)) return '🌫 Tumanli';
  if ([200, 386, 389, 392, 395].includes(code)) return '⛈ Momaqaldiroq';
  if ([227, 230, 323, 326, 329, 332, 335, 338, 368, 371].includes(code)) return '❄️ Qorli';
  if ([179, 182, 185, 281, 284, 311, 314, 317, 320, 350, 362, 365, 374, 377].includes(code)) return '🌧 Muzli yomg\'ir';
  if ([176, 263, 266, 293, 296, 299, 302, 305, 308, 353, 356, 359].includes(code)) return '🌧 Yomg\'irli';
  return fallback || '🌤 Ochiq';
}

async function fetchWeatherData(city) {
  const key = String(city).toLowerCase().trim();
  const queryCity = CITY_ALIASES[key] || city;
  try {
    const res = await fetch(
      `https://wttr.in/${encodeURIComponent(queryCity)}?format=j1`,
      { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'curl/8.0' } },
    );
    if (res.ok) {
      const data = await res.json();
      if (data?.current_condition?.[0]) return data;
    }
  } catch (err) {
    console.error('Ob-havo xatosi:', err.message);
  }
  return null;
}

async function getWeather(city) {
  const data = await fetchWeatherData(city);
  const cur = data?.current_condition?.[0];
  if (!cur) return null;
  return {
    temp: Number(cur.temp_C),
    feels: Number(cur.FeelsLikeC),
    humidity: Number(cur.humidity),
    wind: Number(cur.windspeedKmph),
    condition: weatherDescUz(Number(cur.weatherCode), cur.weatherDesc?.[0]?.value || ''),
    real: true,
  };
}

// wttr.in javobidan bugungi kun uchun batafsil ma'lumot ajratib olish
export function summarizeWeatherDay(data) {
  const cur = data?.current_condition?.[0];
  const day = data?.weather?.[0];
  if (!cur) return null;
  const hourly = Array.isArray(day?.hourly) ? day.hourly : [];
  const maxOf = (list, key) =>
    list.reduce((max, h) => Math.max(max, Number(h?.[key]) || 0), 0);
  const morning = hourly.filter((h) => {
    const t = Number(h.time);
    return t >= 300 && t <= 900;
  });
  const midday = hourly.find((h) => Number(h.time) === 1200) || hourly[0] || null;

  return {
    temp: Number(cur.temp_C),
    feels: Number(cur.FeelsLikeC),
    humidity: Number(cur.humidity),
    wind: Number(cur.windspeedKmph),
    condition: weatherDescUz(Number(cur.weatherCode), cur.weatherDesc?.[0]?.value || ''),
    min: day ? Number(day.mintempC) : null,
    max: day ? Number(day.maxtempC) : null,
    rain: maxOf(hourly, 'chanceofrain'),
    snow: maxOf(hourly, 'chanceofsnow'),
    thunder: maxOf(hourly, 'chanceofthunder'),
    morningRain: maxOf(morning, 'chanceofrain'),
    morningSnow: maxOf(morning, 'chanceofsnow'),
    middayCondition: midday
      ? weatherDescUz(Number(midday.weatherCode), midday.weatherDesc?.[0]?.value || '')
      : null,
    approximate: false,
  };
}

export function formatWeatherDetails(weather, city = 'Toshkent') {
  if (!weather) {
    const mock = MOCK_WEATHER.tashkent;
    return [
      `🌤 <b>${escapeHtml(city)} shahri ob-havosi</b>`,
      `🌡 Hozir: ${mock.temp}°C`,
      `${mock.condition}`,
      `💧 Namlik: ${mock.humidity}%`,
      `🌧 Yomg'ir ehtimoli: ma'lumot yo'q`,
      `⚠️ Ob-havo xizmatiga ulanib bo'lmadi (ma'lumot taxminiy)`,
    ].join('\n');
  }

  const lines = [`🌤 <b>${escapeHtml(city)} shahri ob-havosi</b>`];
  lines.push(`🌡 Hozir: <b>${weather.temp}°C</b> (his qilinadi: ${weather.feels}°C)`);
  if (Number.isFinite(weather.max) && Number.isFinite(weather.min)) {
    lines.push(`📅 Bugun: kunduzi ${weather.max}°C, kechasi ${weather.min}°C`);
  }
  const condition =
    weather.middayCondition && weather.middayCondition !== weather.condition
      ? `${weather.condition} (kunduzi: ${weather.middayCondition})`
      : weather.condition;
  lines.push(`☁️ Holat: ${escapeHtml(condition)}`);
  lines.push(`🌧 Yomg'ir ehtimoli: <b>${weather.rain}%</b> (ertalab: ${weather.morningRain}%)`);
  if (weather.snow > 0 || weather.morningSnow > 0) {
    lines.push(`❄️ Qor ehtimoli: <b>${weather.snow}%</b> (ertalab: ${weather.morningSnow}%)`);
  }
  if (weather.thunder > 0) lines.push(`⛈ Momaqaldiroq ehtimoli: ${weather.thunder}%`);
  lines.push(`💧 Namlik: ${weather.humidity}%`);
  lines.push(`💨 Shamol: ${weather.wind} km/soat`);
  if (weather.approximate) lines.push(`⚠️ Ma'lumot taxminiy`);
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Tarjimon
// ---------------------------------------------------------------------------
const translations = {
  salom: { en: 'hello', ru: 'привет' },
  rahmat: { en: 'thank you', ru: 'спасибо' },
  ha: { en: 'yes', ru: 'да' },
  yoq: { en: 'no', ru: 'нет' },
  xayr: { en: 'goodbye', ru: 'до свидания' },
  iltimos: { en: 'please', ru: 'пожалуйста' },
  kechirasiz: { en: 'sorry', ru: 'извините' },
  hello: { uz: 'salom', ru: 'привет' },
  'thank you': { uz: 'rahmat', ru: 'спасибо' },
  yes: { uz: 'ha', ru: 'да' },
  no: { uz: 'yoq', ru: 'нет' },
  goodbye: { uz: 'xayr', ru: 'до свидания' },
  please: { uz: 'iltimos', ru: 'пожалуйста' },
  sorry: { uz: 'kechirasiz', ru: 'извините' },
  привет: { uz: 'salom', en: 'hello' },
  спасибо: { uz: 'rahmat', en: 'thank you' },
  да: { uz: 'ha', en: 'yes' },
  нет: { uz: 'yoq', en: 'no' },
  'до свидания': { uz: 'xayr', en: 'goodbye' },
  пожалуйста: { uz: 'iltimos', en: 'please' },
  извините: { uz: 'kechirasiz', en: 'sorry' },
};
const LANG_NAMES = { uz: "O'zbekcha", en: 'Inglizcha', ru: 'Ruscha' };

async function translateText(text, lang) {
  const entry = translations[String(text).toLowerCase().trim()];
  if (entry && entry[lang]) return entry[lang];

  const reply = await callAI([
    {
      role: 'system',
      content:
        "Siz professional tarjimonsiz. Faqat tarjima natijasini yozing, izoh yoki qo'shimcha so'z qo'shmang.",
    },
    {
      role: 'user',
      content: `Quyidagi matnni ${LANG_NAMES[lang]} tiliga tarjima qiling:\n\n${text}`,
    },
  ]);
  return reply || null;
}

// ---------------------------------------------------------------------------
// Motivatsion iqtiboslar
// ---------------------------------------------------------------------------
const quotes = [
  { text: 'Har bir katta muvaffaqiyat kichik qadamlardan boshlanadi.', author: "Dono so'z" },
  { text: 'Bugungi harakatingiz ertangi natijangizdir.', author: 'Anonim' },
  { text: "Qiyinchiliklar - bu o'sish imkoniyatidir.", author: 'Anonim' },
  { text: 'Orzuingiz uchun kurashing, u sizni kutmoqda.', author: "Dono so'z" },
  { text: "Har kuni bir oz yaxshiroq bo'lishga harakat qiling.", author: 'Anonim' },
  { text: 'Muvaffaqiyat - bu tayyorlanish va imkoniyatning uchrashuvidir.', author: 'Seneca' },
  { text: "Eng katta to'siq - bu o'zingizning qo'rquvingiz.", author: 'Anonim' },
  { text: 'Bugun qilingan ish ertaga qilingan ishdan yaxshiroq.', author: 'Benjamin Franklin' },
  { text: 'Bilim - bu kuch, lekin amaliyot - bu kalit.', author: 'Anonim' },
  { text: 'Har bir xato - bu yangi saboq.', author: "Dono so'z" },
  { text: "Sabr qiling, mehnat qiling, natija albatta bo'ladi.", author: 'Anonim' },
  { text: "Hayotda eng muhimi - to'xtamaslikdir.", author: 'Confucius' },
  { text: "O'zingizga ishoning, boshqa hamma narsadan muhimroq.", author: 'Anonim' },
  { text: "Yaxshi odamlar yaxshi ishlar qiladi, yaxshi ishlar yaxshi odamlarni yaratadi.", author: "Dono so'z" },
  { text: "Qilgan ishingiz sizning shaxsiyatingizdir.", author: 'Anonim' },
];

function randomQuote() {
  return quotes[crypto.randomInt(quotes.length)];
}

// ---------------------------------------------------------------------------
// Ertalabki xabar (har kuni 05:00 va 07:00, Toshkent vaqti)
// ---------------------------------------------------------------------------
function formatUzDate(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('uz-UZ', {
      timeZone: 'Asia/Tashkent',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Tashkent',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(date);
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }
}

export function formatDigest({ name, dateStr, weather, remindersList = [], todoList = [] }) {
  const lines = [];
  lines.push(`🌅 <b>Xayrli tong, ${escapeHtml(name || 'Foydalanuvchi')}!</b>`);
  lines.push(`📅 ${escapeHtml(dateStr)}`);
  lines.push('');
  lines.push(formatWeatherDetails(weather, 'Toshkent'));
  lines.push('');

  if (remindersList.length > 0) {
    lines.push(`⏰ <b>Bugungi eslatmalar (${remindersList.length} ta):</b>`);
    for (const r of remindersList) {
      lines.push(`• <b>${escapeHtml(r.time)}</b> — ${escapeHtml(r.text)}`);
    }
  } else {
    lines.push("⏰ <b>Bugungi eslatmalar:</b> yo'q");
  }
  lines.push('');

  const pending = todoList.filter((t) => t && !t.done);
  if (pending.length > 0) {
    lines.push(`📋 <b>Eng muhim vazifalar (${pending.length} ta):</b>`);
    pending.slice(0, 15).forEach((t, i) => {
      lines.push(`${i + 1}. ${escapeHtml(t.text)}`);
    });
    if (pending.length > 15) lines.push(`… va yana ${pending.length - 15} ta vazifa`);
  } else {
    lines.push("📋 <b>Eng muhim vazifalar:</b> hozircha yo'q");
    lines.push("➕ Qo'shish uchun: <code>/todo vazifa matni</code>");
  }
  lines.push('');
  lines.push('💪 Yaxshi va samarali kun tilayman!');
  return lines.join('\n');
}

async function buildDailyDigest(chatId) {
  const data = await fetchWeatherData('Tashkent');
  const weather = summarizeWeatherDay(data);
  const remindersList = (reminders[chatId] || [])
    .slice()
    .sort((a, b) => String(a.time).localeCompare(String(b.time)));
  return formatDigest({
    name: subscribers[chatId]?.name || process.env.OWNER_NAME || 'Foydalanuvchi',
    dateStr: formatUzDate(new Date()),
    weather,
    remindersList,
    todoList: todos[chatId] || [],
  });
}

// ---------------------------------------------------------------------------
// Xush kelibsiz xabari
// ---------------------------------------------------------------------------
async function sendWelcomeMessage(chatId, firstName) {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tashkent',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(new Date()),
  );
  let greeting = 'Xayrli kecha';
  let emoji = '🌙';
  if (hour >= 5 && hour < 12) {
    greeting = 'Xayrli tong';
    emoji = '🌅';
  } else if (hour >= 12 && hour < 17) {
    greeting = 'Xayrli kun';
    emoji = '☀️';
  } else if (hour >= 17 && hour < 21) {
    greeting = 'Xayrli kech';
    emoji = '🌆';
  }

  const q = randomQuote();
  const message = `
${emoji} <b>${greeting}, ${escapeHtml(firstName)}!</b>

Men LEGEND AI — sizning kunlik yordamchingizman. Sizga quyidagi masalalarda yordam bera olaman:

📋 <b>Asosiy buyruqlar:</b>
• /ai - AI bilan suhbat
• /help - Barcha buyruqlar
• /time - Hozirgi vaqt
• /weather - Ob-havo
• /quote - Motivatsion iqtibos
• /todo - Vazifalar ro'yxati
• /note - Eslatma yozish
• /reminder - Eslatma qo'yish
• /calc - Kalkulyator
• /translate - Tarjimon
• /password - Parol yaratish
• /digest - Ertalabki xabarni hoziroq ko'rish
• /game - O'yin
• /stats - Statistika
• /logout - Chiqish

🌅 <b>Har kuni ertalab soat 05:00 va 07:00 da</b> Toshkent ob-havosi, bugungi eslatmalar va muhim vazifalaringiz haqida xabar yuboraman.

💡 <b>Bugungi iqtibos:</b>
"${escapeHtml(q.text)}"
— ${escapeHtml(q.author)}

💬 Shunchaki savolingizni yozsangiz ham, AI javob beradi! 🚀
  `;

  await sendMessage(chatId, message.trim());
}

// ---------------------------------------------------------------------------
// Buyruqlar va xabarlar
// ---------------------------------------------------------------------------
function registerHandlers() {
  // /start
  command(/^\/start(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    const user = getUser(chatId);

    if (isAuthenticated(chatId)) {
      await sendWelcomeMessage(chatId, msg.from?.first_name || 'Foydalanuvchi');
      return;
    }

    user.waitingForPassword = true;
    user.loginAttempts = 0;

    await sendMessage(
      chatId,
      `
🔐 <b>LEGEND AI</b>

Bu botga kirish uchun parol kerak.

🔑 Parolni kiriting:
      `.trim(),
    );
  });

  // Parol va erkin matnli xabarlar
  bot.on('message', async (msg) => {
    try {
      const chatId = String(msg.chat.id);
      const text = typeof msg.text === 'string' ? msg.text.trim() : '';
      if (!text) return;

      const user = getUser(chatId);
      const isCommand = text.startsWith('/');

      // Parol kiritish rejimi
      if (user.waitingForPassword && !isCommand) {
        if (text === BOT_PASSWORD) {
          user.authenticated = true;
          user.sessionStart = Date.now();
          user.waitingForPassword = false;
          user.loginAttempts = 0;

          // Ertalabki xabar obunachisiga qo'shamiz (05:00 va 07:00)
          const existing = subscribers[chatId];
          subscribers[chatId] = {
            name: msg.from?.first_name || existing?.name || 'Foydalanuvchi',
            enabled: existing ? existing.enabled !== false : true,
            addedAt: existing?.addedAt || Date.now(),
          };
          saveState();
          scheduleSubscriberEnvSync();
          console.log(
            `👤 Obunachi qo'shildi: chat=${chatId}, name=${subscribers[chatId].name}`,
          );

          await sendMessage(
            chatId,
            `
✅ <b>Muvaffaqiyatli!</b>

Parol to'g'ri. Botga xush kelibsiz! 🎉

Buyruqlar ro'yxati uchun /help yuboring.
            `.trim(),
          );
          await sendWelcomeMessage(chatId, msg.from?.first_name || 'Foydalanuvchi');
        } else {
          user.loginAttempts++;
          if (user.loginAttempts >= 3) {
            user.waitingForPassword = false;
            await sendMessage(
              chatId,
              `
❌ <b>Kirish rad etildi</b>

3 marta noto'g'ri parol kiritildi.

Qayta urinish uchun /start yuboring.
              `.trim(),
            );
          } else {
            await sendMessage(
              chatId,
              `❌ Noto'g'ri parol!\n\nQolgan urinishlar: ${3 - user.loginAttempts}\n\n🔑 Qayta parol kiriting:`,
            );
          }
        }
        return;
      }

      // Buyruqlar alohida handlerlarda ko'rib chiqiladi
      if (isCommand) return;

      // Autentifikatsiya tekshiruvi
      if (!isAuthenticated(chatId)) {
        await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
        return;
      }

      // AI suhbat rejimi (/ai dan keyin)
      if (user.waitingForAI) {
        user.waitingForAI = false;
        await sendAIAnswer(chatId, text);
        return;
      }

      // Eslatma matni kiritish rejimi
      if (user.waitingForNote) {
        user.waitingForNote = false;
        if (!notes[chatId]) notes[chatId] = [];
        notes[chatId].push({ text, date: formatTime(), id: Date.now() });
        saveState();

        await sendMessage(
          chatId,
          `
✅ <b>Eslatma saqlandi!</b>

📝 ${escapeHtml(text)}

Barcha eslatmalarni ko'rish uchun /notes yuboring.
          `.trim(),
        );
        return;
      }

      // Eslatma vaqti kiritish rejimi
      if (user.waitingForReminderTime) {
        const timeMatch = text.match(/^(\d{1,2}):(\d{2})$/);
        const hours = timeMatch ? Number(timeMatch[1]) : NaN;
        const minutes = timeMatch ? Number(timeMatch[2]) : NaN;
        if (timeMatch && hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
          if (!reminders[chatId]) reminders[chatId] = [];
          const reminderText = user.pendingReminder || 'Eslatma';
          const time = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
          reminders[chatId].push({
            text: reminderText,
            time,
            id: Date.now(),
            lastFired: null,
          });
          saveState();
          user.waitingForReminderTime = false;
          user.pendingReminder = null;

          await sendMessage(
            chatId,
            `
✅ <b>Eslatma qo'shildi!</b>

📝 ${escapeHtml(reminderText)}
⏰ Soat: ${time}

Barcha eslatmalarni ko'rish uchun /reminders yuboring.
            `.trim(),
          );
        } else {
          await sendMessage(
            chatId,
            "❌ Vaqtni to'g'ri formatda kiriting (masalan: 14:30). Bekor qilish uchun /cancel yuboring.",
          );
        }
        return;
      }

      // Eslatma matni kiritish rejimi (/reminder dan keyin)
      if (user.waitingForReminder) {
        user.pendingReminder = text;
        user.waitingForReminder = false;
        user.waitingForReminderTime = true;
        await sendMessage(chatId, '⏰ Eslatma uchun vaqtni kiriting (masalan: 14:30):');
        return;
      }

      // Kalkulyator rejimi
      if (user.waitingForCalc) {
        user.waitingForCalc = false;
        try {
          const result = evaluateExpression(text);
          await sendMessage(
            chatId,
            `
🧮 <b>Hisoblash natijasi:</b>

📝 ${escapeHtml(text)} = <b>${escapeHtml(result)}</b>
            `.trim(),
          );
        } catch (err) {
          await sendMessage(
            chatId,
            `❌ Xato: ${escapeHtml(err.message)}.\n\nMasalan: 2+2, 10*5, 100/4`,
          );
        }
        return;
      }

      // Tarjimon: til tanlash
      if (user.waitingForTranslateLang) {
        const lang = text.toLowerCase();
        if (['uz', 'en', 'ru'].includes(lang)) {
          user.pendingTranslate = { lang };
          user.waitingForTranslateLang = false;
          user.waitingForTranslate = true;
          await sendMessage(
            chatId,
            `✅ ${LANG_NAMES[lang]} tiliga tarjima qilish uchun so'z yoki matn yuboring:`,
          );
        } else {
          await sendMessage(chatId, "❌ Noto'g'ri til! Iltimos, uz, en yoki ru kiriting.");
        }
        return;
      }

      // Tarjimon: matn tarjimasi
      if (user.waitingForTranslate) {
        const targetLang = user.pendingTranslate?.lang || 'en';
        user.waitingForTranslate = false;
        user.pendingTranslate = null;

        await sendMessage(chatId, '🔄 Tarjima qilinmoqda...');
        const translated = await translateText(text, targetLang);
        if (translated) {
          await sendMessage(
            chatId,
            `
🌍 <b>Tarjima:</b>

📝 ${escapeHtml(text)}
➡️ ${LANG_NAMES[targetLang]}: <b>${escapeHtml(translated)}</b>
            `.trim(),
          );
        } else {
          await sendMessage(
            chatId,
            "❌ Kechirasiz, tarjima qilib bo'lmadi. Birozdan so'ng qayta urinib ko'ring.",
          );
        }
        return;
      }

      // O'yin rejimi
      if (gameSessions[chatId]) {
        const guess = Number(text);
        if (!Number.isInteger(guess)) {
          await sendMessage(chatId, '❌ Iltimos, butun raqam kiriting!');
          return;
        }
        gameSessions[chatId].attempts++;
        const target = gameSessions[chatId].target;
        const attempts = gameSessions[chatId].attempts;

        if (guess === target) {
          await sendMessage(
            chatId,
            `
🎉 <b>Tabriklaymiz!</b>

Siz raqamni topdingiz: <b>${target}</b>
🔄 Urinishlar soni: ${attempts}

${attempts <= 3 ? '🏆 Ajoyib!' : attempts <= 7 ? '⭐ Yaxshi!' : '💪 Keyingi safar omad!'}

Yangi o'yin uchun /game yuboring.
            `.trim(),
          );
          delete gameSessions[chatId];
        } else if (guess < target) {
          await sendMessage(chatId, `📈 Ko'proq! (${attempts}-urinish)`);
        } else {
          await sendMessage(chatId, `📉 Kamroq! (${attempts}-urinish)`);
        }
        return;
      }

      // Oddiy xabar — to'g'ridan-to'g'ri AI ga
      await sendAIAnswer(chatId, text);
    } catch (err) {
      console.error('Xabar qayta ishlash xatosi:', err);
    }
  });

  // /ai [savol]
  command(/^\/ai(?:@\w+)?(?:\s+([\s\S]+))?$/, async (msg, match) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const user = getUser(chatId);
    const question = (match?.[1] || '').trim();

    if (question) {
      user.waitingForAI = false;
      await sendAIAnswer(chatId, question);
    } else {
      user.waitingForAI = true;
      await sendMessage(
        chatId,
        `
🤖 <b>AI suhbat rejimi</b>

Endi menga savolingizni yuboring. Men sizga yordam berishga harakat qilaman.

To'xtatish uchun /cancel yuboring.
        `.trim(),
      );
    }
  });

  // /cancel
  command(/^\/cancel(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    const user = getUser(chatId);
    resetWaitingStates(user);
    await sendMessage(chatId, '✅ Bekor qilindi.');
  });

  // /help
  command(/^\/help(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }

    const helpMessage = `
📚 <b>Yordam - Barcha buyruqlar</b>

🤖 <b>AI:</b>
• /ai &lt;savol&gt; - AI bilan suhbat (shunchaki xabar yozsangiz ham bo'ladi)
• /cancel - Joriy rejimni bekor qilish

⏰ <b>Vaqt va ob-havo:</b>
• /time - Hozirgi vaqt
• /weather &lt;shahar&gt; - Ob-havo
• /quote - Motivatsion iqtibos

📝 <b>Vazifalar va eslatmalar:</b>
• /todo - Vazifalar ro'yxati
• /todo &lt;matn&gt; - Vazifa qo'shish
• /done &lt;raqam&gt; - Vazifani bajarilgan deb belgilash
• /del &lt;raqam&gt; - Vazifani o'chirish
• /note - Eslatma yozish
• /notes - Barcha eslatmalar
• /reminder - Eslatma qo'yish
• /reminders - Barcha eslatmalar
• /digest - Ertalabki xabar (on/off: /digest on | /digest off)

🧮 <b>Hisoblash va tarjima:</b>
• /calc - Kalkulyator
• /translate - Tarjimon (uz/en/ru)
• /password - Parol yaratish

🎲 <b>Qiziqarli:</b>
• /random - Tasodifiy son
• /game - Raqamni topish o'yini

📊 <b>Boshqa:</b>
• /stats - Bot statistikasi
• /logout - Chiqish

💡 Maslahat: /ai buyrug'i bilan AI dan yordam oling!
    `.trim();

    await sendMessage(chatId, helpMessage);
  });

  // /time
  command(/^\/time(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    await sendMessage(
      chatId,
      `🕐 <b>Hozirgi vaqt:</b>\n\n${escapeHtml(formatTime())}\n\n🌍 Vaqt zonasi: Asia/Tashkent`,
    );
  });

  // /weather [shahar]
  command(/^\/weather(?:@\w+)?(?:\s+([\s\S]+))?$/, async (msg, match) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const city = (match?.[1] || 'Toshkent').trim();
    const weather = await getWeather(city);

    if (weather) {
      await sendMessage(
        chatId,
        `
🌤 <b>Ob-havo: ${escapeHtml(city)}</b>

🌡 Harorat: ${weather.temp}°C${Number.isFinite(weather.feels) ? ` (his qilinadi: ${weather.feels}°C)` : ''}
${escapeHtml(weather.condition)}
💧 Namlik: ${weather.humidity}%
💨 Shamol: ${weather.wind} km/soat
        `.trim(),
      );
      return;
    }

    // Zaxira: taxminiy ma'lumot
    const key = city.toLowerCase().trim();
    const alias = (CITY_ALIASES[key] || key).toLowerCase();
    let fallback = MOCK_WEATHER[alias];
    if (!fallback) {
      const conditions = ['☀️ Quyoshli', '⛅ Qisman bulutli', "🌧 Yomg'irli", '🌤 Ochiq', '☁️ Bulutli'];
      fallback = {
        temp: crypto.randomInt(15, 35),
        condition: conditions[crypto.randomInt(conditions.length)],
        humidity: crypto.randomInt(30, 70),
      };
    }
    await sendMessage(
      chatId,
      `
🌤 <b>Ob-havo: ${escapeHtml(city)}</b>

🌡 Harorat: ${fallback.temp}°C
${fallback.condition}
💧 Namlik: ${fallback.humidity}%
💨 Shamol: 5 m/s

⚠️ Ma'lumot taxminiy (ob-havo xizmatiga ulanib bo'lmadi)
      `.trim(),
    );
  });

  // /quote
  command(/^\/quote(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const q = randomQuote();
    await sendMessage(
      chatId,
      `
💭 <b>Kunlik iqtibos</b>

"${escapeHtml(q.text)}"

— <i>${escapeHtml(q.author)}</i>
      `.trim(),
    );
  });

  // /todo [matn]
  command(/^\/todo(?:@\w+)?(?:\s+([\s\S]+))?$/, async (msg, match) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }

    const task = (match?.[1] || '').trim();
    if (task) {
      if (!todos[chatId]) todos[chatId] = [];
      todos[chatId].push({ text: task, done: false, id: Date.now() });
      saveState();
      await sendMessage(
        chatId,
        `
✅ <b>Vazifa qo'shildi!</b>

📝 ${escapeHtml(task)}

Barcha vazifalarni ko'rish uchun /todo yuboring.
        `.trim(),
      );
      return;
    }

    if (!todos[chatId] || todos[chatId].length === 0) {
      await sendMessage(
        chatId,
        `
📋 <b>Vazifalar ro'yxati</b>

Hozircha vazifalar yo'q.

Vazifa qo'shish uchun: <code>/todo vazifa matni</code>
        `.trim(),
      );
      return;
    }

    const todoList = todos[chatId]
      .map((t, i) => `${t.done ? '✅' : '⬜'} ${i + 1}. ${escapeHtml(t.text)}`)
      .join('\n');

    await sendMessage(
      chatId,
      `
📋 <b>Vazifalar ro'yxati (${todos[chatId].length} ta):</b>

${todoList}

✏️ Yangi vazifa: <code>/todo vazifa matni</code>
      `.trim(),
    );
  });

  // /note [matn]
  command(/^\/note(?:@\w+)?(?:\s+([\s\S]+))?$/, async (msg, match) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const user = getUser(chatId);
    const noteText = (match?.[1] || '').trim();

    if (noteText) {
      if (!notes[chatId]) notes[chatId] = [];
      notes[chatId].push({ text: noteText, date: formatTime(), id: Date.now() });
      saveState();
      await sendMessage(
        chatId,
        `
✅ <b>Eslatma saqlandi!</b>

📝 ${escapeHtml(noteText)}
📅 ${escapeHtml(formatTime())}
        `.trim(),
      );
    } else {
      user.waitingForNote = true;
      await sendMessage(chatId, '📝 Eslatma matnini yozing:');
    }
  });

  // /notes
  command(/^\/notes(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    if (!notes[chatId] || notes[chatId].length === 0) {
      await sendMessage(chatId, "📝 Hozircha eslatmalar yo'q. /note buyrug'i orqali qo'shing.");
      return;
    }
    const noteList = notes[chatId]
      .map((n, i) => `${i + 1}. ${escapeHtml(n.text)}\n   📅 ${escapeHtml(n.date)}`)
      .join('\n\n');
    await sendMessage(
      chatId,
      `
📝 <b>Barcha eslatmalar (${notes[chatId].length} ta):</b>

${noteList}
      `.trim(),
    );
  });

  // /reminder [matn]
  command(/^\/reminder(?:@\w+)?(?:\s+([\s\S]+))?$/, async (msg, match) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const user = getUser(chatId);
    const reminderText = (match?.[1] || '').trim();

    if (reminderText) {
      user.pendingReminder = reminderText;
      user.waitingForReminderTime = true;
      await sendMessage(chatId, '⏰ Eslatma uchun vaqtni kiriting (masalan: 14:30):');
    } else {
      user.waitingForReminder = true;
      await sendMessage(chatId, '📝 Eslatma matnini yozing:');
    }
  });

  // /reminders
  command(/^\/reminders(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    if (!reminders[chatId] || reminders[chatId].length === 0) {
      await sendMessage(chatId, "⏰ Hozircha eslatmalar yo'q. /reminder buyrug'i orqali qo'shing.");
      return;
    }
    const reminderList = reminders[chatId]
      .map((r, i) => `${i + 1}. ${escapeHtml(r.text)}\n   ⏰ Soat: ${escapeHtml(r.time)}`)
      .join('\n\n');
    await sendMessage(
      chatId,
      `
⏰ <b>Barcha eslatmalar (${reminders[chatId].length} ta):</b>

${reminderList}
      `.trim(),
    );
  });

  // /done <raqam> - vazifani bajarilgan deb belgilash
  command(/^\/done(?:@\w+)?(?:\s+(\d+))?$/, async (msg, match) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const list = todos[chatId] || [];
    const index = Number(match?.[1]) - 1;
    if (!match?.[1] || !Number.isInteger(index) || index < 0 || index >= list.length) {
      await sendMessage(chatId, "❌ Vazifa raqamini to'g'ri kiriting. Ro'yxat: /todo");
      return;
    }
    list[index].done = true;
    saveState();
    await sendMessage(chatId, `✅ Bajarildi: <b>${escapeHtml(list[index].text)}</b>`);
  });

  // /del <raqam> - vazifani o'chirish
  command(/^\/del(?:@\w+)?(?:\s+(\d+))?$/, async (msg, match) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const list = todos[chatId] || [];
    const index = Number(match?.[1]) - 1;
    if (!match?.[1] || !Number.isInteger(index) || index < 0 || index >= list.length) {
      await sendMessage(chatId, "❌ Vazifa raqamini to'g'ri kiriting. Ro'yxat: /todo");
      return;
    }
    const [removed] = list.splice(index, 1);
    saveState();
    await sendMessage(chatId, `🗑 O'chirildi: <b>${escapeHtml(removed.text)}</b>`);
  });

  // /digest - ertalabki xabar (hozir ko'rish / on / off)
  command(/^\/digest(?:@\w+)?(?:\s+(\S+))?$/, async (msg, match) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const arg = String(match?.[1] || '').toLowerCase().trim();
    const sub =
      subscribers[chatId] ||
      (subscribers[chatId] = {
        name: msg.from?.first_name || 'Foydalanuvchi',
        enabled: true,
        addedAt: Date.now(),
      });

    if (arg === 'off' || arg === "o'chir" || arg === 'ochir') {
      sub.enabled = false;
      saveState();
      scheduleSubscriberEnvSync();
      await sendMessage(chatId, "🔕 Ertalabki xabar o'chirildi. Qayta yoqish: /digest on");
      return;
    }
    if (arg === 'on' || arg === 'yoq') {
      sub.enabled = true;
      saveState();
      scheduleSubscriberEnvSync();
      await sendMessage(
        chatId,
        '🔔 Ertalabki xabar yoqildi. Har kuni soat 05:00 va 07:00 da (Toshkent vaqti) yuboriladi.',
      );
      return;
    }

    saveState();
    await sendMessage(chatId, '🌅 Hozirgi kun uchun ertalabki xabar:');
    const text = await buildDailyDigest(chatId);
    await sendMessage(chatId, text);
  });

  // /calc [ifoda]
  command(/^\/calc(?:@\w+)?(?:\s+([\s\S]+))?$/, async (msg, match) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const user = getUser(chatId);
    const expression = (match?.[1] || '').trim();

    if (expression) {
      try {
        const result = evaluateExpression(expression);
        await sendMessage(
          chatId,
          `
🧮 <b>Hisoblash natijasi:</b>

📝 ${escapeHtml(expression)} = <b>${escapeHtml(result)}</b>
          `.trim(),
        );
      } catch (err) {
        await sendMessage(chatId, `❌ Xato: ${escapeHtml(err.message)}.`);
      }
    } else {
      user.waitingForCalc = true;
      await sendMessage(
        chatId,
        "🧮 Kalkulyator rejimi.\n\nMatematik ifodani yozing (masalan: 2+2, 10*5, 100/4)",
      );
    }
  });

  // /translate
  command(/^\/translate(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const user = getUser(chatId);
    user.waitingForTranslateLang = true;
    await sendMessage(
      chatId,
      `
🌍 <b>Tarjimon</b>

Qaysi tilga tarjima qilmoqchisiz?

• uz - O'zbekcha
• en - Inglizcha
• ru - Ruscha

Til kodini yozing:
      `.trim(),
    );
  });

  // /random
  command(/^\/random(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const randomNum = crypto.randomInt(1, 101);
    await sendMessage(chatId, `🎲 Tasodifiy son: <b>${randomNum}</b>`);
  });

  // /password
  command(/^\/password(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 16; i++) password += chars[crypto.randomInt(chars.length)];

    await sendMessage(
      chatId,
      `
🔐 <b>Tasodifiy parol:</b>

<code>${escapeHtml(password)}</code>

📏 Uzunlik: 16 belgi
💪 Kuchli parol
      `.trim(),
    );
  });

  // /game
  command(/^\/game(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    gameSessions[chatId] = { target: crypto.randomInt(1, 101), attempts: 0 };
    await sendMessage(
      chatId,
      `
🎮 <b>Raqamni topish o'yini!</b>

Men 1 dan 100 gacha raqam o'yladim. Uni topishga harakat qiling!

Har safar sizga "ko'proq" yoki "kamroq" deb javob beraman.

Raqamni yozing: 👇
      `.trim(),
    );
  });

  // /stats
  command(/^\/stats(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    if (!isAuthenticated(chatId)) {
      await sendMessage(chatId, "🔐 Avval /start buyrug'ini yuboring va parolni kiriting.");
      return;
    }
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);

    const statsMsg = `
📊 <b>Bot Statistikasi</b>

⏱ Ishlash vaqti: ${hours}s ${minutes}d ${seconds}sek
📦 Node.js: ${process.version}
💾 Xotira: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB
🤖 AI rejimi: ${QWEN_API_KEY ? `Qwen (${escapeHtml(QWEN_MODEL)})` : 'Zaxira AI xizmati'}

📋 Vazifalar: ${todos[chatId]?.length || 0} ta
📝 Eslatmalar: ${notes[chatId]?.length || 0} ta
⏰ Eslatmalar: ${reminders[chatId]?.length || 0} ta
    `.trim();

    await sendMessage(chatId, statsMsg);
  });

  // /logout
  command(/^\/logout(?:@\w+)?$/, async (msg) => {
    const chatId = String(msg.chat.id);
    const user = getUser(chatId);
    user.authenticated = false;
    user.sessionStart = null;
    user.waitingForPassword = false;
    resetWaitingStates(user);
    await sendMessage(
      chatId,
      `
👋 <b>Chiqdingiz</b>

Botdan chiqdingiz. Qayta kirish uchun /start yuboring.
      `.trim(),
    );
  });
}

// ---------------------------------------------------------------------------
// Eslatmalarni tekshirish (har 20 soniyada)
// ---------------------------------------------------------------------------
function startReminderLoop() {
  const check = async () => {
    const now = tashkentParts();

    // 1) Oddiy eslatmalar (har kuni belgilangan vaqtda)
    for (const [chatId, list] of Object.entries(reminders)) {
      if (!Array.isArray(list)) continue;
      for (const reminder of list) {
        if (reminder.time === now.time && reminder.lastFired !== now.date) {
          reminder.lastFired = now.date;
          saveState();
          await sendMessage(
            chatId,
            `⏰ <b>Eslatma!</b>\n\n📝 ${escapeHtml(reminder.text)}\n🕐 ${reminder.time}`,
          );
        }
      }
    }

    // 2) Ertalabki xabar: har kuni 05:00 va 07:00 (Toshkent vaqti)
    if (DIGEST_SLOTS.includes(now.time)) {
      for (const chatId of getDigestRecipients().keys()) {
        if (!digestLog[chatId]) digestLog[chatId] = {};
        if (digestLog[chatId][now.time] === now.date) continue;

        // Ikki marta yubormaslik uchun avval belgilab qo'yamiz
        digestLog[chatId][now.time] = now.date;
        saveState();

        try {
          const text = await buildDailyDigest(chatId);
          await sendMessage(chatId, text);
          console.log(`🌅 Ertalabki xabar yuborildi: chat=${chatId}, slot=${now.time}`);
        } catch (err) {
          console.error('Ertalabki xabar yuborish xatosi:', err);
        }
      }
    }
  };

  setInterval(() => {
    check().catch((err) => console.error('Eslatma tekshiruvi xatosi:', err));
  }, 20000);
}

// ---------------------------------------------------------------------------
// Health-check server (Render Web Service uchun)
// ---------------------------------------------------------------------------
function startHealthServer() {
  const port = process.env.PORT;
  if (!port) return;

  healthServer = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('LEGEND AI bot ishlayapti');
  });

  healthServer.on('error', (err) => {
    console.error('Health server xatosi:', err.message);
  });

  healthServer.listen(Number(port), '0.0.0.0', () => {
    console.log(`🌐 Health server ${port}-portda ishlayapti`);
  });
}

// ---------------------------------------------------------------------------
// Botni ishga tushirish
// ---------------------------------------------------------------------------
async function registerBotCommands() {
  try {
    await bot.setMyCommands([
      { command: 'start', description: 'Botni ishga tushirish' },
      { command: 'ai', description: 'AI bilan suhbatlashish' },
      { command: 'help', description: 'Barcha buyruqlar' },
      { command: 'time', description: 'Hozirgi vaqt' },
      { command: 'weather', description: 'Ob-havo' },
      { command: 'quote', description: 'Motivatsion iqtibos' },
      { command: 'todo', description: 'Vazifalar' },
      { command: 'note', description: 'Eslatma yozish' },
      { command: 'notes', description: 'Eslatmalar ro\'yxati' },
      { command: 'reminder', description: 'Eslatma qo\'yish' },
      { command: 'reminders', description: 'Eslatmalar ro\'yxati' },
      { command: 'digest', description: 'Ertalabki xabar (ob-havo, eslatmalar, vazifalar)' },
      { command: 'calc', description: 'Kalkulyator' },
      { command: 'translate', description: 'Tarjimon' },
      { command: 'game', description: 'Raqamni topish o\'yini' },
      { command: 'stats', description: 'Statistika' },
      { command: 'logout', description: 'Chiqish' },
    ]);
  } catch (err) {
    console.error('setMyCommands xatosi:', err.message);
  }
}

async function main() {
  if (!TOKEN) {
    console.error('❌ BOT_TOKEN topilmadi! .env fayliga yoki hosting muhitiga BOT_TOKEN kiriting.');
    process.exit(1);
  }

  await loadState();

  bot = new TelegramBot(TOKEN, {
    polling: {
      interval: 300,
      autoStart: true,
      params: { timeout: 10 },
    },
  });

  bot.on('polling_error', (error) => {
    console.error('⚠️ Polling xatosi:', error.code || '', error.message);
  });

  bot.on('webhook_error', (error) => {
    console.error('⚠️ Webhook xatosi:', error.message);
  });

  registerHandlers();
  startReminderLoop();
  startHealthServer();

  try {
    const me = await bot.getMe();
    console.log(`🤖 Bot ishga tushdi: @${me.username} (${me.first_name})`);
  } catch (err) {
    console.error('❌ Bot tokenini tekshirib bo\'lmadi:', err.message);
  }

  await registerBotCommands();

  console.log('🔐 Parol himoyasi faol');
  console.log(QWEN_API_KEY ? `🌐 AI: Qwen (${QWEN_MODEL})` : '🌐 AI: zaxira xizmati (QWEN_API_KEY berilmagan)');
  console.log('⏰ 24/7 ishlash rejimi faol');
  console.log('✅ Bot tayyor va ishlashga tayyor!');
}

process.on('uncaughtException', (error) => {
  console.error('❌ Kutilmagan xatolik:', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('❌ Promise xatosi:', reason);
});

process.on('SIGINT', () => {
  console.log('\n🛑 Bot to\'xtatildi.');
  try {
    bot?.stopPolling();
  } catch {
    // e'tiborsiz
  }
  healthServer?.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Bot to\'xtatildi (SIGTERM).');
  try {
    bot?.stopPolling();
  } catch {
    // e'tiborsiz
  }
  healthServer?.close();
  process.exit(0);
});

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  main().catch((err) => {
    console.error('❌ Botni ishga tushirish xatosi:', err);
    process.exit(1);
  });
}

export { tashkentParts };
