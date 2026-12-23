# 🤖 LEGEND AI — @cslegend_ai_bot

Kunlik yordamchi Telegram bot: AI suhbat, SST-101 dars jadvali, ob-havo, vaqt,
vazifalar, yozuvlar, eslatmalar, kunlik hisobot, kalkulyator, tarjimon, o'yin va boshqalar.

## Pastki menyu tugmalari

Kirgandan keyin pastda doimiy tugmalar chiqadi:

- 🌤 Ob-havo · 🕐 Vaqt
- 📋 Vazifalar · 📝 Yozuvlar
- 💭 Iqtibos · 📊 Hisobot
- 🔑 Parol qo'shish · ❓ Yordam

Xuddi shu bo'limlarni matn bilan yozish ham mumkin («ob havo», «vaqt», «vazifalar»,
«yozuvlar», «iqtibos», «hisobot», «parollar», «yordam»).

## 📋 Vazifalar (inline tugmalar)

- «📋 Vazifalar» bosilganda: **➕ Vazifa qo'shish** va **📋 Vazifalar ro'yxati (N ta)**.
- Ro'yxatda barcha vazifalar raqam va holat belgisi bilan ko'rsatiladi; tagida shu
  raqamli tugmalar chiqadi. Raqamli tugmani bosganda vazifa kartasi ochiladi:
  **✅ Bajarildi** · **⏭ Qoldirildi** · **🏁 Tugatildi** · **🗑 O'chirish**.
- Yangi vazifa qo'shilgach xabarda darhol **🗑 O'chirish** va **📋 Vazifani ochish** tugmalari chiqadi.
- **🏁 Tugatilgan** vazifalar **48 soatdan so'ng avtomatik o'chiriladi** (har 20 soniyada
  tekshiriladi; qolgan vaqt ro'yxat va kartada ko'rsatiladi).
- Eski buyruqlar ham ishlaydi: `/todo`, `/todo matn`, `/done N`, `/del N`.

## 🔐 Parollar seyfi

- «🔑 Parol qo'shish» tugmasi (yoki `/parollar`):
  **➕ Parol qo'shish** va **📋 Parollar ro'yxati**.
- Qo'shishda avval **parol nomi (majburiy)**, so'ng **parol** kiritiladi. Parol xabari
  bot tomonidan o'chirilishga harakat qilinadi, ro'yxatda parollar yashirin turadi
  (ko'rish uchun 👁 tugmasi, o'chirish uchun 🗑 tugmasi).
- Parollar holat faylida (`GH_STATE_TOKEN` orqali xususiy repo'da yoki lokal
  `bot-data.json`da) saqlanadi — repo albatta **xususiy** bo'lishi kerak.

## Kunlik rejim (Toshkent, UTC+5)

| Vaqt | Voqea |
| --- | --- |
| **06:30** | 🌅 Ertalabki xabar: sana, ob-havo, bugungi darslar (bo'lsa, aks holda «dars yo'q»), bugungi eslatmalar, bajarilmagan vazifalar. Kechikish oynasi: 06:30–10:30. |
| **23:00** | 🌙 To'liq kunlik hisobot: ob-havo (ertangi kun bilan), bugungi darslar va holati, eslatmalar, vazifalar (bugun bajarilganlari bilan), yozuvlar, ertangi darslar, jadval sinxron holati, uyqu rejimi. Kechikish oynasi: 23:00–23:50. |
| **23:00–06:00** | 😴 Uyqu rejimi — tashqi ping yuborilmaydi, Render bepul serveri uxlaydi. |

Har bir chatga xabar kuniga bir marta yuboriladi (`scheduledLast` holatda saqlanadi).

- `/digest` — ertalabki xabarni hoziroq ko'rish; `/digest on` / `/digest off` — obuna.
- `/hisobot` (yoki `/report`) — kunlik hisobotni hoziroq ko'rish; `/hisobot on` / `/hisobot off` — obuna.

## Dars jadvali (SST-101)

- Manba: `https://raw.githubusercontent.com/wsibrohim-stack/sst-jadval-bot/data/schedule.json`
  (o'zgartirish: `SST_SCHEDULE_URL`). 5 daqiqa kesh, xato bo'lsa eski nusxa ishlatiladi.
- `/bugun` — bugungi darslar, `/ertaga` — ertangi darslar.
- AI jadval ma'lumotini **faqat savol jadvalga aloqador bo'lsa** (bugun/ertaga/indin/hozir,
  hafta kuni, «dars», «jadval», «hafta» va h.k.) oladi. Umumiy savollarda jadval qo'shilmaydi.
- AI promptiga Toshkent sanasi/vaqti, shaxsiy eslatmalar/vazifalar/yozuvlar ham qo'shiladi.

## Ob-havo

- Asosiy manba: `wttr.in` (j1), zaxira: Open-Meteo (geokodlash + prognoz).
- Ma'lumot olinmasa «Ob-havo ma'lumotini olib bo'lmadi» deb yoziladi — soxta/taxminiy ma'lumot yo'q.

## Muhit o'zgaruvchilari

| Nomi | Tavsif |
| --- | --- |
| `BOT_TOKEN` | Telegram bot tokeni (majburiy) |
| `BOT_PASSWORD` | Botga kirish paroli (standart: `aix_917`) |
| `QWEN_API_KEY` | Alibaba DashScope (Qwen) API kaliti (`sk-...`). Berilmasa, zaxira AI xizmatidan foydalaniladi |
| `QWEN_MODEL` | Qwen modeli (standart: `qwen-plus`) |
| `QWEN_BASE_URL` | Ixtiyoriy, OpenAI-mos endpoint |
| `DIGEST_CHAT_IDS` | Obunachilar chat ID'lari (vergul bilan) |
| `OWNER_NAME` | Xabarlarda ishlatiladigan ism (ixtiyoriy) |
| `MORNING_TIME` | Ertalabki xabar vaqti (standart `06:30`) |
| `FULL_REPORT_TIME` | Kunlik hisobot vaqti (standart `23:00`) |
| `NIGHT_FROM` / `MORNING_FROM` | Uyqu rejimi chegaralari (standart `23:00` / `06:00`) |
| `WEATHER_CITY` | Asosiy shahar (standart `Toshkent`) |
| `WEATHER_ENABLED` | `0`/`false` bo'lsa ob-havo o'chiriladi |
| `SST_SCHEDULE_URL` | SST jadval manbasi (standart yuqoridagi raw URL) |
| `RENDER_API_KEY` | Render API kaliti — yangi obunachilarni `DIGEST_CHAT_IDS` ga avtomatik yozish uchun |
| `RENDER_SERVICE_ID` | Render xizmat ID'si (avtomatik sinxronlash uchun) |
| `GH_STATE_TOKEN` | GitHub tokeni — holatni xususiy repo'ga saqlash uchun |
| `GH_STATE_REPO` | Holat saqlanadigan xususiy repo (masalan `user/legend-ai-bot-data`) |
| `GH_STATE_PATH` | Holat fayli nomi (standart: `bot-data.json`) |
| `PORT` | Hosting beradigan port (health-check server uchun) |

### Avtomatik saqlash

- Foydalanuvchi parol bilan kirganda avtomatik obunachi bo'ladi va bot uning chat ID'sini
  Render env'dagi `DIGEST_CHAT_IDS` ga o'zi yozib qo'yadi (qayta deploy/restartdan keyin ham saqlanadi).
- Vazifalar, yozuvlar, eslatmalar, parollar seyfi, obunachilar, yuborilgan xabarlar (`scheduledLast`) `GH_STATE_TOKEN`
  orqali GitHub'dagi xususiy repo'ga saqlanadi va bot ishga tushganda o'sha yerdan tiklanadi.
  Tokenlar berilmasa, ma'lumotlar faqat lokal `bot-data.json` faylida saqlanadi.

## Lokal ishga tushirish

```bash
npm install
# .env faylini yarating:
# BOT_TOKEN=...
# BOT_PASSWORD=...
# QWEN_API_KEY=sk-...   (ixtiyoriy)
npm run bot
```

## Render'ga joylashtirish va uyqu rejimi

- Runtime: Node
- Build command: `npm install --omit=dev`
- Start command: `npm start`
- Health check path: `/`
- Environment variables: `BOT_TOKEN`, `BOT_PASSWORD`, `QWEN_API_KEY` (ixtiyoriy)

Render bepul plani 15 daqiqa harakatsizlikdan keyin uxlab qoladi. Uyqu rejimi uchun
tashqi ping faqat **06:00–22:55 (Toshkent)** oralig'ida yuboriladi:

- GitHub Actions: `.github/workflows/keep-alive.yml` — `*/5 1-17 * * *` (UTC) = 06:00–22:55 Toshkent.
- cron-job.org kabi tashqi xizmat ham xuddi shu oraliqda (06:00–22:55 Toshkent) ishlashi kerak.
  Tunda ping yuborilsa, bot uxlamaydi va 23:00 hisobotdan keyin ham server sarflanadi.
- 22:55 dagi oxirgi ping Render'ni 23:10 gacha uyg'oq ushlaydi — 23:00 kunlik hisobot yetib boradi.
- Tonggi 06:00 dagi ping botni uyg'otadi, 06:30 da ertalabki xabar yuboriladi.

## Buyruqlar

- AI: `/ai <savol>`, `/cancel`
- Jadval: `/bugun`, `/ertaga`
- Vaqt/ob-havo: `/time`, `/weather [shahar]`, `/quote`
- Vazifalar: `/todo [matn]`, `/done N`, `/del N` (tugmalar bilan ham boshqariladi)
- Parollar: `/parollar` (seyf menyusi; qo'shish tugmalar orqali)
- Yozuvlar: `/note [matn]`, `/notes`, `/delnote N`
- Eslatmalar: `/reminder [matn]`, `/reminders`
- Obuna: `/digest [on|off]`, `/hisobot [on|off]` (`/report`)
- Boshqa: `/calc`, `/translate`, `/random`, `/password`, `/game`, `/stats`, `/logout`, `/help`
