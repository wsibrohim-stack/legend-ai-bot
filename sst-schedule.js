/**
 * SST-101 dars jadvali bilan ishlash (AI yordamchi uchun).
 *
 * Jadval manbasi — @sst_jadval_bot ning GitHub `data` tarmog'idagi
 * schedule.json (EduPage har 5 daqiqada yangilab turadi). Bot jadvalni
 * 5 daqiqa keshda saqlaydi, so'ng qaytadan o'qiydi.
 *
 * AI promptiga jadval FAQAT savol jadvalga aloqador bo'lsa qo'shiladi:
 *   «Ertaga qaysi darslarim bor?» -> faqat ertangi kunning jadvali
 *   «Bugun …», «Indin …», «Dushanba …» -> faqat o'sha kun
 *   «Hafta jadvali» -> butun hafta
 * Boshqa umumiy savollarda jadval qo'shilmaydi (token tejaladi).
 */

const SCHEDULE_URL = (
  process.env.SST_SCHEDULE_URL ||
  'https://raw.githubusercontent.com/wsibrohim-stack/sst-jadval-bot/data/schedule.json'
).trim();
const SCHEDULE_TTL_MS = 5 * 60 * 1000;

export const DAY_KEYS = ['dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba', 'yakshanba'];
export const DAY_TITLES = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
const MONTHS_UZ = [
  'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
  'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr',
];

const pad2 = (n) => String(n).padStart(2, '0');

// ---------------------------------------------------------------------------
// Toshkent vaqti (UTC+5, yozgi vaqt yo'q)
// ---------------------------------------------------------------------------
export function tashkentNow(date = new Date()) {
  const d = new Date(date.getTime() + 5 * 3600 * 1000);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const weekday = (d.getUTCDay() + 6) % 7; // 0 = dushanba ... 6 = yakshanba
  const hour = d.getUTCHours();
  const minute = d.getUTCMinutes();
  const second = d.getUTCSeconds();
  const iso = `${year}-${pad2(month)}-${pad2(day)}`;
  return {
    year,
    month,
    day,
    weekday,
    iso,
    hour,
    minute,
    second,
    hhmm: `${pad2(hour)}:${pad2(minute)}`,
    time: `${pad2(hour)}:${pad2(minute)}`,
    date: new Date(Date.UTC(year, month - 1, day)),
  };
}

export function tashkentToday(date = new Date()) {
  return tashkentNow(date);
}

export function addDays(info, days) {
  const d = new Date(Date.UTC(info.year, info.month - 1, info.day + days));
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  return {
    year,
    month,
    day,
    weekday: (d.getUTCDay() + 6) % 7,
    iso: `${year}-${pad2(month)}-${pad2(day)}`,
    hour: 0,
    minute: 0,
    second: 0,
    hhmm: '00:00',
    date: d,
  };
}

export function formatUzDate(info, withWeekday = true) {
  const base = `${info.day}-${MONTHS_UZ[info.month - 1]} ${info.year}`;
  return withWeekday ? `${base}, ${DAY_KEYS[info.weekday]}` : base;
}

export function dayTitle(index) {
  return DAY_TITLES[index] || '';
}

// ---------------------------------------------------------------------------
// Jadvalni yuklash + kesh
// ---------------------------------------------------------------------------
let cache = { data: null, at: 0 };
let inflight = null;

export async function fetchSchedule(force = false) {
  if (!force && cache.data && Date.now() - cache.at < SCHEDULE_TTL_MS) {
    return cache.data;
  }
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const res = await fetch(SCHEDULE_URL, {
        headers: { 'User-Agent': 'legend-ai-bot', Accept: 'application/json' },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || typeof data !== 'object' || !data.days) throw new Error("noto'g'ri format");
      cache = { data, at: Date.now() };
      return data;
    } catch (err) {
      console.error('SST jadvalini olish xatosi:', err.message);
      return cache.data || null;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export function peekSchedule() {
  return cache.data;
}

export function lessonsFor(schedule, info) {
  if (!schedule || !schedule.days || !info) return [];
  if (info.weekday === 6) return [];
  const items = schedule.days[DAY_KEYS[info.weekday]];
  return Array.isArray(items) ? items : [];
}

export function lessonLine(item) {
  let row = `- ${item.start || ''}-${item.end || ''} ${item.subject || ''}`;
  if (item.room) row += ` (${item.room})`;
  if (item.teacher) row += `, ${item.teacher}`;
  return row;
}

export function scheduleDayBlock(label, info, schedule) {
  const meta = schedule?.meta || {};
  const group = meta.group ? ` (${meta.group})` : '';
  const lines = [`${label} (${formatUzDate(info, true)}) dars jadvali${group}:`];
  if (info.weekday === 6) {
    lines.push("- Dars yo'q (yakshanba — dam olish kuni).");
    return lines;
  }
  const items = lessonsFor(schedule, info);
  if (!items.length) {
    lines.push("- Dars yo'q.");
    return lines;
  }
  for (const it of items) lines.push(lessonLine(it));
  return lines;
}

export function formatWeekPlain(schedule) {
  const meta = schedule?.meta || {};
  const group = meta.group ? ` (${meta.group})` : '';
  const lines = [`Talabaning haftalik dars jadvali (eng so'nggi holat)${group}:`];
  for (let idx = 0; idx < 6; idx++) {
    const items = schedule?.days?.[DAY_KEYS[idx]];
    if (!Array.isArray(items) || !items.length) {
      lines.push(`- ${DAY_TITLES[idx].toUpperCase()}: dars yo'q`);
      continue;
    }
    const parts = items.map(
      (it) =>
        `${it.start || ''}-${it.end || ''} ${it.subject || ''}` +
        (it.room ? ` (${it.room})` : ''),
    );
    lines.push(`- ${DAY_TITLES[idx].toUpperCase()}: ${parts.join('; ')}`);
  }
  return lines;
}

// ---------------------------------------------------------------------------
// Savol qamrovini aniqlash (SST jadvalini promptga qachon qo'shish)
// ---------------------------------------------------------------------------
function norm(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/['’‘`ʻʼ]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const rx = (src) => new RegExp(src, 'u');

const RE = {
  today: rx('(?:^|\\s)(?:bugun[\\p{L}]*|bu\\s+kun[\\p{L}]*|today|сегодня|бугун[\\p{L}]*)(?=\\s|$)'),
  tomorrow: rx('(?:^|\\s)(?:ertaga[\\p{L}]*|ertangi[\\p{L}]*|tomorrow|завтра[\\p{L}]*)(?=\\s|$)'),
  in2: rx('(?:^|\\s)(?:indin[\\p{L}]*|in\\s+2|послезавтра)(?=\\s|$)'),
  now: rx(
    '(?:^|\\s)(?:hozir[\\p{L}]*|keyingi\\s+dars|now|current|сейчас|текущ[\\p{L}]*|следующ[\\p{L}]*)(?=\\s|$)',
  ),
  week: rx('(?:^|\\s)(?:hafta[\\p{L}]*|week|недел[\\p{L}]*)(?=\\s|$)'),
  strong: rx(
    '(?:^|\\s)(?:jadval[\\p{L}]*|raspisan[\\p{L}]*|schedule|timetable|жадвал[\\p{L}]*|расписан[\\p{L}]*)(?=\\s|$)',
  ),
  weak: rx(
    '(?:^|\\s)(?:dars[\\p{L}]*|lessons?|class(?:es)?|para[\\p{L}]*|пар[аы]|урок[\\p{L}]*|занят[\\p{L}]*)(?=\\s|$)',
  ),
  topic: rx(
    '(?:^|\\s)(?:dars[\\p{L}]*|jadval[\\p{L}]*|raspisan[\\p{L}]*|schedule|timetable|lessons?|class(?:es)?|paralar?|xona[\\p{L}]*|oqituvchi[\\p{L}]*|жадвал[\\p{L}]*|расписан[\\p{L}]*|урок[\\p{L}]*|занят[\\p{L}]*|пар[аы]|предмет[\\p{L}]*)(?=\\s|$)',
  ),
  otherDay: rx(
    '(?:^|\\s)(?:qaysi\\s+kun[\\p{L}]*|necha\\s+kun[\\p{L}]*|boshqa\\s+kun[\\p{L}]*|kunlar[\\p{L}]*)(?=\\s|$)',
  ),
  days: [
    rx('(?:^|\\s)(?:dushanba|душанба|понедельник[\\p{L}]*)(?=\\s|$)'),
    rx('(?:^|\\s)(?:seshanba|сешанба|вторник[\\p{L}]*)(?=\\s|$)'),
    rx('(?:^|\\s)(?:chorshanba|чоршанба|сред[ау])(?=\\s|$)'),
    rx('(?:^|\\s)(?:payshanba|пайшанба|четверг[\\p{L}]*)(?=\\s|$)'),
    rx('(?:^|\\s)(?:juma|жума|пятниц[\\p{L}]*)(?=\\s|$)'),
    rx('(?:^|\\s)(?:shanba|шанба|суббот[\\p{L}]*)(?=\\s|$)'),
    rx('(?:^|\\s)(?:yakshanba|якшанба|воскресен[\\p{L}]*)(?=\\s|$)'),
  ],
};

/**
 * Savolga qarab jadval kontekstini tanlaydi.
 * Qaytaradi: { kind: 'none' } — jadval kerak emas;
 *            { kind: 'week' } — butun haftalik jadval;
 *            { kind: 'weekday', payload: idx } — haftaning aniq kuni;
 *            { kind: 'days', payload: { today, tomorrow, in2, now, weekday } }
 */
export function detectScheduleScope(question) {
  if (question === null || question === undefined) {
    return { kind: 'week', payload: null };
  }
  const text = norm(question);
  if (!text) return { kind: 'none', payload: null };

  const hasTomorrow = RE.tomorrow.test(text);
  const hasToday = RE.today.test(text);
  const hasIn2 = RE.in2.test(text);
  const hasNow = RE.now.test(text);
  const hasWeek = RE.week.test(text);
  const weekdayIdx = RE.days.findIndex((pattern) => pattern.test(text));
  const hasWeekday = weekdayIdx >= 0;

  const hasTopic =
    hasTomorrow ||
    hasToday ||
    hasIn2 ||
    hasNow ||
    hasWeek ||
    hasWeekday ||
    RE.strong.test(text) ||
    RE.weak.test(text) ||
    RE.topic.test(text) ||
    RE.otherDay.test(text);
  if (!hasTopic) return { kind: 'none', payload: null };

  if (hasTomorrow || hasToday || hasIn2 || hasNow) {
    if (hasWeekday && !(hasTomorrow || hasToday || hasIn2)) {
      return { kind: 'weekday', payload: weekdayIdx };
    }
    return {
      kind: 'days',
      payload: {
        today: hasToday,
        tomorrow: hasTomorrow,
        in2: hasIn2,
        now: hasNow,
        weekday: hasWeekday ? weekdayIdx : null,
      },
    };
  }
  if (hasWeekday) return { kind: 'weekday', payload: weekdayIdx };
  return { kind: 'week', payload: null };
}

export function buildScheduleContext(question, schedule, now = new Date()) {
  const scope = detectScheduleScope(question);
  if (scope.kind === 'none') return [];
  if (!schedule) {
    return [
      "SST-101 dars jadvali hozircha yuklanmadi (manba javob bermadi). Agar foydalanuvchi jadval haqida so'rasa, birozdan so'ng qayta urinib ko'rishni taklif qil.",
    ];
  }

  const today = tashkentNow(now);
  if (scope.kind === 'week') return formatWeekPlain(schedule);

  if (scope.kind === 'weekday') {
    const idx = Number(scope.payload);
    const target = addDays(today, (idx - today.weekday + 7) % 7);
    return scheduleDayBlock(dayTitle(idx), target, schedule);
  }

  const flags = scope.payload || {};
  const lines = [];
  const seen = new Set();
  const add = (label, info) => {
    if (seen.has(info.iso)) return;
    seen.add(info.iso);
    if (lines.length) lines.push('');
    lines.push(...scheduleDayBlock(label, info, schedule));
  };
  if (flags.now) add('Hozirgi kun', today);
  if (flags.today) add('Bugun', today);
  if (flags.tomorrow) add('Ertaga', addDays(today, 1));
  if (flags.in2) add('Indin', addDays(today, 2));
  if (flags.weekday !== null && flags.weekday !== undefined) {
    const idx = Number(flags.weekday);
    add(dayTitle(idx), addDays(today, (idx - today.weekday + 7) % 7));
  }
  return lines;
}

// ---------------------------------------------------------------------------
// Dars holati (hisobot uchun)
// ---------------------------------------------------------------------------
export function minutesOf(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function lessonStatus(item, currentMinutes) {
  const start = minutesOf(item?.start);
  if (start === null) return '';
  const end = minutesOf(item?.end) ?? start;
  if (currentMinutes > end) return "✅ o'tdi";
  if (currentMinutes >= start && currentMinutes <= end) return '▶️ davom etmoqda';
  return '⏳ kutilmoqda';
}

export { SCHEDULE_URL };
