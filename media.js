/**
 * 📹 Instagram havola, o'xshash musiqa va video sifatlari (media yordamchilari)
 *
 * - Instagram Reel/Post havolasini aniqlash (faqat foydalanuvchi yuborganda ishlaydi)
 * - yt-dlp orqali video ma'lumoti va audio/video yuklab olish
 *   (yt-dlp nusxasi topilmasa, kerak bo'lganda o'zi yuklab oladi)
 * - Deezer orqali o'xshash qo'shiqlar (foizsiz, eng yaqin 2 tasi + 30 soniyalik namunalar)
 * - ffmpeg orqali videodan to'liq MP3, Bass/8D/Slowed/Nightcore versiyalari va tanlangan
 *   sifatda (480/720/1080/1440p) MP4
 *
 * Instagram oqimi: havola -> «Musiqa yoki Video?» -> musiqa bo'lsa tanlash kartasi
 * (1️⃣ to'liq, 2️⃣ Shunga mos, 3️⃣ o'xshash, qo'shimcha versiyalar, ⬅️ Orqaga);
 * musiqa topilmasa faqat ✂️ kesib berish + versiyalar + Orqaga; video bo'lsa
 * 4 ta sifat tugmasi + ⬅️ Orqaga. Orqaga bosilganda «Musiqa yoki Video?» qaytadi.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ffmpegStaticPath from 'ffmpeg-static';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));

export const MEDIA_QUALITIES = [480, 720, 1080, 1440];
export const MAX_TELEGRAM_VIDEO_BYTES = 45 * 1024 * 1024;
export const MAX_TELEGRAM_AUDIO_BYTES = 45 * 1024 * 1024;

const DEFAULT_FFMPEG = ffmpegStaticPath || 'ffmpeg';
const DEFAULT_YTDLP_TIMEOUT_MS = 90000;
const DEFAULT_AUDIO_TIMEOUT_MS = 120000;
const DEFAULT_VIDEO_TIMEOUT_MS = 180000;
const DEFAULT_FFMPEG_TIMEOUT_MS = 240000;
const DEEZER_TIMEOUT_MS = 10000;
const PREVIEW_TIMEOUT_MS = 20000;
const PREVIEW_MAX_BYTES = 10 * 1024 * 1024;

function escapeHtmlText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clipText(value, max) {
  const s = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  return `${s.slice(0, Math.max(1, max - 1)).trim()}…`;
}

export function makeSafeFileName(title, fallback = 'media', max = 60) {
  const s = String(title ?? '')
    .normalize('NFC')
    .replace(/[\\/:*?"<>|\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
  return s || fallback;
}

// ---------------------------------------------------------------------------
// Instagram havolasi
// ---------------------------------------------------------------------------
const IG_URL_RE =
  /https?:\/\/(?:www\.|m\.)?(?:instagram\.com|instagr\.am)\/[A-Za-z0-9_?=&%./-]+/i;
const IG_POST_PATH_RE = /^\/(?:reel|reels|p|tv|share)\/[A-Za-z0-9_-]+/i;

/** Matndagi birinchi Instagram post/reel havolasini tozalab qaytaradi (bo'lmasa null). */
export function extractInstagramUrl(text) {
  const m = IG_URL_RE.exec(String(text || ''));
  if (!m) return null;
  const raw = m[0].replace(/[)\].,;!?'"]+$/g, '');
  let u;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase();
  if (host === 'instagr.am') u.hostname = 'www.instagram.com';
  if (!IG_POST_PATH_RE.test(u.pathname)) return null;
  // Kuzatuv parametrlarini (igsh, utm va h.k.) olib tashlaymiz.
  return `https://www.instagram.com${u.pathname.replace(/\/+$/g, '')}/`;
}

// ---------------------------------------------------------------------------
// Jarayonlarni ishga tushirish
// ---------------------------------------------------------------------------
export function runProcess(bin, args, { timeoutMs = 60000, input = null, maxBuffer = 64 * 1024 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    let child;
    try {
      child = spawn(bin, args, {
        windowsHide: true,
        stdio: [input != null ? 'pipe' : 'ignore', 'pipe', 'pipe'],
      });
    } catch (err) {
      reject(err);
      return;
    }
    const out = [];
    const err = [];
    let outLen = 0;
    let errLen = 0;
    let settled = false;
    let timedOut = false;
    let overflow = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn(value);
    };
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill('SIGKILL');
      } catch {
        // allaqachon tugagan bo'lishi mumkin
      }
    }, Math.max(1000, Number(timeoutMs) || 60000));
    child.stdout?.on('data', (d) => {
      outLen += d.length;
      if (outLen > maxBuffer) {
        overflow = true;
        try {
          child.kill('SIGKILL');
        } catch {
          // e'tiborsiz
        }
        return;
      }
      out.push(Buffer.from(d));
    });
    child.stderr?.on('data', (d) => {
      if (errLen < 256 * 1024) {
        err.push(Buffer.from(d));
        errLen += d.length;
      }
    });
    child.on('error', (e) => finish(reject, e));
    child.on('close', (code) => {
      const stdout = Buffer.concat(out);
      const stderr = Buffer.concat(err).toString('utf8');
      if (timedOut) {
        finish(reject, new Error('Vaqt tugadi (timeout)'));
        return;
      }
      if (overflow) {
        finish(reject, new Error('Natija hajmi juda katta'));
        return;
      }
      if (code !== 0) {
        const e = new Error(stderr.trim().slice(0, 500) || `Jarayon xatosi (${code})`);
        e.code = code;
        e.stderr = stderr;
        finish(reject, e);
        return;
      }
      finish(resolve, { stdout, stderr, code });
    });
    if (input != null) {
      try {
        child.stdin?.on('error', () => {});
        child.stdin?.end(input);
      } catch (e) {
        finish(reject, e);
      }
    }
  });
}

// ---------------------------------------------------------------------------
// yt-dlp nusxasini topish / yuklab olish
// ---------------------------------------------------------------------------
let ytDlpPromise = null;

function ytDlpBinaryName() {
  if (process.platform === 'win32') return 'yt-dlp.exe';
  if (process.platform === 'darwin') return 'yt-dlp_macos';
  return 'yt-dlp_linux';
}

function ytDlpDownloadUrl() {
  return `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${ytDlpBinaryName()}`;
}

function ytDlpCacheDir(deps = {}) {
  return deps.cacheDir || process.env.YTDLP_CACHE_DIR || path.join(os.tmpdir(), 'legend-bin');
}

function candidateYtDlpPaths(deps = {}) {
  const list = [];
  if (process.env.YTDLP_PATH) list.push(process.env.YTDLP_PATH.trim());
  const repoDir = deps.repoDir || MODULE_DIR;
  if (repoDir && process.platform === 'win32' && !deps.cacheDir && !deps.fetchImpl) {
    // Lokal ishlab chiqishda npm orqali o'rnatilgan nusxa bo'lsa ishlatamiz.
    list.push(path.join(repoDir, 'node_modules', 'youtube-dl-exec', 'bin', 'yt-dlp.exe'));
  }
  list.push(path.join(ytDlpCacheDir(deps), ytDlpBinaryName()));
  return list.filter(Boolean);
}

async function downloadYtDlpBinary(dest, deps = {}) {
  const fetchImpl = deps.fetchImpl || fetch;
  const res = await fetchImpl(ytDlpDownloadUrl(), {
    redirect: 'follow',
    headers: { 'User-Agent': 'legend-ai-bot/1.0' },
    signal: AbortSignal.timeout(240000),
  });
  if (!res.ok) throw new Error(`yt-dlp yuklab olinmadi: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1024 * 1024) throw new Error('yt-dlp fayli juda kichik');
  await fs.promises.mkdir(path.dirname(dest), { recursive: true });
  const part = `${dest}.${process.pid}.part`;
  await fs.promises.writeFile(part, buf);
  await fs.promises.rename(part, dest);
  await fs.promises.chmod(dest, 0o755).catch(() => {});
  return dest;
}

/** yt-dlp binar yo'lini qaytaradi; kerak bo'lsa GitHub'dan yuklab oladi (bir marta). */
export async function resolveYtDlpBinary(deps = {}) {
  if (deps.ytdlpPath) return deps.ytdlpPath;
  const candidates = candidateYtDlpPaths(deps);
  for (const p of candidates) {
    try {
      if (p && fs.existsSync(p)) return p;
    } catch {
      // keyingisini tekshiramiz
    }
  }
  if (deps.skipDownload) throw new Error('yt-dlp topilmadi');
  if (!deps.cacheDir && !deps.fetchImpl && ytDlpPromise) return ytDlpPromise;
  const dest = path.join(ytDlpCacheDir(deps), ytDlpBinaryName());
  const promise = downloadYtDlpBinary(dest, deps);
  if (!deps.cacheDir && !deps.fetchImpl) ytDlpPromise = promise;
  try {
    return await promise;
  } catch (err) {
    if (ytDlpPromise === promise) ytDlpPromise = null;
    throw err;
  }
}

/** Bot ishga tushganda yt-dlp ni fonda tayyorlab qo'yadi (xatolar jim). */
export function warmUpYtDlp(repoDir = null) {
  resolveYtDlpBinary(repoDir ? { repoDir } : {}).catch(() => {});
}

// ---------------------------------------------------------------------------
// yt-dlp: video ma'lumoti va yuklab olish
// ---------------------------------------------------------------------------
export function parseMediaInfo(raw, fallbackUrl = '') {
  let j = raw;
  if (typeof raw === 'string') {
    const start = raw.indexOf('{');
    if (start < 0) throw new Error('yt-dlp JSON natija bermadi');
    j = JSON.parse(raw.slice(start));
  }
  if (j && j._type === 'playlist' && Array.isArray(j.entries) && j.entries.length) {
    j = j.entries.find((e) => e && (Array.isArray(e.formats) || e.url)) || j.entries[0];
  }
  if (!j || typeof j !== 'object') throw new Error('yt-dlp natijasi bo‘sh');
  const formats = (Array.isArray(j.formats) ? j.formats : [])
    .map((f) => ({
      formatId: String(f.format_id ?? ''),
      ext: String(f.ext ?? ''),
      width: Number(f.width) || 0,
      height: Number(f.height) || 0,
      vcodec: String(f.vcodec ?? 'none'),
      acodec: String(f.acodec ?? 'none'),
      tbr: Number(f.tbr) || 0,
      abr: Number(f.abr) || 0,
    }))
    .filter((f) => f.formatId);
  return {
    id: String(j.id ?? ''),
    title: String(j.title ?? '').trim(),
    description: String(j.description ?? '').trim(),
    uploader: String(j.uploader ?? j.channel ?? j.creator ?? '').trim(),
    duration: Math.max(0, Math.round(Number(j.duration) || 0)),
    webpageUrl: String(j.webpage_url || fallbackUrl || '').trim(),
    thumbnail: String(j.thumbnail ?? '').trim(),
    formats,
  };
}

const YTDLP_IMPERSONATE_FALLBACKS = ['chrome', 'chrome-136'];

function isRetryableYtDlpError(err) {
  const msg = `${err?.code || ''} ${err?.message || ''} ${err?.stderr || ''}`.toLowerCase();
  if (/http error (400|401|404|410)|private|not available|does not exist|unsupported url|login required|checkpoint/.test(msg)) {
    return false;
  }
  return /(429|too many requests|403|forbidden|unable to download|connection|econn|socket|tls|ssl|http error 5\d\d|temporarily|try again|rate.?limit)/i.test(msg);
}

/**
 * yt-dlp ni ishga tushiradi; 429/403/tarmoq xatosida brauzer TLS impersonatsiyasi
 * bilan qayta urinadi (Instagram ba'zi server IP larini shu sababli bloklaydi).
 */
export async function runYtDlpWithRetry(bin, args, deps = {}) {
  const runner = deps.run || runProcess;
  const opts = { timeoutMs: deps.timeoutMs, maxBuffer: deps.maxBuffer || 64 * 1024 * 1024 };
  const attempts = [{ args }, ...YTDLP_IMPERSONATE_FALLBACKS.map((target) => ({
    args: ['--impersonate', target, ...args],
    waitMs: deps.retryDelayMs ?? 800,
  }))];
  let lastErr = null;
  for (let i = 0; i < attempts.length; i += 1) {
    const attempt = attempts[i];
    if (i > 0) {
      if (!isRetryableYtDlpError(lastErr)) break;
      const waitMs = Number(attempt.waitMs) || 0;
      if (waitMs > 0) await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    try {
      return await runner(bin, attempt.args, opts);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('yt-dlp ishlamadi');
}

export async function fetchMediaInfo(url, deps = {}) {
  const bin = deps.ytdlpPath || (await resolveYtDlpBinary(deps));
  const run = deps.run || runProcess;
  const { stdout } = await runYtDlpWithRetry(
    bin,
    ['--no-warnings', '--no-playlist', '--skip-download', '--dump-single-json', url],
    { run, timeoutMs: deps.timeoutMs || DEFAULT_YTDLP_TIMEOUT_MS, maxBuffer: 32 * 1024 * 1024, retryDelayMs: deps.retryDelayMs },
  );
  return parseMediaInfo(stdout.toString('utf8'), url);
}

/** Bitta video oqimining «sifat» balandligi: vertikal videoda kichik tomon (720x1280 -> 720p). */
export function formatQualityHeight(f) {
  const w = Number(f?.width) || 0;
  const h = Number(f?.height) || 0;
  if (w > 0 && h > 0) return Math.min(w, h);
  return h;
}

/** Videoda mavjud bo'lgan (metama'lumoti aniq) sifatlar ro'yxati: 480, 720, 1080, 1440... */
export function availableVideoHeights(info) {
  const set = new Set();
  for (const f of info?.formats || []) {
    if (f && f.height > 0 && f.vcodec && f.vcodec !== 'none') {
      const q = formatQualityHeight(f);
      if (q > 0) set.add(q);
    }
  }
  return [...set].sort((a, b) => a - b);
}

/**
 * So'ralgan sifat uchun video oqimini tanlaydi (portret videoda 720x1280 = 720p).
 * - Aynan shu sifat bo'lsa: eng yuqori bitrate'li oqim.
 * - Bo'lmasa, lekin undan yuqori sifat mavjud bo'lsa: eng yaqin yuqori oqim (keyin ffmpeg bilan kichraytiriladi).
 * - Manba undan past bo'lsa: null (bunday sifat mavjud emas).
 */
export function chooseVideoFormat(info, targetHeight) {
  const target = Number(targetHeight);
  if (!MEDIA_QUALITIES.includes(target)) return null;
  const videos = (info?.formats || [])
    .filter((f) => f && f.vcodec && f.vcodec !== 'none' && f.height > 0 && f.formatId)
    .map((f) => ({ ...f, quality: formatQualityHeight(f) }))
    .filter((f) => f.quality > 0);
  if (!videos.length) return null;
  const pickBest = (list) => [...list].sort((a, b) => (b.tbr || 0) - (a.tbr || 0))[0];
  const toChoice = (chosen, needScale) => ({
    formatId: chosen.formatId,
    sourceHeight: chosen.quality,
    sourceWidth: chosen.width || 0,
    sourcePixelWidth: chosen.width || 0,
    sourcePixelHeight: chosen.height || 0,
    targetHeight: target,
    needScale,
    needsAudio: !chosen.acodec || chosen.acodec === 'none' || chosen.acodec === 'unknown',
    acodec: chosen.acodec || '',
  });
  const exact = videos.filter((f) => f.quality === target);
  if (exact.length) return toChoice(pickBest(exact), false);
  const higher = videos.filter((f) => f.quality > target);
  if (higher.length) {
    const minQuality = Math.min(...higher.map((f) => f.quality));
    return toChoice(pickBest(higher.filter((f) => f.quality === minQuality)), true);
  }
  return null;
}

export function buildVideoDownloadArgs({ url, selector, outTemplate, ffmpegDir, merge = true }) {
  const args = ['--no-warnings', '--no-playlist', '--no-progress', '-f', selector];
  if (merge) args.push('--merge-output-format', 'mp4');
  if (ffmpegDir) args.push('--ffmpeg-location', ffmpegDir);
  args.push('-o', outTemplate, url);
  return args;
}

export function buildAudioDownloadArgs({ url, outTemplate }) {
  return [
    '--no-warnings',
    '--no-playlist',
    '--no-progress',
    '-f',
    'bestaudio/best',
    '-o',
    outTemplate,
    url,
  ];
}

function findDownloadedFile(dir, prefix) {
  const files = fs
    .readdirSync(dir)
    .filter((name) => name.startsWith(prefix) && !name.endsWith('.part') && !name.endsWith('.ytdl'))
    .map((name) => path.join(dir, name))
    .filter((p) => {
      try {
        return fs.statSync(p).isFile() && fs.statSync(p).size > 0;
      } catch {
        return false;
      }
    });
  return files[0] || null;
}

/** Video/audio manbadan eng yaxshi audio oqimini yuklab oladi (MP3 tayyorlash va Shazam uchun). */
export async function downloadAudioSource(info, deps = {}) {
  const outDir = deps.outDir;
  if (!outDir) throw new Error('outDir kerak');
  await fs.promises.mkdir(outDir, { recursive: true });
  const bin = deps.ytdlpPath || (await resolveYtDlpBinary(deps));
  const run = deps.run || runProcess;
  const url = info?.webpageUrl || info?.url;
  if (!url) throw new Error('Video havolasi yo‘q');
  const outTemplate = path.join(outDir, 'audio.%(ext)s');
  await runYtDlpWithRetry(bin, buildAudioDownloadArgs({ url, outTemplate }), {
    run,
    timeoutMs: deps.timeoutMs || DEFAULT_AUDIO_TIMEOUT_MS,
    retryDelayMs: deps.retryDelayMs,
  });
  const file = findDownloadedFile(outDir, 'audio.');
  if (!file) throw new Error('Audio fayl yuklanmadi');
  return file;
}

export async function downloadVideoSource(info, choice, deps = {}) {
  const outDir = deps.outDir;
  if (!outDir) throw new Error('outDir kerak');
  await fs.promises.mkdir(outDir, { recursive: true });
  const bin = deps.ytdlpPath || (await resolveYtDlpBinary(deps));
  const run = deps.run || runProcess;
  const ffmpegPath = deps.ffmpegPath || DEFAULT_FFMPEG;
  const ffmpegDir = path.dirname(ffmpegPath);
  const url = info?.webpageUrl || info?.url;
  if (!url) throw new Error('Video havolasi yo‘q');
  const needsAudio = Boolean(choice.needsAudio);
  const selector = needsAudio ? `${choice.formatId}+bestaudio/best` : choice.formatId;
  const outTemplate = path.join(outDir, 'video-src.%(ext)s');
  await runYtDlpWithRetry(
    bin,
    buildVideoDownloadArgs({ url, selector, outTemplate, ffmpegDir, merge: needsAudio }),
    { run, timeoutMs: deps.timeoutMs || DEFAULT_VIDEO_TIMEOUT_MS, retryDelayMs: deps.retryDelayMs },
  );
  const file = findDownloadedFile(outDir, 'video-src.');
  if (!file) throw new Error('Video fayl yuklanmadi');
  return file;
}

// ---------------------------------------------------------------------------
// ffmpeg: WAV (Shazam), MP3 (qo'shiq), MP4 (tanlangan sifat)
// ---------------------------------------------------------------------------
/** Media faylni (audio yoki video) Shazam uchun mono WAV ga aylantiradi. */
export async function decodeMediaFileToWav(inputPath, deps = {}) {
  const ffmpegPath = deps.ffmpegPath || DEFAULT_FFMPEG;
  const run = deps.run || runProcess;
  const { stdout } = await run(
    ffmpegPath,
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      inputPath,
      '-vn',
      '-ac',
      '1',
      '-ar',
      '44100',
      '-t',
      '90',
      '-f',
      'wav',
      'pipe:1',
    ],
    { timeoutMs: deps.timeoutMs || 60000, maxBuffer: 32 * 1024 * 1024 },
  );
  if (
    !stdout ||
    stdout.length < 64 ||
    stdout.subarray(0, 4).toString('latin1') !== 'RIFF'
  ) {
    throw new Error('Audio WAV ga aylanmadi');
  }
  return stdout;
}

/** ffmpeg -i chiqishidan davomiylikni soniyada oladi (ffprobe kerak emas). */
export async function probeDurationSec(filePath, deps = {}) {
  const ffmpegPath = deps.ffmpegPath || DEFAULT_FFMPEG;
  const run = deps.run || runProcess;
  try {
    const r = await run(ffmpegPath, ['-hide_banner', '-i', filePath], {
      timeoutMs: deps.timeoutMs || 20000,
    });
    return parseDurationFromFfmpeg(r.stderr || '');
  } catch (err) {
    return parseDurationFromFfmpeg(err?.stderr || '');
  }
}

export function parseDurationFromFfmpeg(stderr) {
  const m = /Duration:\s*(\d+):(\d+):([\d.]+)/i.exec(String(stderr || ''));
  if (!m) return 0;
  return Math.round(Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]));
}

/** Videodan qo'shiqni ajratib, ovoz balandligini tekislab MP3 qiladi. */
export async function extractMp3FromFile(inputPath, outPath, deps = {}) {
  const ffmpegPath = deps.ffmpegPath || DEFAULT_FFMPEG;
  const run = deps.run || runProcess;
  const metaArgs = [];
  if (deps.title) metaArgs.push('-metadata', `title=${String(deps.title).slice(0, 200)}`);
  if (deps.artist) metaArgs.push('-metadata', `artist=${String(deps.artist).slice(0, 200)}`);
  if (deps.album) metaArgs.push('-metadata', `album=${String(deps.album).slice(0, 200)}`);
  const base = ['-hide_banner', '-loglevel', 'error', '-y', '-i', inputPath, '-vn'];
  const tail = [
    '-c:a',
    'libmp3lame',
    '-b:a',
    '192k',
    '-ar',
    '44100',
    '-ac',
    '2',
    ...metaArgs,
    outPath,
  ];
  const timeoutMs = deps.timeoutMs || 120000;
  const customFilter = typeof deps.filter === 'string' ? deps.filter.trim() : '';
  const runWith = (af) =>
    run(ffmpegPath, [...base, ...(af ? ['-af', af] : []), ...tail], { timeoutMs });
  if (customFilter) {
    await runWith(customFilter);
  } else {
    try {
      await runWith('loudnorm=I=-16:TP=-1.5:LRA=11');
    } catch {
      // loudnorm ba'zi qisqa/jim audiolarda ishlamasligi mumkin — oddiy usulda qayta urinamiz.
      await runWith('');
    }
  }
  const st = await fs.promises.stat(outPath);
  if (!st.size) throw new Error('MP3 fayl bo‘sh');
  return outPath;
}

/** Qo'shiqning maxsus versiyalari (bass, 8D, slowed, nightcore) va ularning ffmpeg filtrlari. */
export const SONG_VERSIONS = [
  {
    id: 'bass',
    button: '🔊 Bass',
    name: 'Bass kuchaytirilgan',
    filter: 'bass=g=12:f=90:t=q:w=0.7,volume=1.1,alimiter=limit=0.95',
    tempo: 1,
    progress: "🔊 Bassni kuchaytiryapman... bir oz kutib tur ✨",
    caption:
      "🔊 <b>Bassni biroz kuchliroq qilib berdim</b> — eshitib ko'r 😌 yoqmasa, boshqasini ham tayyorlab beraman!",
  },
  {
    id: '8d',
    button: '🎧 8D',
    name: '8D audio',
    filter: 'aformat=channel_layouts=stereo,apulsator=hz=0.125:amount=1:width=1,aecho=0.8:0.88:40:0.25',
    tempo: 1,
    progress: "🎧 8D qilib tayyorlayapman... quloqchinni tayyorlab qo'y 😍",
    caption:
      "🎧 <b>8D qilib berdim — quloqchin taqib eshit!</b> Ovoz atrofingda aylanib yurgandek bo'ladi 😍",
  },
  {
    id: 'slowed',
    button: '🐢 Slowed',
    name: 'Slowed + reverb',
    filter: 'aresample=44100,asetrate=44100*0.85,aresample=44100,aecho=0.8:0.9:60|120:0.3|0.2',
    tempo: 0.85,
    progress: "🐢 Sekinroq versiyani tayyorlayapman... bir oz kutib tur 🌙",
    caption:
      "🐢 <b>Slowed + reverb qilib berdim...</b> sekinroq va xayoliy chiqdi, kechki payt choy bilan eshitishga zo'r 🌙",
  },
  {
    id: 'nightcore',
    button: '⚡ Nightcore',
    name: 'Nightcore',
    filter: 'aresample=44100,asetrate=44100*1.25,aresample=44100',
    tempo: 1.25,
    progress: "⚡ Nightcore qilyapman... tez bo'ladi, kuting 😄",
    caption:
      "⚡ <b>Nightcore qilib berdim!</b> Tezroq va sho'xroq bo'ldi, kayfiyatni darhol ko'taradi 😄",
  },
];

export function getSongVersion(id) {
  const key = String(id || '').trim().toLowerCase();
  return SONG_VERSIONS.find((v) => v.id === key) || null;
}

/** Qo'shiqning tanlangan versiyasini (bass/8D/slowed/nightcore) MP3 qilib tayyorlaydi. */
export async function extractVersionFromFile(inputPath, outPath, versionId, deps = {}) {
  const version = getSongVersion(versionId);
  if (!version) {
    const err = new Error("Noma'lum versiya");
    err.code = 'UNKNOWN_VERSION';
    throw err;
  }
  await extractMp3FromFile(inputPath, outPath, { ...deps, filter: version.filter });
  return { filePath: outPath, version };
}

function videoTranscodeArgs(inputPath, outPath, { targetHeight = 720, scaleFilter = '', maxBytes = null, durationSec = 0 } = {}) {
  const h = Math.max(144, Math.round(Number(targetHeight) || 720));
  const filter = scaleFilter || `scale=-2:${h}`;
  const base = [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-i',
    inputPath,
    '-vf',
    filter,
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-pix_fmt',
    'yuv420p',
  ];
  if (maxBytes && durationSec > 0) {
    const totalKbps = Math.max(220, Math.floor((maxBytes * 8) / durationSec / 1000));
    const videoKbps = Math.max(140, totalKbps - 128 - 12);
    base.push(
      '-b:v',
      `${videoKbps}k`,
      '-maxrate',
      `${videoKbps}k`,
      '-bufsize',
      `${videoKbps * 2}k`,
    );
  } else {
    base.push('-crf', '23');
  }
  base.push(
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-movflags',
    '+faststart',
    outPath,
  );
  return base;
}

/** Videoni h264/aac MP4 ga o'giradi, balandlikni aynan targetHeight qiladi va hajmni 45 MB ichida saqlaydi. */
export async function transcodeVideoToMp4(inputPath, outPath, targetHeight, deps = {}) {
  const ffmpegPath = deps.ffmpegPath || DEFAULT_FFMPEG;
  const run = deps.run || runProcess;
  const timeoutMs = deps.timeoutMs || DEFAULT_FFMPEG_TIMEOUT_MS;
  const maxBytes = Number(deps.maxBytes) || MAX_TELEGRAM_VIDEO_BYTES;
  const durationSec = Number(deps.duration) || (await probeDurationSec(inputPath, deps));
  const baseOpts = { targetHeight, scaleFilter: deps.scaleFilter || '', durationSec };
  await run(ffmpegPath, videoTranscodeArgs(inputPath, outPath, baseOpts), {
    timeoutMs,
  });
  let size = (await fs.promises.stat(outPath)).size;
  if (size <= maxBytes) return { filePath: outPath, size, reencoded: false };
  // Hajm katta bo'lsa, davomiylikka qarab bitrate cheklaymiz.
  const dur = durationSec || (await probeDurationSec(inputPath, deps)) || 30;
  const capped = `${outPath}.cap.mp4`;
  await run(
    ffmpegPath,
    videoTranscodeArgs(inputPath, capped, { ...baseOpts, maxBytes, durationSec: dur }),
    { timeoutMs },
  );
  size = (await fs.promises.stat(capped)).size;
  await fs.promises.rm(outPath, { force: true }).catch(() => {});
  await fs.promises.rename(capped, outPath);
  if (size > MAX_TELEGRAM_VIDEO_BYTES + 3 * 1024 * 1024) {
    const err = new Error('Video hajmi Telegram chegarasidan oshdi');
    err.code = 'FILE_TOO_LARGE';
    throw err;
  }
  return { filePath: outPath, size, reencoded: true };
}

/** Tanlangan sifat uchun chiqish o'lchamlari va ffmpeg scale filtrini hisoblaydi. */
function outputGeometry(info, choice, quality) {
  const src = (info?.formats || []).find((f) => f.formatId === choice.formatId);
  const sw =
    Number(src?.width) || Number(choice.sourcePixelWidth) || Number(choice.sourceWidth) || 0;
  const sh =
    Number(src?.height) || Number(choice.sourcePixelHeight) || Number(choice.sourceHeight) || 0;
  if (!sw || !sh) {
    const h = quality;
    const w = Math.max(2, Math.round(((9 / 16) * h) / 2) * 2);
    return { width: w, height: h, scaleFilter: `scale=-2:${h}` };
  }
  if (sw > sh) {
    // Gorizontal video: balandlik = sifat (masalan 1280x720 -> 720p).
    const w = Math.max(2, Math.round(((quality * sw) / sh) / 2) * 2);
    return { width: w, height: quality, scaleFilter: `scale=-2:${quality}` };
  }
  if (sh > sw) {
    // Vertikal video (Reels): kichik tomon = sifat (masalan 720x1280 -> 720p, 480x854 -> 480p).
    const h = Math.max(2, Math.round(((quality * sh) / sw) / 2) * 2);
    return { width: quality, height: h, scaleFilter: `scale=${quality}:-2` };
  }
  return { width: quality, height: quality, scaleFilter: `scale=${quality}:${quality}` };
}

/** Tanlangan sifatda tayyor MP4 fayl yasaydi (yt-dlp yuklab olish + ffmpeg). */
export async function prepareVideoAtQuality(info, targetHeight, deps = {}) {
  const quality = Number(targetHeight);
  const choice = chooseVideoFormat(info, quality);
  if (!choice) {
    const err = new Error(`${quality}p sifat mavjud emas`);
    err.code = 'QUALITY_UNAVAILABLE';
    err.availableHeights = availableVideoHeights(info);
    throw err;
  }
  if (!deps.outDir) throw new Error('outDir kerak');
  await fs.promises.mkdir(deps.outDir, { recursive: true });
  const geometry = outputGeometry(info, choice, quality);
  const srcPath = await downloadVideoSource(info, choice, deps);
  const outPath = path.join(deps.outDir, `video-${quality}p.mp4`);
  const duration = deps.duration ?? info.duration ?? 0;
  const res = await transcodeVideoToMp4(srcPath, outPath, quality, {
    ...deps,
    duration,
    scaleFilter: geometry.scaleFilter,
  });
  await fs.promises.rm(srcPath, { force: true }).catch(() => {});
  return {
    filePath: res.filePath,
    size: res.size,
    quality,
    width: geometry.width,
    height: geometry.height,
    sourceQuality: choice.sourceHeight,
    sourceHeight: choice.sourceHeight,
    sourceFormatId: choice.formatId,
  };
}

// ---------------------------------------------------------------------------
// O'xshash musiqa (Deezer + zaxira iTunes)
// ---------------------------------------------------------------------------
const TITLE_STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'to', 'for', 'with', 'feat', 'ft',
  'remix', 'edit', 'version', 'official', 'video', 'audio', 'lyrics', 'lyric', 'live',
  'radio', 'extended', 'mix', 'original', 'cover',
]);

export function normalizeTrackText(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, "'")
    .replace(/\((?:feat|ft|with)[^)]*\)|\[(?:feat|ft|with)[^\]]*\]/g, ' ')
    .replace(/\s+(?:feat\.?|ft\.?|featuring)\s+.+$/g, ' ')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function titleTokens(title) {
  const set = new Set();
  for (const w of normalizeTrackText(title).split(' ')) {
    if (w.length > 1 && !TITLE_STOP_WORDS.has(w)) set.add(w);
  }
  return set;
}

export function titleSimilarity(a, b) {
  const x = titleTokens(a);
  const y = titleTokens(b);
  if (!x.size || !y.size) return 0;
  let inter = 0;
  for (const w of x) if (y.has(w)) inter += 1;
  return inter / new Set([...x, ...y]).size;
}

/** Ikki qo'shiq matni bir xilmi (remix/feat tafovutlarini hisobga olgan holda). */
export function isSameTrack(a, b) {
  const ta = titleTokens(a?.title);
  const tb = titleTokens(b?.title || b?.trackName);
  const aa = normalizeTrackText(a?.artist);
  const ab = normalizeTrackText(b?.artist || b?.artistName);
  if (!ta.size || !tb.size) return false;
  let inter = 0;
  for (const w of ta) if (tb.has(w)) inter += 1;
  const titleMatch = inter / Math.max(ta.size, tb.size) >= 0.8;
  const artistMatch = !aa || !ab || aa === ab || aa.includes(ab) || ab.includes(aa);
  return titleMatch && artistMatch;
}

/**
 * O'xshashlik foizini hisoblaydi:
 * - bir xil artistning boshqa qo'shiqlari: 91–99%
 * - o'xshash (related) artistlarning qo'shiqlari: 76–92%
 * - nomi o'xshash bo'lsa kichik bonus; mashhurligi pastroq bo'lsa kichik chegirma.
 */
export function computeSimilarityScore({
  relation = 'related_artist',
  position = 0,
  relatedRank = 0,
  rank = 0,
  titleOverlap = 0,
} = {}) {
  const r = Math.max(0, Math.min(1, (Number(rank) || 0) / 1000000));
  const overlap = Math.max(0, Math.min(1, Number(titleOverlap) || 0));
  let score;
  if (relation === 'same_artist') {
    score = 96 - Math.max(0, Number(position) || 0) * 2 - Math.round((1 - r) * 3) + Math.min(2, Math.round(overlap * 2));
  } else {
    score = 90 - Math.max(0, Number(relatedRank) || 0) * 3 - Math.round((1 - r) * 5) + Math.min(2, Math.round(overlap * 2));
  }
  return Math.max(35, Math.min(99, Math.round(score)));
}

async function fetchJson(url, fetchImpl, timeoutMs = DEEZER_TIMEOUT_MS) {
  const res = await fetchImpl(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (legend-ai-bot)' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (json && json.error) throw new Error(String(json.error.message || 'API xatosi'));
  return json;
}

function deezerTrackToCandidate(t, extra = {}) {
  const artist = t?.artist?.name || extra.artist || '';
  return {
    title: String(t?.title || '').trim(),
    artist: String(artist).trim(),
    album: String(t?.album?.title || '').trim(),
    duration: Number(t?.duration) || 0,
    rank: Number(t?.rank) || 0,
    deezerId: t?.id ? String(t.id) : '',
    previewUrl: String(t?.preview || ''),
    source: 'deezer',
    ...extra,
  };
}

async function findSimilarOnDeezer(track, { fetchImpl, limit = 5, timeoutMs = DEEZER_TIMEOUT_MS } = {}) {
  const title = String(track?.title || '').trim();
  const artist = String(track?.artist || '').trim();
  if (!title) return [];
  const q = artist ? `track:"${title.replace(/"/g, ' ')}" artist:"${artist.replace(/"/g, ' ')}"` : `track:"${title.replace(/"/g, ' ')}"`;
  const search = await fetchJson(
    `https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=8`,
    fetchImpl,
    timeoutMs,
  );
  const found = Array.isArray(search?.data)
    ? search.data.find((t) => isSameTrack(track, { title: t.title, artist: t.artist?.name })) || search.data[0]
    : null;
  const artistId = found?.artist?.id;
  if (!artistId) return [];

  const [topSettled, relatedSettled] = await Promise.allSettled([
    fetchJson(`https://api.deezer.com/artist/${artistId}/top?limit=10`, fetchImpl, timeoutMs),
    fetchJson(`https://api.deezer.com/artist/${artistId}/related?limit=5`, fetchImpl, timeoutMs),
  ]);
  const sameTracks = topSettled.status === 'fulfilled' && Array.isArray(topSettled.value?.data)
    ? [...topSettled.value.data].sort((a, b) => (b.rank || 0) - (a.rank || 0))
    : [];
  const relatedArtists =
    relatedSettled.status === 'fulfilled' && Array.isArray(relatedSettled.value?.data)
      ? relatedSettled.value.data.slice(0, 5)
      : [];
  const relatedTops = await Promise.allSettled(
    relatedArtists.map((a) =>
      fetchJson(`https://api.deezer.com/artist/${a.id}/top?limit=2`, fetchImpl, timeoutMs),
    ),
  );

  const entries = [];
  const seenIds = new Set([found?.id ? String(found.id) : '', String(track?.deezerId || '')].filter(Boolean));
  const seenSig = new Set();
  const pushEntry = (cand, relation, pos, relatedRank) => {
    if (!cand.title || !cand.previewUrl) return;
    if (cand.deezerId && seenIds.has(cand.deezerId)) return;
    const sig = `${normalizeTrackText(cand.title)}|${normalizeTrackText(cand.artist)}`;
    if (seenSig.has(sig)) return;
    if (isSameTrack(track, cand)) return;
    const overlap = titleSimilarity(track.title, cand.title);
    const score = computeSimilarityScore({
      relation,
      position: pos,
      relatedRank,
      rank: cand.rank,
      titleOverlap: overlap,
    });
    seenSig.add(sig);
    if (cand.deezerId) seenIds.add(cand.deezerId);
    entries.push({ ...cand, relation, score });
  };

  sameTracks.forEach((t, idx) => {
    pushEntry(
      deezerTrackToCandidate(t, { artist: t?.artist?.name || found?.artist?.name || artist || track.artist }),
      'same_artist',
      idx,
      0,
    );
  });
  relatedTops.forEach((res, relIdx) => {
    if (res.status !== 'fulfilled') return;
    const relArtist = relatedArtists[relIdx];
    const list = Array.isArray(res.value?.data) ? res.value.data.slice(0, 2) : [];
    list.forEach((t, j) => {
      pushEntry(
        deezerTrackToCandidate(t, { artist: t?.artist?.name || relArtist?.name || '' }),
        'related_artist',
        j,
        relIdx,
      );
    });
  });

  entries.sort((a, b) => b.score - a.score || (b.rank || 0) - (a.rank || 0));
  return finalizeSimilar(entries, limit);
}

async function findSimilarOnItunes(track, { fetchImpl, limit = 5, timeoutMs = DEEZER_TIMEOUT_MS } = {}) {
  const title = String(track?.title || '').trim();
  const artist = String(track?.artist || '').trim();
  if (!title || !artist) return [];
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(artist)}&media=music&entity=song&limit=25&country=US`;
  const json = await fetchJson(url, fetchImpl, timeoutMs);
  const results = Array.isArray(json?.results) ? json.results : [];
  const entries = [];
  let pos = 0;
  for (const r of results) {
    if (!r || !r.previewUrl || !r.trackName) continue;
    const cand = {
      title: String(r.trackName).trim(),
      artist: String(r.artistName || '').trim(),
      album: String(r.collectionName || '').trim(),
      duration: Math.round((Number(r.trackTimeMillis) || 0) / 1000),
      rank: 800000,
      deezerId: '',
      previewUrl: String(r.previewUrl),
      source: 'itunes',
      itunesId: String(r.trackId || ''),
      relation: 'same_artist',
    };
    const aa = normalizeTrackText(artist);
    const ab = normalizeTrackText(cand.artist);
    if (!(ab === aa || ab.includes(aa) || aa.includes(ab))) continue;
    if (isSameTrack(track, cand)) continue;
    if (entries.some((e) => normalizeTrackText(e.title) === normalizeTrackText(cand.title))) continue;
    cand.score = computeSimilarityScore({
      relation: 'same_artist',
      position: pos,
      rank: cand.rank,
      titleOverlap: titleSimilarity(title, cand.title),
    });
    pos += 1;
    entries.push(cand);
  }
  entries.sort((a, b) => b.score - a.score);
  return finalizeSimilar(entries, limit);
}

function finalizeSimilar(entries, limit) {
  const out = [];
  let prev = Infinity;
  for (const e of entries) {
    if (!e || !e.previewUrl) continue;
    let score = Math.max(35, Math.min(99, Math.round(Number(e.score) || 0)));
    if (score >= prev) score = Math.max(35, prev - 1);
    if (out.some((o) => normalizeTrackText(o.title) === normalizeTrackText(e.title) && normalizeTrackText(o.artist) === normalizeTrackText(e.artist))) continue;
    prev = score;
    out.push({ ...e, score });
    if (out.length >= limit) break;
  }
  return out.map((e, i) => ({
    number: i + 1,
    score: e.score,
    title: e.title,
    artist: e.artist || '',
    album: e.album || '',
    duration: e.duration || 0,
    previewUrl: e.previewUrl,
    source: e.source || 'deezer',
    relation: e.relation || 'related_artist',
    deezerId: e.deezerId || '',
  }));
}

/** Tanilgan qo'shiqqa o'xshash 5 tagacha qo'shiqni foiz va preview havolasi bilan qaytaradi. */
export async function findSimilarSongs(track, { fetchImpl = fetch, limit = 5, timeoutMs = DEEZER_TIMEOUT_MS } = {}) {
  if (!track || !String(track.title || '').trim()) return [];
  const max = Math.max(1, Math.min(10, Number(limit) || 5));
  try {
    const deezer = await findSimilarOnDeezer(track, { fetchImpl, limit: max, timeoutMs });
    if (deezer.length) return deezer;
  } catch {
    // Deezer ishlamasa iTunes zaxirasini sinab ko'ramiz
  }
  try {
    return await findSimilarOnItunes(track, { fetchImpl, limit: max, timeoutMs });
  } catch {
    return [];
  }
}

/** Namuna (preview) audio faylini yuklab oladi. */
export async function fetchPreviewAudio(url, { fetchImpl = fetch, timeoutMs = PREVIEW_TIMEOUT_MS, maxBytes = PREVIEW_MAX_BYTES } = {}) {
  if (!/^https?:\/\//i.test(String(url || ''))) throw new Error('Namuna havolasi noto‘g‘ri');
  const res = await fetchImpl(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (legend-ai-bot)' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Namuna yuklanmadi: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (!buf.length) throw new Error('Namuna bo‘sh');
  if (buf.length > maxBytes) throw new Error('Namuna hajmi juda katta');
  return buf;
}

export function previewAudioExtension(item) {
  const u = String(item?.previewUrl || '');
  if (item?.source === 'itunes' || /\.m4a(?:\?|$)/i.test(u) || /\.aac(?:\?|$)/i.test(u)) return 'm4a';
  return 'mp3';
}

// ---------------------------------------------------------------------------
// Natija ko'rinishi va tugmalar
// ---------------------------------------------------------------------------
export function formatDurationUz(totalSec) {
  const sec = Math.max(0, Math.round(Number(totalSec) || 0));
  if (!sec) return '';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (!m) return `${s} soniya`;
  if (!s) return `${m} daqiqa`;
  return `${m} daqiqa ${s} soniya`;
}

/**
 * Instagram havolasi uchun birinchi savol: musiqa yoki video?
 * Faqat 2 ta tugma: 🎵 Musiqa / 🎬 Video.
 */
export function buildInstagramChoiceView({ token, info = {} } = {}) {
  const lines = ['🎬 <b>Mana bu video!</b>'];
  const uploader = clipText(info.uploader || '', 60);
  if (uploader) lines.push(`👤 ${escapeHtmlText(uploader)}`);
  const title = String(info.title || '').trim();
  if (title && !/^video by\b/i.test(title)) {
    lines.push(`📝 ${escapeHtmlText(clipText(title, 100))}`);
  }
  const durLabel = formatDurationUz(info.duration);
  if (durLabel) lines.push(`⏱ ${durLabel}`);
  lines.push('', "Nima qilib beray — musiqasini topib beraymi yoki videoni o'zini tayyorlaymi? 😊");
  return {
    text: lines.join('\n'),
    keyboard: [
      [
        { text: '🎵 Musiqa', callback_data: `mus:music:${token}` },
        { text: '🎬 Video', callback_data: `mus:video:${token}` },
      ],
    ],
  };
}

/** Video sifati tanlovi: 4 ta sifat tugmasi va eng pastda ⬅️ Orqaga. */
export function buildInstagramQualityView({ token } = {}) {
  return {
    text: '🎬 Qaysi sifatda tayyorlay? Birini tanla 👇',
    keyboard: [
      MEDIA_QUALITIES.map((h) => ({
        text: `📹 ${h}p`,
        callback_data: `mus:vid:${token}:${h}`,
      })),
      [{ text: '⬅️ Orqaga', callback_data: `mus:back:${token}` }],
    ],
  };
}

/**
 * Instagram musiqasi natija kartasi (foizsiz, tanlash tugmalari bilan):
 * - Qo'shiq topilsa: 1️⃣ qo'shiq nomi tugmasi, tagida 2️⃣ «Shunga mos» va 3️⃣ o'xshash
 *   qo'shiq tugmasi, keyin 2 tadan qilib Bass/8D/Slowed/Nightcore va ⬅️ Orqaga.
 * - Qo'shiq topilmasa: faqat ✂️ «Musiqani kesib berish», versiya qo'shimchalari va Orqaga.
 */
export function buildInstagramMusicResultView({
  token = '',
  track = null,
  similar = [],
  songStatus = '',
} = {}) {
  const lines = [];
  const title = String(track?.title || '').trim();
  const artist = String(track?.artist || '').trim();
  const sims = (Array.isArray(similar) ? similar : []).slice(0, 2);
  const keyboard = [];
  const versionButtons = SONG_VERSIONS.map((v) => ({
    text: v.button,
    callback_data: `mus:ver:${token}:${v.id}`,
  }));
  const versionRows = [];
  for (let i = 0; i < versionButtons.length; i += 2) {
    versionRows.push(versionButtons.slice(i, i + 2));
  }
  const backRow = [{ text: '⬅️ Orqaga', callback_data: `mus:back:${token}` }];

  if (title) {
    lines.push("🎵 <b>Topdim!</b> Bu qo'shiq:");
    lines.push(
      `🎧 <b>${escapeHtmlText(clipText(title, 90))}</b>${artist ? ` — ${escapeHtmlText(clipText(artist, 70))}` : ''}`,
    );
    lines.push('');
    lines.push("1️⃣ To'liq musiqa — 1-tugmada 👇");
    if (sims[0]) {
      const a = sims[0].artist ? ` — ${escapeHtmlText(clipText(sims[0].artist, 45))}` : '';
      lines.push(`2️⃣ Shunga mos: <b>${escapeHtmlText(clipText(sims[0].title, 55))}</b>${a}`);
    }
    if (sims[1]) {
      const a = sims[1].artist ? ` — ${escapeHtmlText(clipText(sims[1].artist, 45))}` : '';
      lines.push(`3️⃣ Yana bir o'xshashi: <b>${escapeHtmlText(clipText(sims[1].title, 55))}</b>${a}`);
    }
    if (!sims.length) lines.push("😔 O'xshashini topa olmadim, lekin asl qo'shiq 1-tugmada 😊");
    lines.push('', "😍 Bass, 8D, Slowed yoki Nightcore kerak bo'lsa — qo'shimcha tugmalarni bos 🎶");

    // 1-tugma: 1-chi natijadagi qo'shiq nomi (to'liq musiqa)
    keyboard.push([
      {
        text: `1️⃣ ${clipText(title, 28)}`,
        callback_data: `mus:play:${token}:1`,
      },
    ]);
    // 1-tugma tagida 2 ta tugma: «Shunga mos» (2️⃣) va 3️⃣ o'xshash qo'shiq
    if (sims[0] || sims[1]) {
      const simRow = [];
      if (sims[0]) {
        simRow.push({ text: '2️⃣ Shunga mos', callback_data: `mus:play:${token}:2` });
      }
      if (sims[1]) {
        simRow.push({
          text: `3️⃣ ${clipText(sims[1].title || "O'xshash qo'shiq", 24)}`,
          callback_data: `mus:play:${token}:3`,
        });
      }
      keyboard.push(simRow);
    }
    keyboard.push(...versionRows);
    keyboard.push(backRow);
    return { text: lines.join('\n').slice(0, 4096), keyboard };
  }

  if (songStatus === 'error') {
    lines.push(
      "😕 Qo'shiqni aniqlashda xatolik chiqdi... lekin videodagi musiqani to'liq kesib beraman 👇",
    );
  } else {
    lines.push("😔 Qo'shiqni aniqlay olmadim... lekin videodagi musiqani to'liq kesib beraman 👇");
  }
  lines.push('', "😍 Bass, 8D, Slowed yoki Nightcore kerak bo'lsa — qo'shimcha tugmalarni bos 🎶");

  // Qo'shiq topilmasa: faqat kesib berish + qo'shimcha versiyalar + Orqaga
  keyboard.push([{ text: '✂️ Musiqani kesib berish', callback_data: `mus:cut:${token}` }]);
  keyboard.push(...versionRows);
  keyboard.push(backRow);
  return { text: lines.join('\n').slice(0, 4096), keyboard };
}

/** Xatoni foydalanuvchiga tushunarli o'zbekcha xabarga aylantiradi. */
export function describeMediaError(err) {
  const raw = `${err?.code || ''} ${err?.message || ''} ${err?.stderr || ''}`.toLowerCase();
  if (raw.includes('quality_unavailable') || raw.includes('sifat mavjud emas')) {
    const h = err?.availableHeights?.length ? ` Mavjud: ${err.availableHeights.map((x) => `${x}p`).join(', ')}.` : '';
    return `⚠️ Bu videoda bunday sifat yo'q, boshqasini tanlab ko'r 🙂.${h}`;
  }
  if (raw.includes('file_too_large') || raw.includes('telegram chegarasidan')) {
    return "😕 Fayl 50 MB (Telegram chegarasi)dan oshib ketdi... pastroq sifat yoki qisqaroq variantni tanlab ko'r.";
  }
  if (raw.includes('no_video') || raw.includes('video topilmadi')) {
    return '🎬 Bu havolada video topilmadi... Instagram Reel yoki video post havolasini yuborib ko\'r 🙂';
  }
  if (/login|checkpoint|cookie|rate.?limit|too many requests|429|401|403/.test(raw)) {
    return '🔒 Instagram hozir bu havolani berishni cheklab qo\'ydi (429). Bir oz kutib qayta urinib ko\'r yoki boshqa public reel yubor 🙂';
  }
  if (/private|unavailable|not available|does not exist|not found|404/.test(raw)) {
    return '🙈 Bu post yopiq yoki o\'chirilgan. Public Instagram havolasini yuborib ko\'r.';
  }
  if (/vaqt tugadi|timeout|etimedout/.test(raw)) {
    return '⏱ Yuklab olish juda uzoq cho\'zilib ketdi... bir oz kutib qayta urinib ko\'r.';
  }
  return '😕 Havolani o\'qib bo\'lmadi. Instagram havolasi to\'g\'ri va public ekanini tekshirib, qayta yuboring.';
}
