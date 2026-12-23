/**
 * Ob-havo ma'lumotlari (wttr.in + Open-Meteo zaxira).
 *
 * Asosiy manba — https://wttr.in (j1 formati, kalit talab qilmaydi).
 * U ishlamasa — Open-Meteo (geokodlash + prognoz) sinab ko'riladi.
 * Ma'lumot olinmasa null qaytaradi (soxta/taxminiy ma'lumot berilmaydi).
 * Barcha matnlar Telegram HTML formatida qaytariladi.
 */

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const CITY_ALIASES = {
  toshkent: 'Tashkent',
  tashkent: 'Tashkent',
  samarqand: 'Samarkand',
  samarkand: 'Samarkand',
  buxoro: 'Bukhara',
  buxara: 'Bukhara',
  xorazm: 'Khiva',
  urganch: 'Urgench',
  fargona: 'Fergana',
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
  moscow: 'Moscow',
  moskva: 'Moscow',
  dubai: 'Dubai',
  istanbul: 'Istanbul',
};

const int = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n) : fallback;
};

// Inglizcha wttr.in tavsifini o'zbekcha qilish (code noma'lum bo'lganda)
const EN_DESC_UZ = [
  [/smoky\s*haze|smoke|haze/i, '🌫 Tutunli tuman'],
  [/mist|fog/i, '🌫 Tumanli'],
  [/dust|sand/i, '🌫 Changli'],
  [/thunder|storm/i, '⛈ Momaqaldiroq'],
  [/sleet|freezing|icy/i, "🌧 Muzli yomg'ir"],
  [/snow|blizzard|flurr/i, '❄️ Qorli'],
  [/drizzle|patchy\s*light\s*rain|light\s*rain/i, "🌦 Mayda yomg'ir"],
  [/rain|shower/i, "🌧 Yomg'irli"],
  [/overcast/i, '☁️ Bulutli'],
  [/partly\s*cloudy|cloudy/i, '⛅ Qisman bulutli'],
  [/sunny|clear/i, '☀️ Quyoshli'],
];

export function englishDescUz(text) {
  const s = String(text || '').trim();
  for (const [re, uz] of EN_DESC_UZ) {
    if (re.test(s)) return uz;
  }
  return '';
}

export function weatherDescUz(code, fallback = '') {
  const c = Number(code);
  if (c === 113) return '☀️ Quyoshli';
  if (c === 116) return '⛅ Qisman bulutli';
  if ([119, 122].includes(c)) return '☁️ Bulutli';
  if ([143, 248, 260].includes(c)) return '🌫 Tumanli';
  if ([200, 386, 389, 392, 395].includes(c)) return '⛈ Momaqaldiroq';
  if ([227, 230, 323, 326, 329, 332, 335, 338, 368, 371].includes(c)) return '❄️ Qorli';
  if ([179, 182, 185, 281, 284, 311, 314, 317, 320, 350, 362, 365, 374, 377].includes(c)) {
    return "🌧 Muzli yomg'ir";
  }
  if ([176, 263, 266, 293, 296, 299, 302, 305, 308, 353, 356, 359].includes(c)) return "🌧 Yomg'irli";
  if (c === 149 || c === 145 || c === 146) return '🌫 Tutunli tuman';
  if (c === 248 || c === 260 || c === 143 || c === 144 || c === 142) return '🌫 Tumanli';
  if ([320, 324, 327, 330, 333, 336, 344, 352, 362, 365, 374, 377, 320].includes(c)) return '❄️ Qorli';
  return englishDescUz(fallback) || '🌤 Ochiq';
}

export function wmoDescUz(code) {
  const c = Number(code);
  if (c === 0) return '☀️ Quyoshli';
  if ([1, 2].includes(c)) return '⛅ Qisman bulutli';
  if (c === 3) return '☁️ Bulutli';
  if ([45, 48].includes(c)) return '🌫 Tumanli';
  if ([51, 53, 55, 56, 57].includes(c)) return "🌦 Mayda yomg'ir";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(c)) return "🌧 Yomg'irli";
  if ([71, 73, 75, 77, 85, 86].includes(c)) return '❄️ Qorli';
  if ([95, 96, 99].includes(c)) return '⛈ Momaqaldiroq';
  return '🌤 Ochiq';
}

export function resolveCity(city) {
  const raw = String(city || 'Toshkent').trim() || 'Toshkent';
  return CITY_ALIASES[raw.toLowerCase()] || raw;
}

function maxOf(items, key) {
  let best = 0;
  for (const item of items || []) {
    const value = int(item?.[key], 0);
    if (value > best) best = value;
  }
  return best;
}

function wttrDaySummary(day) {
  if (!day || typeof day !== 'object') return null;
  const hourly = Array.isArray(day.hourly) ? day.hourly : [];
  const midday =
    hourly.find((h) => int(h?.time, 0) === 1200) || (hourly.length ? hourly[Math.floor(hourly.length / 2)] : null);
  let condition = '';
  if (midday) {
    const fallback = midday.weatherDesc?.[0]?.value || '';
    condition = weatherDescUz(int(midday.weatherCode, 0), fallback);
  }
  return {
    min: int(day.mintempC, 0),
    max: int(day.maxtempC, 0),
    rain: maxOf(hourly, 'chanceofrain'),
    snow: maxOf(hourly, 'chanceofsnow'),
    thunder: maxOf(hourly, 'chanceofthunder'),
    condition,
  };
}

// wttr.in javobidan bugungi (va ertangi) kun uchun batafsil ma'lumot ajratib olish
export function summarizeWttr(data) {
  const cur = data?.current_condition?.[0];
  if (!cur || typeof cur !== 'object') return null;

  const weatherDays = Array.isArray(data.weather) ? data.weather : [];
  const day = weatherDays[0] && typeof weatherDays[0] === 'object' ? weatherDays[0] : {};
  const hourly = Array.isArray(day.hourly) ? day.hourly : [];
  const morning = hourly.filter((h) => {
    const t = int(h?.time, 0);
    return t >= 300 && t <= 900;
  });
  const midday = hourly.find((h) => int(h?.time, 0) === 1200) || hourly[0] || null;

  const fallback = cur.weatherDesc?.[0]?.value || '';
  let middayCondition = null;
  if (midday) {
    const mfallback = midday.weatherDesc?.[0]?.value || '';
    middayCondition = weatherDescUz(int(midday.weatherCode, 0), mfallback);
  }

  return {
    temp: int(cur.temp_C, 0),
    feels: int(cur.FeelsLikeC, 0),
    humidity: int(cur.humidity, 0),
    wind: int(cur.windspeedKmph, 0),
    condition: weatherDescUz(int(cur.weatherCode, 0), fallback),
    min: day && day.mintempC !== undefined ? int(day.mintempC, 0) : null,
    max: day && day.maxtempC !== undefined ? int(day.maxtempC, 0) : null,
    rain: maxOf(hourly, 'chanceofrain'),
    snow: maxOf(hourly, 'chanceofsnow'),
    thunder: maxOf(hourly, 'chanceofthunder'),
    morningRain: maxOf(morning, 'chanceofrain'),
    morningSnow: maxOf(morning, 'chanceofsnow'),
    middayCondition,
    tomorrow: weatherDays.length > 1 ? wttrDaySummary(weatherDays[1]) : null,
    approximate: false,
    source: 'wttr.in',
  };
}

// Eski nom bilan moslik
export const summarizeWeatherDay = summarizeWttr;

// ---------------------------------------------------------------------------
// Open-Meteo zaxira manbasi
// ---------------------------------------------------------------------------
function omHourly(hourly) {
  const times = Array.isArray(hourly?.time) ? hourly.time : [];
  const rains = hourly?.precipitation_probability || [];
  const codes = hourly?.weather_code || [];
  return times.map((stamp, i) => ({
    time: String(stamp),
    rain: int(rains[i], 0),
    code: int(codes[i], 0),
  }));
}

function omDaySummary(hourlyAll, dayIso, code = null) {
  const hours = hourlyAll.filter((h) => h.time.startsWith(dayIso));
  if (!hours.length) return null;
  const rain = Math.max(0, ...hours.map((h) => h.rain));
  const snow = Math.max(0, ...hours.filter((h) => [71, 73, 75, 77, 85, 86].includes(h.code)).map((h) => h.rain));
  const thunder = Math.max(0, ...hours.filter((h) => [95, 96, 99].includes(h.code)).map((h) => h.rain));
  const midday = hours.find((h) => h.time.slice(11, 13) === '12') || hours[Math.floor(hours.length / 2)];
  return {
    rain,
    snow,
    thunder,
    condition: wmoDescUz(code !== null ? code : midday.code),
  };
}

export function summarizeOpenMeteo(data) {
  try {
    const cur = data?.current || {};
    const daily = data?.daily || {};
    const dailyTime = daily.time || [];
    if (!Object.keys(cur).length || !dailyTime.length) return null;

    const temp = int(cur.temperature_2m, 0);
    const feels = int(cur.apparent_temperature, 0);
    const humidity = int(cur.relative_humidity_2m, 0);
    const wind = int(cur.wind_speed_10m, 0);
    const code = int(cur.weather_code, 0);
    const condition = wmoDescUz(code);

    const hourlyAll = omHourly(data?.hourly || {});
    const todayIso = String(dailyTime[0]);
    const todayHours = hourlyAll.filter((h) => h.time.startsWith(todayIso));
    const morning = todayHours.filter((h) => {
      const hour = int(h.time.slice(11, 13), 0);
      return hour >= 3 && hour <= 9;
    });
    const midday =
      todayHours.find((h) => h.time.slice(11, 13) === '12') ||
      (todayHours.length ? todayHours[Math.floor(todayHours.length / 2)] : null);
    const today = omDaySummary(hourlyAll, todayIso, code);

    const maxList = daily.temperature_2m_max || [];
    const minList = daily.temperature_2m_min || [];
    const wcodeList = daily.weather_code || [];
    let tomorrow = null;
    if (dailyTime.length > 1) {
      const tIso = String(dailyTime[1]);
      const tCode = wcodeList.length > 1 ? int(wcodeList[1], 0) : null;
      const tOm = omDaySummary(hourlyAll, tIso, tCode) || {};
      tomorrow = {
        min: minList.length > 1 ? int(minList[1], 0) : 0,
        max: maxList.length > 1 ? int(maxList[1], 0) : 0,
        rain: int(tOm.rain, 0),
        snow: int(tOm.snow, 0),
        thunder: int(tOm.thunder, 0),
        condition: tOm.condition || wmoDescUz(tCode ?? 0),
      };
    }

    return {
      temp,
      feels,
      humidity,
      wind,
      condition,
      min: minList.length ? int(minList[0], 0) : null,
      max: maxList.length ? int(maxList[0], 0) : null,
      rain: int(today?.rain, 0),
      snow: int(today?.snow, 0),
      thunder: int(today?.thunder, 0),
      morningRain: Math.max(0, ...morning.map((h) => h.rain)),
      morningSnow: Math.max(
        0,
        ...morning.filter((h) => [71, 73, 75, 77, 85, 86].includes(h.code)).map((h) => h.rain),
      ),
      middayCondition: midday ? wmoDescUz(midday.code) : condition,
      tomorrow,
      approximate: false,
      source: 'open-meteo.com',
    };
  } catch (err) {
    console.error('Open-Meteo javobi tahlil qilinmadi:', err.message);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Tarmoqdan olish
// ---------------------------------------------------------------------------
async function getJson(url, options = {}, timeoutMs = 12000) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchWttr(query) {
  try {
    const data = await getJson(`https://wttr.in/${encodeURIComponent(query)}?format=j1`, {
      headers: { 'User-Agent': 'curl/8.0' },
    });
    return summarizeWttr(data);
  } catch (err) {
    console.error('wttr.in xatosi:', err.message);
    return null;
  }
}

async function fetchOpenMeteo(query) {
  try {
    const geo = await getJson(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`,
    );
    const place = geo?.results?.[0];
    if (!place || place.latitude == null || place.longitude == null) return null;
    const params = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      hourly: 'precipitation_probability,weather_code',
      timezone: 'Asia/Tashkent',
      forecast_days: '2',
    });
    const data = await getJson(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    return summarizeOpenMeteo(data);
  } catch (err) {
    console.error('Open-Meteo xatosi:', err.message);
    return null;
  }
}

export async function fetchWeather(city = 'Toshkent') {
  const query = resolveCity(city);
  const summary = (await fetchWttr(query)) || (await fetchOpenMeteo(query));
  if (!summary) return null;
  return { ...summary, query };
}

// ---------------------------------------------------------------------------
// Formatlash
// ---------------------------------------------------------------------------
function tempText(value) {
  return value === null || value === undefined || !Number.isFinite(Number(value))
    ? '—'
    : `${Number(value)}°C`;
}

export function formatWeatherDetails(weather, city = 'Toshkent') {
  const lines = [`🌤 <b>${esc(city)} shahri ob-havosi</b>`];
  if (!weather) {
    lines.push('', "⚠️ Ob-havo ma'lumotini olib bo'lmadi.", '<i>Birozdan keyin qayta urinib ko\'ring.</i>');
    return lines.join('\n');
  }
  lines.push(`🌡 Hozir: <b>${tempText(weather.temp)}</b> (his qilinadi: ${tempText(weather.feels)})`);
  if (weather.max !== null && weather.max !== undefined && weather.min !== null && weather.min !== undefined) {
    lines.push(`📅 Bugun: kunduzi ${weather.max}°C, kechasi ${weather.min}°C`);
  }
  let condition = String(weather.condition || '🌤 Ochiq');
  if (weather.middayCondition && weather.middayCondition !== condition) {
    condition += ` (kunduzi: ${weather.middayCondition})`;
  }
  lines.push(`☁️ Holat: ${esc(condition)}`);
  lines.push(`🌧 Yomg'ir ehtimoli: <b>${weather.rain ?? 0}%</b> (ertalab: ${weather.morningRain ?? 0}%)`);
  if ((weather.snow || 0) > 0 || (weather.morningSnow || 0) > 0) {
    lines.push(`❄️ Qor ehtimoli: <b>${weather.snow ?? 0}%</b> (ertalab: ${weather.morningSnow ?? 0}%)`);
  }
  if ((weather.thunder || 0) > 0) lines.push(`⛈ Momaqaldiroq ehtimoli: ${weather.thunder}%`);
  lines.push(`💧 Namlik: ${weather.humidity ?? 0}%`);
  lines.push(`💨 Shamol: ${weather.wind ?? 0} km/soat`);
  if (weather.approximate) lines.push("⚠️ Ma'lumot taxminiy");
  return lines.join('\n');
}

export function formatWeatherShort(weather, city = null) {
  const lines = [];
  if (city) lines.push(`🌤 <b>${esc(city)} ob-havosi</b>`);
  if (!weather) {
    lines.push("⚠️ Ob-havo ma'lumotini olib bo'lmadi.");
    return lines.join('\n');
  }
  lines.push(
    `🌡 Hozir: <b>${tempText(weather.temp)}</b> (his: ${tempText(weather.feels)}) · ${esc(weather.condition)}`,
  );
  if (weather.max !== null && weather.max !== undefined && weather.min !== null && weather.min !== undefined) {
    lines.push(`📅 Kunduzi ${weather.max}°C, kechasi ${weather.min}°C`);
  }
  let rainLine = `🌧 Yomg'ir: <b>${weather.rain ?? 0}%</b> (ertalab: ${weather.morningRain ?? 0}%)`;
  if ((weather.snow || 0) > 0 || (weather.morningSnow || 0) > 0) {
    rainLine += ` · ❄️ Qor: <b>${weather.snow ?? 0}%</b> (ertalab: ${weather.morningSnow ?? 0}%)`;
  }
  if ((weather.thunder || 0) > 0) rainLine += ` · ⛈ ${weather.thunder}%`;
  rainLine += ` · 💧 ${weather.humidity ?? 0}%`;
  lines.push(rainLine);
  lines.push(`💨 Shamol: ${weather.wind ?? 0} km/soat`);
  return lines.join('\n');
}

export function formatTomorrowShort(tomorrow) {
  if (!tomorrow) return '';
  const parts = [`📅 ${tomorrow.min ?? 0}…${tomorrow.max ?? 0}°C`];
  if (tomorrow.condition) parts.push(esc(tomorrow.condition));
  const rain = int(tomorrow.rain || 0);
  if (rain) parts.push(`🌧 ${rain}%`);
  if (int(tomorrow.snow || 0) > 0) parts.push(`❄️ ${int(tomorrow.snow)}%`);
  if (int(tomorrow.thunder || 0) > 0) parts.push(`⛈ ${int(tomorrow.thunder)}%`);
  return parts.join(' · ');
}
