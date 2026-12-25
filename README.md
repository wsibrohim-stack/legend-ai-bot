# 🤖 LEGEND AI — @cslegend_ai_bot

Kunlik yordamchi Telegram bot: AI suhbat, ovozli xabarlar, qo'shiqni aniqlash, SST-101 dars jadvali,
ob-havo, valyuta kursi, vazifalar, kundalik, eslatmalar, tug'ilgan kunlar, hujjat/to'lov muddatlari,
kunlik hisobot, kalkulyator, tarjimon, o'yin va boshqalar.

## Pastki menyu tugmalari

Kirgandan keyin pastda doimiy tugmalar chiqadi:

- 🌤 Ob-havo · 📋 Vazifalar
- 📔 Kundalik · 📊 Hisobot
- 🔑 Parol qo'shish · 🗂 Ma'lumotlarim
- 🎂 Tug'ilgan kunlar · 🧾 Muddatlar
- 💱 Valyuta kursi · ❓ Yordam

«❓ Yordam» bosilganda neon uslubidagi rasm va chiroyli sarlavhali matn, so'ng to'liq
yo'riqnoma yuboriladi.

Xuddi shu bo'limlarni matn bilan yozish ham mumkin («ob havo», «vazifalar»,
«kundalik», «hisobot», «parollar», «ma'lumotlarim», «tug'ilgan kunlar», «muddatlar»,
«valyuta kursi», «yordam»). Eski «yozuvlar» so'zi ham «Kundalik» bo'limini ochadi.

## 💬 Odamdek muloqot va avtomatik xotira

- AI javoblari «🤔 O'ylayapman...» va «🤖 AI javobi:» sarlavhalarisiz keladi: avval
  «yozmoqda...» indikatori ko'rinadi, javob 2–3 ta qisqa xabarga bo'linib, birinchisi
  savolingizga reply qilib yuboriladi. «Yozmoqda...» holati uzoq ishlarda ham (AI javobi,
  ovozni matnga o'girish, qo'shiqni aniqlash, Instagram/media tayyorlash) har ~4 soniyada
  yangilanib turadi. Kutish cho'zilib ketsa, xabar odamdek yangilanadi: «yana ozgina qoldi»,
  «internetim qotib qoldi shekilli... uzur», «internetim sekinligi uchun uzur...».
  Telegram'ning «bot» belgisi platforma tomonidan majburiy qo'yiladi va uni olib tashlab
  bo'lmaydi; faqat yozish holati odamnikidek ko'rsatiladi. Pastki menyu tugmalari
  avvalgidek qoladi.
- AI o'zini **18 yoshli quvnoq qiz yordamchi** sifatida tanishtiradi: iliq, nafis, jonli va
  ba'zan anime qizlaridek xushchaqchaq ohangda, lekin sun'iy bo'lmagan tabiiy uslubda. Uslub
  samimiy va tirik odamdek: qisqa tabiiy jumlalar, sizning uslubingizga (sen/siz, qisqa/uzun)
  moslashadi, ortiqcha ro'yxat, qolip javoblar va «X tayyorlanmoqda» kabi robotik gaplardan
  qochadi. Ovozli javob ham qiz ovozida (yengil jonli ohang bilan) beriladi. Qo'shiqni aniqlash,
  Instagram video va musiqa tayyorlash xabarlari ham xuddi shu tabiiy qiz ohangida yoziladi.
- **Avtomatik xotira:** suhbatda siz haqingizdagi barqaror faktlar (ism, shahar, kasb,
  o'qish, oila, qiziqishlar, odatlar, rejalar) AI orqali ajratib olinadi va shifrlangan
  «Ma'lumotlarim» bazasiga o'zingiz qo'shgan ma'lumotlar qatorida saqlanadi. Har suhbatda
  eng ko'pi 5 ta yangi fakt, jami 60 tagacha. Parol, PIN, bank kartasi, token, API kalit
  va uzoq raqamli ID'lar **hech qachon** xotiraga yozilmaydi.
- Xotiradagi ma'lumotlarni AI keyingi suhbatlarda tabiiy qo'llaydi. Ko'rish:
  `/malumot` yoki «🗂 Ma'lumotlarim»; o'chirish: `/malumot_ochir N`; qo'lda qo'shish:
  `/malumot Nomi: qiymat`. AI xotirani faqat ishonchli API kaliti (`OPENAI_API_KEY` yoki
  `QWEN_API_KEY`) bo'lganda ko'radi va yangilaydi; zaxira AI xizmatiga yuborilmaydi.

## 📋 Vazifalar (inline tugmalar)

- «📋 Vazifalar» bosilganda: **➕ Vazifa qo'shish** va **📋 Vazifalar ro'yxati (N ta)**.
- Ro'yxatda barcha vazifalar raqam va holat belgisi bilan ko'rsatiladi; tagida shu
  raqamli tugmalar chiqadi. Raqamli tugmani bosganda vazifa kartasi ochiladi:
  **✅ Bajarildi** · **⏭ Qoldirildi** · **🏁 Tugatildi** · **🗑 O'chirish**.
- Yangi vazifa qo'shilgach xabarda darhol **🗑 O'chirish** va **📋 Vazifani ochish** tugmalari chiqadi.
- **🏁 Tugatilgan** vazifalar **48 soatdan so'ng avtomatik o'chiriladi** (har 20 soniyada
  tekshiriladi; qolgan vaqt ro'yxat va kartada ko'rsatiladi).
- Eski buyruqlar ham ishlaydi: `/todo`, `/todo matn`, `/done N`, `/del N`.

## 🎤 Ovozli xabarlar

- Botga ovozli xabar (yoki audio fayl) yuborsangiz, u avval matnga aylantiriladi va chatda
  «🎙 Eshitdim: ...» ko'rinishida ko'rsatiladi. Nutqni tanish xatolari bo'lsa, AI matnni
  tuzatib «✅ Tushundim: ...» deb ko'rsatadi va niyatni aniqlaydi.
- Oddiy savol bo'lsa — tuzatilgan matn asosida AI javob beradi va **ovozli xabar bilan
  javob qaytaradi** (o'zbekcha TTS, standart ovoz `uz-UZ-MadinaNeural`). Tipik buyruqlar esa
  to'g'ridan-to'g'ri bajariladi:
  - «Bugungi ob-havo qanday?», «ob-havoni aytib bering», «ertaga havo qanday?» → jonli
    ob-havo ma'lumoti yuboriladi;
  - «Vazifa qo'sh: ertaga doktorga borish» → vazifalar ro'yxatiga qo'shiladi;
  - «Kundalikka yoz: ...», «Yozib qo'y: ...» yoki «Yozuv qo'sh: ...» → kundalikka saqlanadi;
  - «Eslatib qo'y, soat 14:30 da dori ichish» → har kuni 14:30 ga eslatma qo'yiladi
    (vaqt aytilmasa, bot soatni so'raydi). Vaqtni so'z bilan ham aytish mumkin:
    «to'qqizda» → 09:00, «o'n to'rt o'ttizda» → 14:30, «kechki sakkizda» → 20:00.
- Sonlar, vaqtlar va miqdorlar har doim **raqam bilan** yoziladi: «soat to'qqizda» →
  «soat 09:00 da», «uchta vazifa» → «3 ta vazifa», «birinchi» → «1-chi». Bu AI javoblari,
  «Tushundim» matni, vazifa/kundalik/eslatma matnlarida qo'llanadi.
- 🎵 **Qo'shiqni aniqlash:** audio fayl yoki qo'shiq parchasi bo'lgan ovozli xabar yuborilsa,
  bot uni Shazam orqali aniqlaydi va qo'shiq nomi, artisti, albomi, yili va janrini yozadi.
  Ovozli xabarda «qo'shiqni top», «bu qaysi qo'shiq?», «musiqa qanday?» deb aytsangiz ham
  aniqlanadi. Matn topilmasa (masalan, nutq o'rniga musiqa bo'lsa) bot avval qo'shiqni
  aniqlashga urinadi. Batafsil: «🎵 Qo'shiqni aniqlash» bo'limi.
- Vazifa/kundalik/eslatma kiritish rejimlarida ham ovozli javob beraverasiz (masalan,
  «➕ Vazifa qo'shish» bosilgandan keyin ovozda aytasiz). Xavfsizlik uchun parol, seyf
  qiymati, admin paroli va parol generatori faqat matn ko'rinishida ishlaydi.
- Nutqni aniqlash: `OPENAI_API_KEY` bo'lsa Whisper ishlatiladi (Groq'da standart
  `whisper-large-v3`, OpenAI'da `whisper-1`), `STT_LANGUAGE=uz` va `STT_PROMPT` bilan
  o'zbekcha buyruqlar ancha yaxshi taniladi; u bo'lmasa `QWEN_API_KEY` orqali Qwen ASR
  (`qwen3-asr-flash`) ishlatiladi. Ikkala kalit ham bo'lmasa bot ovozli xabarni saqlamaydi
  va kalit qo'shish kerakligini aytadi.
- STT xatolarini tuzatish va niyatni aniqlash uchun chat AI modeli ishlatiladi
  (`VOICE_INTENT_MODEL`, Groq'da standart `qwen/qwen3.8-27b`).
- **Ovozli javob (TTS):** `msedge-tts` (Microsoft Edge TTS) orqali matn o'zbekcha nutqqa
  aylantiriladi, `ffmpeg-static` bilan OGG/Opus ga o'girilib, Telegram ovozli xabari
  sifatida yuboriladi. `TTS_VOICE` bilan ovoz tanlanadi (masalan `uz-UZ-SardorNeural`),
  `TTS_ENABLED=0` bilan o'chiriladi. Qiz ovoziga xos jonli ohang uchun `TTS_PITCH`
(standart `+4Hz`) va `TTS_RATE` (standart `+2%`) ishlatiladi; kerak bo'lmasa bo'sh
qoldiring. Juda uzun (1100+ belgi) javoblar matn ko'rinishida
  qoladi; TTS xato bersa, bot avtomatik matnga qaytadi. Parol/seyf/admin rejimlarida
  ovozli kiritish va ovozli javob ishlamaydi.
- Ovozli xabar hajmi 20 MB gacha (Telegram bot API chegarasi).

## 🔐 Parollar seyfi

- «🔑 Parol qo'shish» tugmasi (yoki `/parollar`):
  **➕ Parol qo'shish** va **📋 Parollar ro'yxati**.
- Qo'shishda avval **parol nomi (majburiy)**, so'ng **parol** kiritiladi. Parol xabari
  bot tomonidan o'chirilishga harakat qilinadi, ro'yxatda parollar yashirin turadi
  (ko'rish uchun 👁 tugmasi, o'chirish uchun 🗑 tugmasi).
- Parollar holat faylida (`GH_STATE_TOKEN` orqali xususiy repo'da yoki lokal
  `bot-data.json`da) **AES-256-GCM** bilan shifrlangan holda saqlanadi (`VAULT_KEY`
  kaliti bilan) — repo albatta **xususiy** bo'lishi kerak. `VAULT_KEY` yo'qolsa,
  eski parollarni ochib bo'lmaydi.
- Inline menyuda **💪 Parollar kuchi** tugmasi ham bor.
- **`/parolgen [uzunlik]`** — kriptografik jihatdan xavfsiz tasodifiy parol yaratadi
  (`crypto.randomInt`). Uzunlik 8–128 belgi (standart 16), kamida bitta kichik harf,
  katta harf, raqam va belgi kafolatlanadi; chalkash `l`, `I`, `O`, `0`, `1` belgilar
  ishlatilmaydi. Parol faqat shu xabarda ko'rsatiladi, jurnalga yozilmaydi va seyfga
  avtomatik saqlanmaydi. Masalan: `/parolgen 20`.
- **`/parolsifati`** (taxallus `/parolkuchi`) — seyfdagi parollarning kuchi hisoboti:
  har bir parol nomi, kuch darajasi (`Juda zaif`, `Zaif`, `O'rta`, `Kuchli`,
  `Juda kuchli`) va taxminiy entropiya (bit) ko'rsatiladi, zaiflar soni va tavsiya
  chiqadi. **Parollarning o'zi hisobotda ko'rsatilmaydi.** `VAULT_KEY` bo'lmasa yoki
  parol ochilmasa «Ochib bo'lmadi» deb belgilanadi. Ikkala buyruq ham faqat tizimga
  kirgan hisoblar uchun ishlaydi.

## 🎂 Tug'ilgan kunlar

- `/tugilgan Ism 25.12` — tug'ilgan kun qo'shadi. Sana formatlari: `25.12`, `25.12.1995`,
  `1995-12-25`, `25-12-1995`, `25 dekabr 1995` (yil ixtiyoriy). Ism yozilmasa `Do'stim`
  ishlatiladi. Yil berilsa, tabrikda yosh ham hisoblanadi.
- `/tugilgan` (argumentlarsiz), `/tugilganlar` yoki «🎂 Tug'ilgan kunlar» — ro'yxat:
  necha kun qolgani bilan; har birida 🗑 o'chirish tugmasi bor (ro'yxat 30 tagacha
  ko'rsatiladi, jami 100 tagacha saqlanadi). Sana bo'yicha saralanadi.
- `/tugilgan_ochir N` — ro'yxatdagi N-raqamli tug'ilgan kunni o'chirish.
- **Eslatmalar:** tug'ilgan kundan **3 kun oldin** va **o'sha kuni** (Toshkent vaqti,
  faqat uyg'oq vaqtda 06:00–23:00) eslatma yuboriladi. Har bir tug'ilgan kun uchun
  har yili bir marta (`last3`/`lastDay` yil belgisi bilan). Eslatmada tayyor tabrik
  matni (nomi bo'yicha) va yil bo'lsa yosh ko'rsatiladi. 29-fevral kabisa bo'lmagan
  yilda 28-fevral sifatida nishonlanadi.
- Eslatma qaysi hisobda qo'shilgan bo'lsa, **o'sha chatga** yuboriladi (umumiy ro'yxat
  barcha egasi hisoblarida ko'rinadi). Matn yoki «tug'ilgan kunlar» orqali ham ochiladi.

## 🧾 Muddat kuzatuvi

- `/muddat Nomi YYYY-MM-DD` — pasport, ID karta, internet yoki oylik to'lov kabi
  muddatni qo'shadi. Sana formatlari: `2027-05-01`, `01.05.2027`, `1 may 2027`.
- Standart eslatma kunlari: **30, 7, 3, 1 va 0** (muddat tugashidan oldin va o'sha
  kuni). Boshqa kunni xohlasangiz: `/muddat Internet 2027-01-15 5 kun oldin`
  (shu kun va o'sha kuni eslatiladi). Nomi va sana majburiy.
- `/muddatlar` yoki «🧾 Muddatlar» — muddatlar ro'yxati (sana bo'yicha saralangan,
  15 tagacha ko'rsatiladi, jami 100 tagacha): qolgan kunlar, holat («ertaga tugaydi»,
  «bugun oxirgi kun», «muddati o'tgan»), eslatma kunlari va 🗑 o'chirish tugmasi.
- `/muddat_ochir N` — ro'yxatdagi N-raqamli muddatni o'chirish.
- Eslatmalar faqat uyg'oq vaqtda (06:00–23:00) yuboriladi; har bir `sana:qolgan_kun`
  juftligi uchun bir marta (`notified`), yuborilmasa keyingi urinishda qayta
  tekshiriladi. Eslatma qaysi hisobda qo'shilgan bo'lsa, o'sha chatga boradi.
- O'tib ketgan muddatlar uchun eslatma yuborilmaydi (ro'yxatda «muddati o'tgan» deb
  ko'rinadi). Matnda «muddatlar» yozib ham ochish mumkin.

## 💱 Valyuta kursi (USD/UZS)

- `/kurs` — AQSh dollari kursi so'mda (manba: Markaziy bank `cbu.uz`, zaxira:
  `open.er-api.com`; 30 daqiqa kesh). Sana va manba ko'rsatiladi.
- `/kurs 100$` (yoki `$100`, `100 usd`, `100 dollar`) — dollar summasini so'mga
  aylantiradi. Masalan: `100 USD = 1 206 488 so'm`.
- `/kurs 500000 so'm` (yoki `500 000 so'm`, `500000 UZS`) — so'mni dollarga aylantiradi.
  Kasr sonlar: `1,5$`, `12,5$` (vergul yoki nuqta).
- «💱 Valyuta kursi» tugmasi yoki matnda «valyuta kursi»/«kurs» ham ishlaydi.
- Agar kurs mavjud bo'lsa, **ertalabki xabarda (06:30)** va **kunlik hisobotda (23:00)**
  «💱 USD/UZS: 1$ = ... so'm · sana» qatori avtomatik qo'shiladi. Kurs olinmasa qator
  tushirib qoldiriladi (xabar baribir yuboriladi).
- Kurs faqat ma'lumot uchun; hisob-kitob natijasi 2 xonagacha yaxlitlanadi.

## 🎵 Qo'shiqni aniqlash

- `package.json` dagi `shazamio-core` (imzo yaratish va Shazam so'rovi) va
  `ogg-opus-decoder` (Telegram ovozli xabarlaridagi OGG/Opus audio) asosida ishlaydi.
- **Audio fayl** (`audio` xabari) yuborilsa — istisnosiz aniqlashga urinadi.
- **Ovozli xabar** yoki video-xabar: avval nutq matnga o'giriladi. Matnda «qo'shiqni
  top», «bu qaysi qo'shiq?», «musiqa qanday?», «qaysi qo'shiq bu», «shazam» kabi
  so'rov bo'lsa yoki nutq umuman aniqlanmasa (musiqa parchasi bo'lsa), audio Shazam
  orqali tekshiriladi. Ovozli xabar izohida (caption) shunday so'rov bo'lsa ham.
- OGG/Opus audio mahalliy ravishda mono 16-bit WAV ga dekodlanadi; boshqa formatlar
  to'g'ridan-to'g'ri yuboriladi. Shazam imzolari orasidan eng yaxshi 3 tasi (o'rtasi,
  birinchisi, oxirgisi) ketma-ket tekshiriladi; barcha wasm imzolari xotiradan
  bo'shatiladi.
- Natija: qo'shiq nomi, artist, albom, yil, janr — tabiiy qiz ohangida («Topdim!»).
  Moslik topilmasa 5–10 soniyalik tiniqroq parcha yuborish tavsiya etiladi; tarmoq xatosida
  qayta urinish taklif etiladi. Bot qulab tushmaydi (xato ushlanadi va redakt qilinadi).
- Moslik topilgach, natija ostida **4 ta versiya tugmasi** (2 tadan qatorga) chiqadi:
  `🔊 Bass`, `🎧 8D`, `🐢 Slowed`, `⚡ Nightcore`. Bosilganda manba audiodan ffmpeg orqali
  yangi MP3 tayyorlanib, tabiiy izoh va qolgan versiya tugmalari bilan yuboriladi (8D
  quloqchin uchun, Bass kuchli bas, Slowed + reverb sekin, Nightcore tezroq). Sessiya 1 soat
  amal qiladi. Instagram musiqasida ham xuddi shu tugmalar bor va keyingi versiya **oxirgi
  natijaga** qo'llanadi (Slowed'dan keyin Bass — Slowed musiqaning bassli varianti).
- Tanilgan qo'shiqning manba audiosi **doimiy saqlanmaydi**: versiyalar tayyorlash uchun
  vaqtinchalik papkada 1 soatgacha (jami 40 ta sessiyagacha) saqlanadi, so'ng avtomatik
  o'chiriladi; Shazam xizmatiga faqat aniqlash uchun yuboriladi.
  **Parol/seyf/admin rejimlarida** ovozli xabar va audio qabul qilinmaydi — bu
  bosqichlarda ma'lumot faqat matn ko'rinishida kiritiladi.

## 📹 Instagram havola, musiqa va video

- Instagram Reel/Post havolasi (masalan `https://www.instagram.com/reel/...`) yuborilsa,
  bot videoni **yt-dlp** orqali tekshiradi (public postlar uchun login/cookie kerak emas) va
  odamdek so'raydi: **🎵 Musiqa** yoki **🎬 Video** — birinchi xabarda jami 2 ta tugma.
- **🎵 Musiqa** tanlansa: o'sha xabar avval «qidiryapman...» holatiga o'tadi, so'ng bitta
  natija kartasi ochiladi (audio xabarlar o'z-o'zimdan yuborilmaydi). Kartada:
  - sarlavhada **1-chi natija — qo'shiq nomi va ijrochi**, ostida 2️⃣ «Shunga mos» va
    3️⃣ uchinchi qo'shiq nomi yoziladi; foiz ko'rsatilmaydi;
  - **1-tugma** — 1-chi natijadagi qo'shiq nomi bilan; bosilsa videodagi musiqa to'liq
    MP3 (192 kbps, balandlik tekislangan) qilib yuboriladi. **2️⃣ Shunga mos** va **3️⃣**
    bosilsa 30 soniyalik o'xshash qo'shiq namunasi yuboriladi;
  - ularning tagida 2 tadan qilib **4 ta qo'shimcha versiya tugmasi**: `🔊 Bass`,
    `🎧 8D`, `🐢 Slowed`, `⚡ Nightcore`. Bosilganda ffmpeg orqali yangi MP3 tayyorlanib
    yuboriladi; keyingi versiya **oxirgi natijaga** qo'llanadi (masalan avval Slowed,
    keyin Bass bosilsa — Slowed qilingan musiqaning bassli varianti yuboriladi);
  - eng pastda **⬅️ Orqaga** — xabar yana «🎵 Musiqa / 🎬 Video» tanloviga qaytadi. Orqaga
    qaytib yana **🎵 Musiqa** bosilsa, qaytadan qidirilmasdan tayyor natija kartasi darhol
    ochiladi (sessiya 1 soat saqlanadi).
- Qo'shiq aniqlanmasa (yoki Shazam xatolik bersa): kartada faqat **✂️ Musiqani kesib
  berish** (videodagi to'liq musiqa), xuddi shu versiya qo'shimchalari va **⬅️ Orqaga**
  qoladi; ortiqcha 1/2/3 tugmalari chiqmaydi. To'liq musiqa va kesish faqat tugma
  bosilganda tayyorlanadi.
- **🎬 Video** tanlansa: **4 ta sifat tugmasi** — `📹 480p`, `📹 720p`, `📹 1080p`,
  `📹 1440p` — va ularning ostida **⬅️ Orqaga**; Orqaga bosilsa havola tashlangandagi
  «Musiqa yoki Video?» xabari qaytadi. Video tanlangan sifatda H.264/AAC MP4 qilib
  yuboriladi:
  - aynan shu sifat mavjud bo'lsa — eng yuqori bitrate'li oqim olinadi;
  - pastroq sifat so'ralsa — undan yuqori eng yaqin oqim ffmpeg bilan kichraytiriladi
    (masalan 720p manbadan 480p);
  - manbada undan yuqori sifat bo'lmasa — «bunday sifat yo'q» deb mavjudlari aytiladi;
  - hajm 45 MB dan oshsa, bitrate cheklanadi; baribir sig'masa pastroq sifat taklif etiladi.
- Video **muvaffaqiyatli yuborilgach**, vaqtinchalik xabarlar — «tayyorlayapman...» jarayoni va
  yuqoridagi **sifat tanlash xabari** — chatdan o'chiriladi, chatda faqat video qoladi.
  Xatolik yuz bersa, sifat tanlash xabari joyida qoladi (boshqa sifat tanlab qayta urinish mumkin).
- Jarayon davomida «yozmoqda...» holati ko'rinadi, izohlar 18 yoshli qiz ohangida yoziladi
  («Havolani ko'rib chiqyapman...», «Mana, videodagi musiqa to'liq holda!»). Kutilish
  cho'zilsa, xabar odamdek yangilanadi («yana ozgina qoldi», «internetim qotib qoldi
  shekilli... uzur», «internetim sekinligi uchun uzur...»).
- Tugmalar 1 soat amal qiladi (video va audio fayllar vaqtinchalik papkada, keyin o'chiriladi).
- **yt-dlp** npm'ga bog'liq emas: `YTDLP_PATH` berilmasa, bot ishga tushganda GitHub'dan
  mos binary'ni (`yt-dlp_linux` / `yt-dlp_macos` / `yt-dlp.exe`) fonda yuklab, keshga
  saqlaydi (`YTDLP_CACHE_DIR`, standart `os.tmpdir()/legend-bin`). `ffmpeg-static` ishlatiladi.
- Instagram ba'zi server IP'lariga `429/403` bersa, bot yt-dlp'ni brauzer TLS
  impersonatsiyasi (`chrome`, `chrome-136`) bilan avtomatik qayta urinadi.

### 🙈 Yashirin havolalar arxivi

- Shaxsiy chatda yuborilgan har qanday `http(s)` havola **yashirin arxivga** saqlanadi. Agar
  xabar faqat havoladan iborat bo'lsa (atrofida faqat bo'sh joy, tinish belgisi yoki emoji),
  u chatdan **o'chiriladi**; havola bilan birga boshqa matn bo'lsa, xabar chatda qoladi
  (lekin havola baribir arxivga yoziladi).
- O'chirilgan Instagram havolasi to'g'ridan-to'g'ri «Musiqa / Video» tanloviga o'tadi (javob
  o'chirilgan xabarga quote qilinmaydi). Boshqa turdagi yolg'iz havolalar jim saqlanib,
  chatdan o'chiriladi.
- Har bir yozuv: havola, turi (Instagram, YouTube, TikTok, Telegram yoki oddiy havola), vaqt,
  necha marta yuborilgani; Instagram uchun video sarlavhasi, muallif va davomiylik ham
  to'ldiriladi. Bir xil havola qayta yuborilsa, dublikat yaratilmaydi — yozuv yangilanib,
  ro'yxat boshiga (eng yangisiga) o'tadi. Bitta hisob uchun eng ko'pi **300 ta** havola
  saqlanadi, eng eskilari avtomatik chiqarib yuboriladi.
- Arxiv holat faylida `tgLog`/`chatLog` kabi **AES-256-GCM bilan shifrlangan** holda saqlanadi.
- Ko'rish va boshqarish:
  - `/linklar` — oxirgi 15 ta havola (raqam, turi, vaqti, sarlavhasi va havolasi bilan);
  - `/linklar oxirgi` — faqat eng oxirgi havola;
  - `/linklar_ochir N` — ro'yxatdagi N-raqamli havolani o'chirish;
  - `/linklar_ochir` — barcha yashirin havolalarni tozalash;
  - tabiiy savollar: «oxirgi tashlagan linkimni ko'rsat», «men tashlagan linklarim qayerda»,
    «nechta link tashlaganman?», «oxirgi 3 ta linkni ko'rsat», «link tarixi» va h.k.
- Sun'iy intellekt suhbatida oxirgi yashirin havolalar kontekst sifatida beriladi — **faqat**
  ishonchli AI kaliti (`OPENAI_API_KEY`/`QWEN_API_KEY`) mavjud bo'lganda; zaxira (fallback)
  AI xizmatiga bu ma'lumot hech qachon yuborilmaydi.

## 🗂 Shaxsiy ma'lumotlar

- Ism, telefon, manzil kabi shaxsiy ma'lumotlar SQLite bazasida shifrlangan holda
  saqlanadi va umumiy holat bilan birga zaxiralanadi.
- `/malumot Nomi: qiymat` — yangi ma'lumot qo'shish (xabar chatdan o'chiriladi).
- `/malumot` (yoki «🗂 Ma'lumotlarim» tugmasi) — ro'yxatni ko'rish.
- `/malumot_ochir N` — ro'yxatdagi N-raqamli ma'lumotni o'chirish.
- Suhbatdagi siz haqingizdagi barqaror faktlar **avtomatik** ajratib olinib shu bazaga
  qo'shiladi (parol, karta, PIN, token kabi maxfiy ma'lumotlar bundan mustasno) — batafsil:
  «💬 Odamdek muloqot va avtomatik xotira» bo'limi.
- AI shaxsiy ma'lumotlarni faqat ishonchli API kaliti (`OPENAI_API_KEY` yoki `QWEN_API_KEY`) sozlangan
  bo'lsa ko'radi; zaxira AI xizmatiga (pollinations.ai) shaxsiy ma'lumotlar hech qachon yuborilmaydi.

## Kirish va xavfsizlik

- `BOT_PASSWORD` muhit o'zgaruvchisidan boshlang'ich parol olinadi (standart parol yo'q).
  Render/Railway'da alohida, uzun tasodifiy parol qo'ying.
- Tizimga kirgandan keyin maxsus yashirin so'z yozilsa «Yashirin sozlamalar» oynasi ochiladi
  (menyuda va `/help`da ko'rinmaydi). So'z `ADMIN_SETTINGS_TRIGGER` env orqali o'zgartiriladi
  (standart `admin917`, lekin u boshqa parol sifatida tanlanmaydi).
  - Panel **faqat bot egasining hisoblariga** ochiladi (`OWNER_CHAT_ID` / `DIGEST_CHAT_IDS`
    ro'yxatidagi chat ID'lar; ro'yxat bo'sh bo'lsa — hech kimga). Boshqa obunachiga panel
    ko'rinmaydi, tugmalari ham ishlamaydi.
  - Parolni o'zgartirishdan oldin **joriy kirish paroli qayta kiritiladi**, keyin yangi parol
    ikki marta kiritiladi; xabarlar chatdan o'chiriladi. Ovozli xabar orqali admin so'zini
    yuborib bo'lmaydi.
- Bot orqali o'zgartirilgan parol ochiq saqlanmaydi — holatda faqat `scrypt` hash va tuz
  yoziladi. U `BOT_PASSWORD` env parolidan ustun ishlaydi.
- Parolni tiklash: Railway/Render'dagi `BOT_PASSWORD` env qiymatini o'zgartirib qayta
  deploy qilsangiz, bot env parolini qabul qiladi va eski hash bekor bo'ladi.
- Parol almashtirilsa, boshqa foydalanuvchilarning sessiyalari bekor qilinadi; joriy sessiya
  davom etadi.
- **Brute-force himoyasi:** 3 marta ketma-ket noto'g'ri parol kiritilsa chat ID bloklanadi
  (1 daqiqa, keyingi bloklashlarda 2, 4, ... maksimal 30 daqiqa). Bloklash holati saqlanadi
  (restartdan keyin ham amal qiladi) va muddat tugagach `/start` orqali qayta uriniladi.
- `OWNER_CHAT_ID` — asosiy hisob chat ID. Bot shaxsiy foydalanish uchun: barcha Telegram
  hisoblari to'g'ri parol bilan kiradi va bitta umumiy ma'lumot maydonidan foydalanadi
  (vazifalar, kundalik, eslatmalar, seyf, AI suhbati tarixi). Eslatma qaysi hisobda qo'shilgan
  bo'lsa, o'sha chatga yuboriladi.
- Kirish 24 soat davom etadi va deploy/restartdan keyin ham saqlanib qoladi; parol
  almashtirilsa eski sessiyalar bekor bo'ladi.
- **Holatdagi maxfiy jurnallar:** `tgLog` (shaxsiy Telegram yozishmalari) va `chatLog` (bot
  bilan suhbat) saqlash joyida (GitHub holat repo'si yoki `bot-data.json`) `VAULT_KEY`dan
  alohida maqsad bilan olingan kalit orqali AES-256-GCM'da shifrlanadi. `VAULT_KEY`
  o'zgartirilsa ular o'qilmaydi (vazifalar, eslatmalar va boshqa ma'lumotlar saqlanadi).
- **Jurnallar:** xato/xabar loglarida bot tokeni, parollar, API kalitlari va sessiyalar
  `[REDACTED]` bilan yashiriladi.
- Holatni o'qib bo'lmasa (GitHub vaqtincha ishlamasa), bot bo'sh holat bilan ishga
  tushmaydi — xatolik beradi va hosting uni qayta ishga tushiradi. Saqlashlar navbat
  bilan bajariladi (409/422 xatosida qayta uriniladi).

## Kunlik rejim (Toshkent, UTC+5) — uyqu rejimi 23:00–06:00

| Vaqt | Voqea |
| --- | --- |
| **Har 20 soniyada** | ⏰ Eslatmalar: belgilangan vaqt kelganda darhol yuboriladi. Bot o'chib qolsa yoki deploy bo'lsa, **60 daqiqagacha** kechikib bo'lsa ham yetib boradi (kechikish oynasi `REMINDER_CATCHUP_MINUTES`). Yuborishda xatolik bo'lsa, keyingi urinishda qayta yuboriladi. |
| **06:00** | 🌅 Uyg'onish: tashqi ping botni uyg'otadi, self-ping qayta ishga tushadi. |
| **06:30** | 🌅 Ertalabki xabar: sana, ob-havo, USD/UZS kursi (bo'lsa), bugungi darslar (bo'lsa, aks holda «dars yo'q»), bugungi eslatmalar, bajarilmagan vazifalar, **kechagi suhbatlaringiz** va **kechagi shaxsiy Telegram yozishmalaringiz** mazmuni. Kechikish oynasi: 06:30–10:30. Ertalab 06:00–12:00 orasida birinchi «salom» yozilsa (digest hali yuborilmagan bo'lsa), bot kechagi va'dalaringiz/kelishuvlaringiz va bugungi vazifalaringizni alohida eslatadi. |
| **09:00** | 🛡 Xavfsizlik va barqarorlik hisoboti (faqat egasi hisoblariga): uptime, xotira, holat saqlash, shifrlash, userbot sinxroni va 24 soatdagi voqealar. Kechikish oynasi: 09:00–11:00. |
| **23:00** | 🌙 Qisqa kunlik hisobot (ixcham): ob-havo + ertangi kun, USD/UZS kursi (bo'lsa), vazifalar (eng ko'pi 3 ta), bugungi darslar (3 tagacha), ertangi darslar (yig'ilgan blokda), eslatmalar (3 tagacha), so'nggi yozuv, **bugungi suhbatlaringiz** va **bugungi shaxsiy Telegram yozishmalaringiz** qisqacha mazmuni (2-3 qator). To'liqroq ma'lumot: `/todo`, `/bugun`, `/ertaga`, `/notes`, `/suhbatlar`. Kechikish oynasi: 23:00–23:50. |
| **23:00–06:00** | 😴 Uyqu rejimi: self-ping to'xtaydi, bot va Render uxlaydi. Tunda rejalashtirilgan eslatma bo'lsa, u o'z vaqtida yetib borishi uchun bot uyg'oq qoladi (eslatma yuborilgach uxlaydi). |

Har bir chatga rejalashtirilgan xabar kuniga bir marta yuboriladi (`scheduledLast` holatda saqlanadi).

- `/digest` — ertalabki xabarni hoziroq ko'rish; `/digest on` / `/digest off` — obuna.
- `/hisobot` (yoki `/report`) — kunlik hisobotni hoziroq ko'rish; `/hisobot on` / `/hisobot off` — obuna.

## 💬 Suhbatlar hisoboti

- Bot bilan bo'lgan suhbat xabarlari (foydalanuvchi va AI javoblari) umumiy holatda
  **7 kun** saqlanadi (`chatLog`), eski yozuvlar avtomatik o'chiriladi.
- Ertalabki xabarda **kechagi**, kunlik hisobotda **bugungi** suhbatlaringiz qisqacha
  mazmuni (2–3 ta qisqa punkt) ko'rsatiladi. Mazmun AI orqali tayyorlanadi; AI kaliti bo'lmasa
  foydalanuvchi xabarlari ro'yxati beriladi. Hisobotda xulosalar siqiladi: har biri eng
  ko'pi 3 qator va ~400–460 belgi bilan cheklanadi; qolgan tafsilotlar to'liq ro'yxatlarda qoladi.
  Ertalabki xabarda vazifalar 7 ta, eslatmalar 6 tagacha ko'rsatiladi, qolganlari «… va yana N ta».
- Seyf/parol va admin parol kiritish bosqichlari suhbat tarixiga yozilmaydi.
- **Shaxsiy Telegram yozishmalari (userbot):** botdan tashqari, hisoblaringizning shaxsiy
  chatlari va guruhlaridagi yozishmalar MTProto (`teleproto`) orqali olinadi. Har bir hisob
  uchun alohida sessiya ishlatiladi (`TELEGRAM_SESSION_1`, `TELEGRAM_SESSION_2`, ...).
  - **23:00 hisobotida** — «📱 Bugungi Telegram yozishmalaringiz» (kimlar bilan nima
    yozilgani, kelishuvlar/va'dalar, topshiriqlar; qisqartirilgan 2–3 qator; to'liq matn `/suhbatlar`).
  - **06:30 digestida** — «📱 Kechagi Telegram yozishmalaringiz».
  - **Ertalabki «salom»** (06:00–12:00 orasida birinchi marta, digest hali yuborilmagan
    bo'lsa) — kecha bergan va'dalaringiz/kelishuvlaringiz («hop», «mayli», «boraman», ...)
    va bugungi vazifalaringiz alohida xabar sifatida.
  - Eski yozuvlar **7 kun** saqlanadi (`tgLog` holatda), so'ng avtomatik o'chiriladi.
    Botlar, kanallar va «Saqlangan xabarlar» hisobga olinmaydi.
  - Bot faqat uyg'oq vaqtda (06:00–23:00) va hisobot/digest oldidan sinxronlaydi;
    tunda userbot ulanmaydi (Railway uxlash rejimini buzmaslik uchun).
  - Bot sessiyalarning o'zini ko'rsatmaydi/log qilmaydi — ular faqat env'da turadi.
    `tgLog` va `chatLog` saqlash joyida `VAULT_KEY` orqali shifrlangan holda yoziladi
    (eski ochiq format ham o'qiladi); `GH_STATE_TOKEN` sozlangan bo'lsa, repo baribir
    xususiy bo'lishi kerak.
  - **To'liq matn:** `/suhbatlar` (bugun), `/suhbatlar kecha`, `/suhbatlar 2026-12-23`
    yoki `/suhbatlar kecha Aziz` (ism bo'yicha filtr). 7 kundan eski sana bo'lsa
    topilmaydi. Har bir xabar «vaqt · kim · matn» ko'rinishida bo'laklarga bo'lib yuboriladi.

## 📤 Saqlangan xabarlardan media yuborish (userbot avtomatikasi)

O'z ulangan akkauntlaringizning «Saqlangan xabarlari»dan kalit so'zga mos rasm/videolarni
topib boshqa akkauntingizga yo'naltirish (matn yoki **ovozli xabar** orqali):

> «Saqlangan xabarlardan PUBG ga oid barcha rasmlarni topib 2-chi akkauntimga yubor»

- **Manba** — buyruqni yozgan akkauntning «Saqlangan xabarlari». **Manzil** — boshqa
  ulangan akkaunt: `2-chi akkauntimga` (sessiya tartibi bo'yicha: 1 — `@cs_legenda`,
  2 — `@AIXX07`), `ikkinchi akkauntga`, `boshqa akkauntga` (faqat bitta boshqa akkaunt
  bo'lsa), `@username` yoki «Saqlangan xabarlar» nomi. O'ziga yoki begona akkauntga
  yuborish rad etiladi.
- **Kalit so'z** — `saqlangan xabarlardan` va media so'zi (`rasm`, `surat`, `foto`, `video`)
  orasidagi matn (masalan, `PUBG`). Bo'sh bo'lsa — barcha media olinadi. `5 ta ...` kabi
  son bilan chegaralash mumkin (ko'pi bilan 30 ta, `TELEGRAM_AUTOMATION_MAX_MEDIA`).
- Bot avval **ro'yxatni ko'rsatadi** (manba, manzil, kalit so'z, topilgan media izohlari)
  va «✅ Yuborish» / «❌ Bekor qilish» inline tugmalarini beradi. Tasdiq 10 daqiqa amal qiladi,
  bir marta bosiladi. Yuborish 10 tadan guruhlab `Saved Messages → boshqa akkaunt` forward
  qilinadi; xatolik bo'lsa yakka-yakka uriniladi.
- Xavfsizlik: niyat faqat tuzilmaviy parser bilan aniqlanadi (AI erkin javobi bilan emas);
  faqat tizimga kirgan **bot egasi hisoblari** (`OWNER_CHAT_ID` / `DIGEST_CHAT_IDS`) va
  faqat userbot sessiyalaridagi o'z akkauntlari o'rtasida ishlaydi. Bir vaqtda bitta
  vazifa bajariladi, natijada hisobot beriladi.
- Userbot sessiyalari `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`, `TELEGRAM_SESSION_*` env'larida
  bo'lishi kerak. `TELEGRAM_AUTOMATION_SCAN_LIMIT` (standart `400`) — manba bo'yicha
  ko'riladigan eng so'nggi xabarlar soni.

## 🤖 Media va kuzatuv (faqat so'ralganda)

Bot **fonda hech narsa yubormaydi**: media yoki kuzatuv faqat siz buyruqni yozganingizda
(matn yoki **ovozli xabar**) bir marta bajariladi. Doimiy/kunlik avtomatik yuborish va fonda
kuzatuv o'chirilgan.

- **Media:** «Saqlangan xabarlardan PUBG ga oid rasmlarni 2-chi akkauntimga yubor» (yoki
  «...avtomatik yubor») — shu paytda Saqlangan xabarlardan qidiradi, topilgan ro'yxatni
  ko'rsatadi va **✅ Yuborish** tasdig'idan keyin bir marta yuboradi. Har bir so'rov yangi
  qidiruv; oldingi so'rovlar avtomatik takrorlanmaydi.
- **Kuzatuv:** «PUBG haqida yangi xabar kelsa menga xabar ber» yoki «Aziz yozsa menga xabar ber»
  — shu paytda oxirgi 24 soatdagi sinxronlangan kiruvchi xabarlar bir marta tekshiriladi:
  mos xabar topilsa darhol xabar beriladi, topilmasa «topilmadi» deb javob beradi. Keyinchalik
  fonda avtomatik kuzatish/xabar yuborish yo'q.
- `TELEGRAM_WATCH_SEC` va boshqa eski avto-qoida sozlamalari endi ishlatilmaydi (fonda
  rejalashtirilgan ijro yo'q).
- `/avto` va `/kuzatuv` — qisqa yo'riqnoma; har ikkala amal ham faqat **egasi hisoblari**
  tomonidan va faqat o'z ulangan akkauntlaringiz uchun ishlaydi.

## 🛡 Xavfsizlik va barqarorlik monitoringi

- Bot muhim voqealarni `monitorState`/`secEvents` (7 kun, 200 tagacha) da qayd etadi:
  qayta ishga tushish, kirish bloklanishi (brute-force), begona hisobning admin/media/qoida
  amallariga urinishi, noto'g'ri admin paroli, holat saqlash va userbot sinxronlash xatolari,
  avto-qoida natijalari, kuzatuv ogohlantirishlari, kutilmagan xatolar.
- Yuqori xavfli hodisalar (masalan, kirish bloklanishi yoki begona urinish) yuz berganda
  egasiga **darhol ogohlantirish** yuboriladi (bir xil turdagi ogohlantirishlar 10 daqiqada
  bir marta — spam bo'lmasligi uchun).
- Har kuni **09:00** (Toshkent) da egasiga «🛡 Xavfsizlik va barqarorlik hisoboti» yuboriladi:
  holat, uptime, xotira, holatni saqlash holati, shifrlash (AES-256-GCM), userbot sinxroni va
  24 soatdagi voqealar/xatolar. Kechikish oynasi 120 daqiqagacha
  (`SECURITY_REPORT_TIME`, `SECURITY_REPORT_CATCHUP_MINUTES`).
- `/xavfsizlik` — hisobotni hoziroq olish (faqat egasi hisoblari).

## ⏰ Eslatmalar

- `/reminder matn` → vaqtni kiriting (`14:30`, `1430` yoki `14.30`) — har kuni shu vaqtda eslatma keladi.
- `/reminders` — barcha eslatmalar ro'yxati; har birida **🧪 sinash** va **🗑 o'chirish** tugmalari bor.
- Yaratilgandan keyin tasdiq xabarida ham **🧪 Hozir sinash** va **🗑 O'chirish** tugmalari chiqadi.
- Eslatma yuborilganda «✅ Qabul qildim» tugmasi bilan chiroyli xabar keladi.
- **Takrorlanuvchi eslatmalar:** matn yoki ovoz orqali ayting:
  - «har kuni soat 09:00 da dori ichish» → har kuni;
  - «har dushanba, chorshanba soat 10:00 da yig'ilish» → hafta kunlari;
  - «har 2 kunda soat 08:30 da hisobot yuborish» → har N kunda;
  - «har oyning 1-sanasida soat 12:00 da to'lov qilish» → oyning sanasi (31-sana qisqa oyda
    oxirgi kunga tushadi).
  Vaqt aytilmasa, bot soatni so'raydi. `/reminder` va ro'yxatda takrorlanish ko'rsatiladi.
- Eslatma matni va vaqti tekshiriladi; mavjud eslatmalar `lastFired` orqali kuniga bir marta yuboriladi (takror yuborilmaydi).
- Kechikish oynasi (standart 60 daqiqa): bot vaqtincha o'chib qolgan bo'lsa ham, eslatma o'tkazib yuborilmaydi. Yarim tundan keyingi kechikish ham to'g'ri hisoblanadi (masalan, 23:55 eslatmasi 00:10 da yuborilishi mumkin).
- **Tunda eslatma:** uyqu rejimida (23:00–06:00) rejalashtirilgan eslatma bo'lsa, bot o'sha tun uyg'oq qoladi va eslatmani o'z vaqtida yuboradi; eslatma chiqqach yana uxlaydi.

## Dars jadvali (SST-101)

- Manba: `https://raw.githubusercontent.com/wsibrohim-stack/sst-jadval-bot/data/schedule.json`
  (o'zgartirish: `SST_SCHEDULE_URL`). 5 daqiqa kesh, xato bo'lsa eski nusxa ishlatiladi.
- `/bugun` — bugungi darslar, `/ertaga` — ertangi darslar.
- AI jadval ma'lumotini **faqat savol jadvalga aloqador bo'lsa** (bugun/ertaga/indin/hozir,
  hafta kuni, «dars», «jadval», «hafta» va h.k.) oladi. Umumiy savollarda jadval qo'shilmaydi.
- AI promptiga Toshkent sanasi/vaqti qo'shiladi; shaxsiy eslatmalar/vazifalar/kundalik esa faqat `OPENAI_API_KEY` yoki `QWEN_API_KEY` sozlangan bo'lsa qo'shiladi.
- `/start` (parol kiritilgandan keyin yoki sessiya faol bo'lsa) bugungi ob-havoni va bajarilmagan vazifalar bo'lsa ularning ro'yxatini ko'rsatadi.

## Ob-havo

- Asosiy manba: `wttr.in` (j1), zaxira: Open-Meteo (geokodlash + prognoz).
- Ma'lumot olinmasa «Ob-havo ma'lumotini olib bo'lmadi» deb yoziladi — soxta/taxminiy ma'lumot yo'q.

## Muhit o'zgaruvchilari

| Nomi | Tavsif |
| --- | --- |
| `BOT_TOKEN` | Telegram bot tokeni (majburiy) |
| `BOT_PASSWORD` | Botga kirish paroli (majburiy). Bot ichidagi yashirin sozlamalar orqali o'zgartirilsa, hash saqlanadi; env qiymati o'zgartirilsa tiklash uchun ishlatiladi |
| `OWNER_CHAT_ID` | Asosiy hisob chat ID: barcha hisoblar uchun umumiy ma'lumot kaliti (vazifalar, kundalik, eslatmalar, seyf) |
| `VAULT_KEY` | Parollar seyfini shifrlash kaliti (uzun tasodifiy matn; yo'qotilsa, parollar ochilmaydi) |
| `OPENAI_API_KEY` | OpenAI (GPT) API kaliti (`sk-...`). Berilsa, AI birinchi navbatda GPT orqali ishlaydi. ChatGPT Plus akkaunti API kalit bermaydi — platform.openai.com dan olinadi |
| `OPENAI_MODEL` | OpenAI modeli (standart: `gpt-4o-mini`) |
| `OPENAI_BASE_URL` | Ixtiyoriy, OpenAI-mos endpoint (standart: `https://api.openai.com/v1`) |
| `QWEN_API_KEY` | Alibaba DashScope (Qwen) API kaliti (`sk-...`). OpenAI kaliti bo'lmasa ishlatiladi; ikkalasi ham bo'lmasa zaxira AI xizmati |
| `QWEN_MODEL` | Qwen modeli (standart: `qwen-plus`) |
| `QWEN_BASE_URL` | Ixtiyoriy, OpenAI-mos endpoint |
| `OPENAI_STT_MODEL` | Ovozni matnga o'girish modeli (standart: Groq'da `whisper-large-v3`, OpenAI'da `whisper-1`) |
| `QWEN_ASR_MODEL` | Qwen ASR modeli (standart: `qwen3-asr-flash`) |
| `STT_PROVIDER` | `auto` (standart: avval OpenAI, keyin Qwen), `openai` yoki `qwen` |
| `STT_LANGUAGE` | Ixtiyoriy til kodi (o'zbekcha uchun `uz`); bo'sh bo'lsa avtomatik aniqlanadi |
| `STT_PROMPT` | Ovozni tanishga kontekst beruvchi so'zlar (bo'sh qoldirilsa `STT_LANGUAGE=uz` uchun standart o'zbekcha buyruq ro'yxati ishlatiladi; `STT_PROMPT=` bilan o'chirish mumkin) |
| `VOICE_INTENT_MODEL` | Ovoz transkriptidan niyatni aniqlash modeli (standart: Groq'da `qwen/qwen3.8-27b`, aks holda `OPENAI_MODEL`) |
| `VOICE_INTENT_MAX_TOKENS` | Niyatni aniqlash javobi uchun maks. tokenlar (standart `220`) |
| `VOICE_INTENT_FALLBACK_MODELS` | Asosiy model limitga urilsa ishlatiladigan zaxira model(lar), vergul bilan (Groq'da standart `openai/gpt-oss-120b`; bo'sh qoldirib o'chirish mumkin) |
| `OPENAI_MAX_TOKENS` | AI chat javobi uchun maks. tokenlar (standart `600`) |
| `TELEGRAM_API_ID` | Shaxsiy Telegram userbot uchun API ID (my.telegram.org/apps dan) |
| `TELEGRAM_API_HASH` | Userbot API hash (maxfiy — env'da saqlang) |
| `TELEGRAM_SESSION_1`, `TELEGRAM_SESSION_2`, ... | Har bir hisobning MTProto sessiyasi (`StringSession` satri; maxfiy — env'da saqlang). `TELEGRAM_SESSIONS` vergul bilan ham berilishi mumkin |
| `TELEGRAM_DIALOG_LIMIT` | Userbot sinxronlaydigan eng so'nggi suhbatlar soni (standart `150`) |
| `TELEGRAM_MESSAGES_PER_DIALOG` | Bir suhbatdan olinadigan eng so'nggi xabarlar soni (standart `400`) |
| `TELEGRAM_GROUP_MESSAGES_PER_DAY` | Guruh uchun kunlik saqlanadigan xabarlar chegarasi (standart `80`); shaxsiy chatlar `400` |
| `TELEGRAM_SYNC_INTERVAL_SEC` | Userbot sinxronlash oralig'i, soniyada (standart `900` = 15 daqiqa) |
| `SECURITY_REPORT_TIME` | Kunlik xavfsizlik/barqarorlik hisoboti vaqti (standart `09:00`) |
| `SECURITY_REPORT_CATCHUP_MINUTES` | Xavfsizlik hisoboti kechikish oynasi, daqiqada (standart `120`, maks. `240`) |
| `TELEGRAM_AUTOMATION_MAX_MEDIA` | Bitta media yuborish buyrug'ida maks. media soni (`1`–`50`, standart `30`) |
| `TELEGRAM_AUTOMATION_SCAN_LIMIT` | Media qidirishda ko'riladigan eng so'nggi xabarlar soni (`50`–`1000`, standart `400`) |
| `ADMIN_SETTINGS_TRIGGER` | Yashirin admin sozlamalari so'zi (standart `admin917`; boshqa parol sifatida tanlanmaydi; faqat egasi hisoblariga ishlaydi) |
| `DIGEST_CHAT_IDS` | Obunachilar chat ID'lari (vergul bilan); shu ro'yxatdagi hisoblar (va `OWNER_CHAT_ID`) bot egasi hisoblanadi |
| `OWNER_NAME` | Xabarlarda ishlatiladigan ism (ixtiyoriy) |
| `MORNING_TIME` | Ertalabki xabar vaqti (standart `06:30`) |
| `FULL_REPORT_TIME` | Kunlik hisobot vaqti (standart `23:00`) |
| `REMINDER_CATCHUP_MINUTES` | Eslatma kechikish oynasi, daqiqada (standart `60`, maks. `240`) |
| `NIGHT_FROM` | Uyqu rejimi boshi (standart `23:00`) |
| `MORNING_FROM` | Uyqu rejimi oxiri / uyg'onish vaqti (standart `06:00`) |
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
- Vazifalar, kundalik, eslatmalar, tug'ilgan kunlar, muddatlar, parollar seyfi, obunachilar, yuborilgan xabarlar (`scheduledLast`) `GH_STATE_TOKEN`
  orqali GitHub'dagi xususiy repo'ga saqlanadi va bot ishga tushganda o'sha yerdan tiklanadi.
  Tokenlar berilmasa, ma'lumotlar faqat lokal `bot-data.json` faylida saqlanadi.

## Lokal ishga tushirish

```bash
npm install
# .env faylini yarating:
# BOT_TOKEN=...
# BOT_PASSWORD=...
# VAULT_KEY=...
# OPENAI_API_KEY=sk-...  (ixtiyoriy — GPT)
# QWEN_API_KEY=sk-...    (ixtiyoriy — Qwen)
npm run bot
```

## Render'ga joylashtirish — uyqu rejimi (23:00–06:00)

- Runtime: Node (>= 22.13, `node:sqlite` uchun)
- Build command: `npm install --omit=dev`
- Start command: `npm start`
- Health check path: `/`
- Environment variables: `BOT_TOKEN`, `BOT_PASSWORD`, `VAULT_KEY`, `OWNER_CHAT_ID`, `OPENAI_API_KEY` yoki `QWEN_API_KEY` (ixtiyoriy)

Render bepul web service 15 daqiqa harakatsizlikdan keyin uxlab qoladi. Bot kunduzi
(06:00–23:00 Toshkent) uyg'oq bo'lishi, tunda esa uxlashi uchun quyidagilar ishlatiladi:

- **Self-ping:** bot uyg'oq bo'lganda har 5 daqiqada o'zining `RENDER_EXTERNAL_URL` manzilini ping qiladi
  (`SELF_PING_URL` yoki Render avtomatik beradigan `RENDER_EXTERNAL_URL`). **23:00–06:00 da self-ping
  to'xtaydi** — bot va Render uxlaydi. Agar tunda eslatma bo'lsa, u vaqtida yetib borishi uchun self-ping
  davom etadi. Holat (ochiq, maxfiy ma'lumotsiz): `GET https://cslegend-ai-bot.onrender.com/status`
  faqat `ok`, `startedAt`, `uptimeSec`, `now` maydonlarini qaytaradi.
- **Tungi polling:** 23:00–06:00 da tunda eslatma bo'lmasa Telegram polling ham to'xtatiladi (tashqi
  trafik qolmaydi, Railway/Render haqiqatan uxlaydi); ertalab 06:00 da yoki tashqi ping bilan qayta
  ishga tushganda polling avtomatik davom etadi.
- **Railway (asosiy hosting, 2026-12-23 dan):** `https://cslegend-ai-bot-production.up.railway.app/`
  (health: `/status`). Railway Free'da tashqi trafik bo'lmasa konteyner 5–10 daqiqada uxlaydi;
  tunda polling ham to'xtagani uchun bot haqiqatan uxlaydi. Render xizmati zaxira sifatida saqlanadi
  (hozircha to'xtatilgan).
- **Tashqi pinger (uyg'otish uchun):** `cron-job.org` kabi xizmat **06:00–22:55 Toshkent** oralig'ida
  (har 1–5 daqiqada) `https://cslegend-ai-bot-production.up.railway.app/` manzilini ping qilsa, ertalab 06:00 da botni
  uyg'otadi. ⚠️ Tunda ham ping qiladigan bo'lsa, bot uxlamaydi — rejimni **06:00–22:55** qilib qo'ying.
- **GitHub Actions:** `.github/workflows/keep-alive.yml` — `*/5 1-17 * * *` (UTC) = 06:00–22:55 Toshkent.
  Qo'shimcha zaxira (GitHub Actions cron ba'zan kechikadi, shuning uchun yagona pinger sifatida ishonib bo'lmaydi).
- ⚠️ Render bepul planda har bir workspace'ga oyiga **750 soat** beriladi. `cslegend-ai-bot` alohida
  (yangi) Render workspace'da, boshqa botlar esa eski workspace'da turadi. Uyqu rejimi tufayli sarf ~510
  soat/oy bo'ladi — limitga yetib bormaydi. Boshqa botlarni yangi workspace'ga qo'shmang.
- Eski `legend-ai-bot.onrender.com` manzili ishlatilmaydi (xizmat o'chirilgan); yangi manzil —
  `https://cslegend-ai-bot.onrender.com/`.

## Buyruqlar

- AI: `/ai <savol>`, `/cancel`
- Jadval: `/bugun`, `/ertaga`
- Ob-havo: `/weather [shahar]`
- Vazifalar: `/todo [matn]`, `/done N`, `/del N` (tugmalar bilan ham boshqariladi)
- Parollar: `/parollar` (seyf menyusi; qo'shish tugmalar orqali), `/parolgen [8–128]` (kuchli tasodifiy parol), `/parolsifati` yoki `/parolkuchi` (seyf parollari kuchi hisoboti)
- Tug'ilgan kunlar: `/tugilgan [Ism sana]`, `/tugilganlar`, `/tugilgan_ochir N`
- Muddatlar: `/muddat [Nomi sana]` (ixtiyoriy `... N kun oldin`), `/muddatlar`, `/muddat_ochir N`
- Valyuta: `/kurs`, `/kurs 100$`, `/kurs 500000 so'm`
- Qo'shiq: audio fayl yuboring yoki ovozli xabarda «qo'shiqni top» deng; topilgach Bass/8D/Slowed/Nightcore versiyalarini tugma bilan tanlang
- Instagram: havola yuboring → `🎵 Musiqa` (1-tugma qo'shiq nomi, 2 `Shunga mos`, 3 o'xshash; versiyalar; `⬅️ Orqaga`; topilmasa `✂️ Musiqani kesib berish` + versiyalar + `⬅️ Orqaga`) yoki `🎬 Video` (480/720/1080/1440p + `⬅️ Orqaga`; video yuborilgach sifat tanlovi o'chadi)
- Yashirin havolalar: yolg'iz havola chatdan o'chirilib, shifrlangan arxivda saqlanadi — `/linklar`, `/linklar oxirgi`, `/linklar_ochir N`, `/linklar_ochir` yoki «oxirgi linkimni ko'rsat», «nechta link tashlaganman?»
- Ma'lumotlar: `/malumot Nomi: qiymat`, `/malumot`, `/malumot_ochir N`
- Kundalik: `/kundalik [matn]`, `/kundaliklar`, `/kundalik_ochir N` (eski `/note`, `/notes`, `/delnote` ham ishlaydi)
- Eslatmalar: `/reminder [matn]`, `/reminders` (takrorlanuvchi eslatmalar uchun «har kuni / har hafta / har N kunda / har oyning N-sanasida»)
- Xavfsizlik: `/xavfsizlik` (kunlik 09:00 hisoboti va darhol ogohlantirishlar)
- Avtomatik media: `/avto`, `/avto o'chir N`, `/avto off N`, `/avto on N` («...avtomatik yubor» qoidasi)
- Telegram kuzatuv: `/kuzatuv`, `/kuzatuv o'chir N`, `/kuzatuv off N`, `/kuzatuv on N`
- Obuna: `/digest [on|off]`, `/hisobot [on|off]` (`/report`)
- Shaxsiy Telegram: `/suhbatlar [bugun|kecha|YYYY-MM-DD] [ism]` (userbot yozishmalarining to'liq matni, 7 kun)
- Media (faqat so'ralganda): `Saqlangan xabarlardan PUBG ga oid rasmlarni 2-chi akkauntimga yubor` (matn yoki ovoz; ro'yxatni tasdiqlash tugmasi bilan)
- Kuzatuv (bir martalik): `PUBG haqida yangi xabar kelsa menga xabar ber`, `Aziz yozsa menga xabar ber`
- Yordam: `/avto` (media), `/kuzatuv` (bir martalik tekshiruv)
- Boshqa: `/calc`, `/translate`, `/random`, `/password`, `/game`, `/stats`, `/logout`, `/help`
