/**
 * 🔄 Bot Watchdog - 24/7 ishlash uchun
 * 
 * Bu skript botni doimiy ravishda tekshirib turadi va
 * xatolik yuz bersa, avtomatik qayta ishga tushiradi.
 * 
 * Ishga tushirish: node watchdog.js
 */

import { spawn } from 'child_process';
import { writeFileSync, existsSync, readFileSync } from 'fs';

const LOG_FILE = 'bot-watchdog.log';
const RESTART_DELAY = 5000; // 5 soniya

let botProcess = null;
let restartCount = 0;
let lastRestart = Date.now();

function log(message) {
  const timestamp = new Date().toLocaleString('uz-UZ');
  const logMessage = `[${timestamp}] ${message}`;
  console.log(logMessage);
  
  try {
    const existingLog = existsSync(LOG_FILE) ? readFileSync(LOG_FILE, 'utf8') : '';
    writeFileSync(LOG_FILE, existingLog + logMessage + '\n');
  } catch (e) {
    // Log yozishda xato bo'lsa, e'tiborsiz qoldiramiz
  }
}

function startBot() {
  log('🚀 Bot ishga tushmoqda...');
  
  botProcess = spawn('node', ['bot.js'], {
    stdio: 'inherit',
    env: process.env
  });
  
  botProcess.on('exit', (code, signal) => {
    log(`⚠️ Bot to'xtadi. Kod: ${code}, Signal: ${signal}`);
    
    // Agar bot 10 soniyadan kam ishlagan bo'lsa, ko'p marta qayta ishga tushirish
    const timeSinceLastRestart = Date.now() - lastRestart;
    if (timeSinceLastRestart < 10000) {
      restartCount++;
      if (restartCount > 5) {
        log('❌ Bot juda ko\'p marta qayta ishga tushdi. 1 daqiqa kutish...');
        setTimeout(() => {
          restartCount = 0;
          startBot();
        }, 60000);
        return;
      }
    } else {
      restartCount = 0;
    }
    
    lastRestart = Date.now();
    
    log(`🔄 ${RESTART_DELAY / 1000} soniyadan keyin qayta ishga tushiriladi...`);
    setTimeout(startBot, RESTART_DELAY);
  });
  
  botProcess.on('error', (err) => {
    log(`❌ Bot xatosi: ${err.message}`);
  });
}

// Signal handling
process.on('SIGINT', () => {
  log('🛑 Watchdog to\'xtatildi (SIGINT)');
  if (botProcess) {
    botProcess.kill('SIGINT');
  }
  process.exit(0);
});

process.on('SIGTERM', () => {
  log('🛑 Watchdog to\'xtatildi (SIGTERM)');
  if (botProcess) {
    botProcess.kill('SIGTERM');
  }
  process.exit(0);
});

// Watchdog ni ishga tushirish
log('👁 Watchdog ishga tushdi - 24/7 monitoring faol');
startBot();
