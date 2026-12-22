# 🤖 LEGEND AI — Telegram bot

Kunlik yordamchi Telegram bot: AI suhbat, vazifalar, eslatmalar, kalkulyator,
tarjimon, ob-havo, o'yin va boshqalar.

## Muhit o'zgaruvchilari

| Nomi | Tavsif |
| --- | --- |
| `BOT_TOKEN` | Telegram bot tokeni (majburiy) |
| `BOT_PASSWORD` | Botga kirish paroli (standart: `aix_917`) |
| `QWEN_API_KEY` | Alibaba DashScope (Qwen) API kaliti (`sk-...`). Berilmasa, zaxira AI xizmatidan foydalaniladi |
| `QWEN_MODEL` | Qwen modeli (standart: `qwen-plus`) |
| `QWEN_BASE_URL` | Ixtiyoriy, OpenAI-mos endpoint |
| `PORT` | Hosting beradigan port (health-check server uchun) |

## Lokal ishga tushirish

```bash
npm install
# .env faylini yarating:
# BOT_TOKEN=...
# BOT_PASSWORD=...
# QWEN_API_KEY=sk-...   (ixtiyoriy)
npm run bot
```

## Render'ga joylashtirish

- Runtime: Node
- Build command: `npm install --omit=dev`
- Start command: `npm start`
- Health check path: `/`
- Environment variables: `BOT_TOKEN`, `BOT_PASSWORD`, `QWEN_API_KEY` (ixtiyoriy)

Render bepul plani 15 daqiqa harakatsizlikdan keyin uxlab qoladi — bot doim
uyg'oq turishi uchun service URL manzilini tashqi cron (masalan, cron-job.org)
orqali har 5–10 daqiqada tekshirib turing.
