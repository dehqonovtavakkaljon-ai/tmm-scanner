# 📷 TMM skaner — Telegram Mini App

Botdagi «🅿️ Sektorga qo‘yish» / Saralash / LOT oqimida VIN yig‘ish qadamida chiqadigan **«📷 Skaner»**
tugmasi shu sahifani ochadi. Telefonning orqa kamerasi bilan shtrix-kodlar (DataMatrix — UzAuto yorlig‘i,
QR, Code128, Code39) uzluksiz o‘qiladi, VIN'lar ro‘yxatga qo‘shiladi (tebranish bilan), keraksizini ✕ bilan
o‘chirish mumkin. **«📤 Yuborish (N)»** bosilganda VIN'lar botga qaytadi (`Telegram.WebApp.sendData`),
bot ularni oddiy yozilgan VIN kabi tekshiradi (ombor geozonasi, takror, chegara).
**Sektorga qo‘yish / LOT:** ombor → joylashuv (📍 yoki skaner `s=loc`) → bot «Sektor raqamini yuboring (0–99)»
(LOT 0–9999) deb so‘raydi. Sektor kiritilmaguncha «📷 Skaner» tugmasi yo‘q, VIN / rasm / skaner ma’lumoti
«Avval sektor raqamini kiriting.» bilan rad etiladi. Sektor kiritilgach skaner (`s=scan`) chiqadi, skanerdagi
«📤 Yuborish» partiyani shu sektor bilan darhol yuboradi. Har yuborishdan keyin sektor o‘chiriladi va bot
«Keyingi partiya uchun sektor raqamini yuboring» deb qayta so‘raydi (eski sektor keyingi partiyaga o‘tmaydi;
«🔢 Sektorni almashtirish» tugmasi yo‘q). **Saralash:** sektor va transport oldin, skaner VIN'larni darhol yuboradi.

- Sahifa **serverga murojaat qilmaydi** — faqat statik fayl. Bot tokeni, parol va boshqa sirlar yo‘q.
- Bir yuborishda ko‘pi bilan 185 ta VIN (Telegram `sendData` chegarasi — 4096 bayt, joylashuv bilan).

## 📍 Avtomatik joylashuv

Bot manzilga tanlangan ombor zonasini qo‘shadi: `?w=<ombor>&lat=&lng=&r=<metr>&s=scan|loc`.
Sahifa ochilganda GPS olinadi (Telegram `LocationManager`, bo‘lmasa brauzer `geolocation.watchPosition`) va holat ko‘rsatiladi:
«📍 Joylashuv aniqlanmoqda…» / «✅ Ombor hududidasiz (N m)» / «❌ Ombor hududidan tashqaridasiz».

- **`s=loc`** — joylashuv qadami (ombor tanlangandan keyin, sektordan oldin; «📤 Yuborish» da joylashuv yo‘q bo‘lsa):
  kamera ochilmaydi, «✅ Joylashuvni tasdiqlash» faqat hudud ichida faol → `{"t":"loc","loc":{…}}`.
- **`s=scan`** — VIN yig‘ish: yangi VIN faqat yangi (≤ 2 daqiqa), aniq (≤ 200 m) va hudud ichidagi nuqta bo‘lsa qo‘shiladi.
  Hududdan tashqarida yangi VIN qo‘shilmaydi, lekin «📤 Yuborish (N)» ishlaydi →
  `{"t":"vins","v":[…],"loc":{lat,lng,acc,ts} /* oxirgi ICHKI nuqta */,"cur":{…} /* hozirgi, ixtiyoriy */}`.
- Zona tekshiruvi sahifada faqat ko‘rsatish uchun. **Server** `loc` ni qayta tekshiradi: aniqlik ≤ 200 m, vaqti kelajakda
  emas (± 2 daqiqa soat farqi) va eskirmagan (tasdiqlash — 2 daqiqa, VIN'lar — 30 daqiqa), ombor hududida.
  Yaroqsiz yoki yo‘q bo‘lsa — botdagi 📍 / jonli joylashuv qoidasi; u ham bo‘lmasa rad etiladi (sababi bilan).
- Joylashuvga ruxsat berilmasa — xabar chiqadi: botda «📍 Joylashuvni yuborish» yoki jonli joylashuvni ulashing
  (VIN yig‘ish baribir mumkin, qarorni server botdagi joylashuv bo‘yicha qiladi).
- Kameraga ruxsat berilmasa — VIN'ni qo‘lda kiritish maydoni chiqadi.
- Kutubxonalar CDN dan: `telegram-web-app.js` va `zxing-wasm` (jsDelivr). Brauzerda `BarcodeDetector`
  DataMatrix bilan bo‘lsa (Android Chrome), o‘sha ishlatiladi.

## GitHub Pages ga joylash

Telegram Mini App faqat **HTTPS** manzilda ochiladi. Eng oddiy yo‘l — GitHub Pages:

1. GitHub'da **ochiq (public)** repozitoriy yarating (masalan `tmm-scanner`).
   Pullik (Pro/Team) akkauntda yopiq repozitoriydan ham Pages ishlaydi, lekin sahifaning o‘zi baribir ochiq bo‘ladi.
2. Repozitoriyga `scanner/index.html` faylini joylang (shu papkadagi `index.html`):
   ```
   tmm-scanner/
   └── scanner/
       └── index.html
   ```
3. Repozitoriy → **Settings → Pages** → *Build and deployment*: Source = **Deploy from a branch**,
   Branch = `main`, papka = `/ (root)` → **Save**.
4. 1–2 daqiqadan keyin sahifa ochiladi:
   `https://<github-login>.github.io/tmm-scanner/scanner/`
   (brauzerda ochib tekshiring — «Telegram botidagi «📷 Skaner» tugmasi orqali ochilishi kerak» yozuvi chiqadi).

## Serverni sozlash

`.env` (yoki lokal sinovda `.env.xorazm-test`) fayliga manzilni yozing va serverni qayta ishga tushiring:

```
TELEGRAM_SCANNER_URL=https://<github-login>.github.io/tmm-scanner/scanner/
```

Bo‘sh qoldirilsa «📷 Skaner» tugmasi chiqmaydi (funksiya o‘chirilgan).

Tugma faqat VIN yig‘ish qadamida, pastki menyuda chiqadi (Telegram `sendData` faqat pastki menyu
`web_app` tugmasidan ishlaydi). Sahifa yangilansa, GitHub'ga yangi `index.html` ni joylash kifoya —
serverni qayta ishga tushirish shart emas.
