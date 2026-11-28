# 📷 TMM skaner — Telegram Mini App

Botdagi «🅿️ Sektorga qo‘yish» / Saralash / LOT oqimida VIN yig‘ish qadamida chiqadigan **«📷 Skaner»**
tugmasi shu sahifani ochadi. Telefonning orqa kamerasi bilan shtrix-kodlar (DataMatrix — UzAuto yorlig‘i,
QR, Code128, Code39) uzluksiz o‘qiladi, VIN'lar ro‘yxatga qo‘shiladi (tebranish bilan), keraksizini ✕ bilan
o‘chirish mumkin. **«📤 Yuborish (N)»** bosilganda VIN'lar botga qaytadi (`Telegram.WebApp.sendData`),
bot ularni oddiy yozilgan VIN kabi tekshiradi (ombor geozonasi, takror, chegara) va darhol yuboradi.

- Sahifa **serverga murojaat qilmaydi** — faqat statik fayl. Bot tokeni, parol va boshqa sirlar yo‘q.
- Bir yuborishda ko‘pi bilan 190 ta VIN (Telegram `sendData` chegarasi — 4096 bayt).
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
