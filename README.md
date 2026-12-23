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

## Kunlik rejim (Toshkent, UTC+5) — bot 24/7 ishlaydi

| Vaqt | Voqea |
| --- | --- |
| **Har daqiqada** | ⏰ Eslatmalar: belgilangan vaqt kelganda darhol yuboriladi. Bot o'chib qolsa yoki deploy bo'lsa, **60 daqiqagacha** kechikib bo'lsa ham yetib boradi (kechikish oynasi `REMINDER_CATCHUP_MINUTES`). |
| **06:30** | 🌅 Ertalabki xabar: sana, ob-havo, bugungi darslar (bo'lsa, aks holda «dars yo'q»), bugungi eslatmalar, bajarilmagan vazifalar. Kechikish oynasi: 06:30–10:30. |
| **23:00** | 🌙 To'liq kunlik hisobot: ob-havo (ertangi kun bilan), bugungi darslar va holati, eslatmalar, vazifalar (bugun bajarilganlari bilan), yozuvlar, ertangi darslar, jadval sinxron holati, 24/7 rejim. Kechikish oynasi: 23:00–23:50. |

Har bir chatga rejalashtirilgan xabar kuniga bir marta yuboriladi (`scheduledLast` holatda saqlanadi).

- `/digest` — ertalabki xabarni hoziroq ko'rish; `/digest on` / `/digest off` — obuna.
- `/hisobot` (yoki `/report`) — kunlik hisobotni hoziroq ko'rish; `/hisobot on` / `/hisobot off` — obuna.

## ⏰ Eslatmalar

- `/reminder matn` → vaqtni kiriting (`14:30`, `1430` yoki `14.30`) — har kuni shu vaqtda eslatma keladi.
- `/reminders` — barcha eslatmalar ro'yxati; har birida **🧪 sinash** va **🗑 o'chirish** tugmalari bor.
- Yaratilgandan keyin tasdiq xabarida ham **🧪 Hozir sinash** va **🗑 O'chirish** tugmalari chiqadi.
- Eslatma yuborilganda «✅ Qabul qildim» tugmasi bilan chiroyli xabar keladi.
- Eslatma matni va vaqti tekshiriladi; mavjud eslatmalar `lastFired` orqali kuniga bir marta yuboriladi (takror yuborilmaydi).
- Kechikish oynasi (standart 60 daqiqa): bot vaqtincha o'chib qolgan bo'lsa ham, eslatma o'tkazib yuborilmaydi. Yarim tundan keyingi kechikish ham to'g'ri hisoblanadi (masalan, 23:55 eslatmasi 00:10 da yuborilishi mumkin).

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
| `REMINDER_CATCHUP_MINUTES` | Eslatma kechikish oynasi, daqiqada (standart `60`, maks. `240`) |
| `WEATHER_CITY` | Asosiy shahar (standart `Toshkent`) |
| `WEATHER_ENABLED` | `0`/`false` bo'lsa ob-havo o'chiriladi |
| `SST_SCHEDULE_URL` | SST jadval manbasi (standart yuqoridagi raw URL) |
| `RENDER_API_KEY` | Render API kaliti — yangi obunachilarni `DIGEST_CHAT_IDS` ga avtomatik yozish uchun |
| `RENDER_SERVICE_ID` | Render xizmat ID'si (avtomatik sinxronlash uchun) |
| `GH_STATE_TOKEN` | GitHub tokeni — holatni xususiy repo'ga saqlash uchun |
| `GH_STATE_REPO` | Holat saqlanadigan xususiy repo (masalan `user/legend-ai-bot-data`) |
| `GH_STATE_PATH` | Holat fayli nomi (standart: `bot-data.json`) |
| `PORT` | Hosting beradigan port (health-check server uchun) |
| `SELF_PING_URL` | Bot o'zini ping qiladigan manzil (Render'da `RENDER_EXTERNAL_URL` avtomatik beriladi) |
| `SELF_PING_INTERVAL_SEC` | Self-ping oralig'i, soniyada (standart `300` = 5 daqiqa) |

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

## Render'ga joylashtirish — 24/7 rejim

- Runtime: Node
- Build command: `npm install --omit=dev`
- Start command: `npm start`
- Health check path: `/`
- Environment variables: `BOT_TOKEN`, `BOT_PASSWORD`, `QWEN_API_KEY` (ixtiyoriy)

Render bepul web service 15 daqiqa harakatsizlikdan keyin uxlab qoladi. Bot **24/7** ishlashi uchun
3 qatlamli uyg'oq ushlash ishlatiladi:

- **Self-ping (asosiy):** bot uyg'oq bo'lganda har 5 daqiqada o'zining `RENDER_EXTERNAL_URL` manzilini
  ping qiladi (`SELF_PING_URL` yoki Render avtomatik beradigan `RENDER_EXTERNAL_URL`). Shu sababli uyg'ongan
  bot keyin uxlab qolmaydi. Holatni ko'rish: `GET https://cslegend-ai-bot.onrender.com/status`.
- **Tashqi pinger:** `cron-job.org` kabi xizmat **24/7, har 1–5 daqiqada**
  `https://cslegend-ai-bot.onrender.com/` manzilini ping qilsa, bot uxlab qolgan bo'lsa ham darhol uyg'onadi.
- **GitHub Actions:** `.github/workflows/keep-alive.yml` — `*/5 * * * *` (UTC), qo'shimcha zaxira.
  (GitHub Actions cron ba'zan kechikadi, shuning uchun yagona pinger sifatida ishonib bo'lmaydi.)
- Eslatmalar tunda ham ishlaydi: bot uxlamagani uchun 23:00–06:00 oralig'idagi eslatmalar ham
  o'z vaqtida yetib boradi.
- ⚠️ Render bepul planda har bir workspace'ga oyiga **750 soat** beriladi. Shu sababli `legend-ai-bot`
  alohida (yangi) Render workspace'da, boshqa botlar esa eski workspace'da turadi. Bitta workspace'da
  bir nechta uyg'oq xizmat bo'lsa, limit tugab, barcha xizmatlar oy oxirigacha to'xtatiladi.
- Eski `legend-ai-bot.onrender.com` manzili ishlatilmaydi (xizmat o'chirilgan); yangi manzil —
  `https://cslegend-ai-bot.onrender.com/`.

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
