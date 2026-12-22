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
| `DIGEST_CHAT_IDS` | Ertalabki xabar doimiy yuboriladigan chat ID'lar (vergul bilan) |
| `OWNER_NAME` | Ertalabki xabarda ishlatiladigan ism (ixtiyoriy) |
| `RENDER_API_KEY` | Render API kaliti — yangi obunachilarni `DIGEST_CHAT_IDS` ga avtomatik yozish uchun |
| `RENDER_SERVICE_ID` | Render xizmat ID'si (avtomatik sinxronlash uchun) |
| `GH_STATE_TOKEN` | GitHub tokeni — holatni xususiy repo'ga saqlash uchun |
| `GH_STATE_REPO` | Holat saqlanadigan xususiy repo (masalan `user/legend-ai-bot-data`) |
| `GH_STATE_PATH` | Holat fayli nomi (standart: `bot-data.json`) |
| `PORT` | Hosting beradigan port (health-check server uchun) |

### Avtomatik saqlash

- Foydalanuvchi parol bilan kirganda avtomatik obunachi bo'ladi va bot uning chat ID'sini
  Render env'dagi `DIGEST_CHAT_IDS` ga o'zi yozib qo'yadi (qayta deploy/restartdan keyin ham saqlanadi).
- Vazifalar, eslatmalar, obunachilar va yuborilgan xabarlar tarixi `GH_STATE_TOKEN` orqali
  GitHub'dagi xususiy repo'ga saqlanadi va bot ishga tushganda o'sha yerdan tiklanadi.
  Tokenlar berilmasa, ma'lumotlar faqat lokal `bot-data.json` faylida saqlanadi.

## Ertalabki xabar (digest)

Har kuni Toshkent vaqti bilan **05:00** va **07:00** da obunachilarga quyidagilar yuboriladi:

- Toshkent shahri ob-havosi: hozirgi harorat, kunduzi/kechasi harorati, yomg'ir va qor ehtimoli (foizda), namlik, shamol;
- bugungi eslatmalar (vaqti bilan);
- bajarilmagan muhim vazifalar ro'yxati.

Botga parol bilan kirgan foydalanuvchi avtomatik obunachi bo'ladi. `/digest` —
xabarni hoziroq ko'rish, `/digest off` / `/digest on` — o'chirish/yoqish.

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
