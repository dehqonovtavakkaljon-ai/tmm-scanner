/*
 * TMM skaner — oflayn keshi (service worker).
 * Sahifa bir marta internet bilan ochilgach, uning fayllari (HTML, Telegram skripti, shtrix-kod kutubxonasi va .wasm)
 * telefonda saqlanadi. Internet yo‘q yoki sekin bo‘lsa, sahifa keshdan ochiladi.
 * Serverga yuborish (POST /api/...) bu yerda USHLANMAYDI — u har doim to‘g‘ridan-to‘g‘ri tarmoqqa ketadi.
 * Fayllar o‘zgarsa CACHE nomidagi raqamni oshiring — eski kesh o‘chiriladi.
 */
'use strict';

var CACHE = 'tmm-scanner-v4-2';
var ZXING = 'https://cdn.jsdelivr.net/npm/zxing-wasm@2.2.4/dist/iife/reader/index.js';
var ZXING_WASM = 'https://fastly.jsdelivr.net/npm/zxing-wasm@2.2.4/dist/reader/zxing_reader.wasm';
var TG_SCRIPT = 'https://telegram.org/js/telegram-web-app.js';
var SHELL = './';                       // index.html (so‘rov parametrlari ?w=&lat=… keshda e’tiborga olinmaydi)
var CDN_HOSTS = ['cdn.jsdelivr.net', 'fastly.jsdelivr.net', 'telegram.org'];
var NETWORK_TIMEOUT_MS = 4000;          // sahifa shu vaqtda tarmoqdan kelmasa — keshdagisi ko‘rsatiladi

function put(cache, request) {
    return fetch(request).then(function (response) {
        // opaque (no-cors, status 0) javob ham saqlanadi — <script> uchun yetarli
        if (response.ok || response.type === 'opaque') return cache.put(request, response);
    }).catch(function () { /* bittasi yuklanmasa ham qolganlari saqlanadi */ });
}

self.addEventListener('install', function (event) {
    event.waitUntil(caches.open(CACHE).then(function (cache) {
        return Promise.all([
            put(cache, new Request(SHELL, { cache: 'reload' })),
            put(cache, new Request(TG_SCRIPT, { mode: 'no-cors' })),
            put(cache, new Request(ZXING, { mode: 'no-cors' })),
            put(cache, new Request(ZXING_WASM, { mode: 'cors' }))
        ]);
    }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
    event.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k.indexOf('tmm-scanner-v4-') === 0 && k !== CACHE; })
            .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});

/** Sahifa: avval tarmoq (yangi versiya), sekin/yo‘q bo‘lsa — kesh */
function networkFirst(request) {
    return caches.open(CACHE).then(function (cache) {
        var fromNetwork = fetch(request).then(function (response) {
            if (response.ok) cache.put(SHELL, response.clone());
            return response;
        });
        var timer;
        var timeout = new Promise(function (resolve) {
            timer = setTimeout(function () { resolve(null); }, NETWORK_TIMEOUT_MS);
        });
        return Promise.race([fromNetwork.catch(function () { return null; }), timeout]).then(function (response) {
            clearTimeout(timer);
            if (response) return response;
            return cache.match(SHELL, { ignoreSearch: true }).then(function (cached) {
                return cached || fromNetwork; // keshda yo‘q — tarmoqni kutamiz (xato bo‘lsa — brauzer xatosi)
            });
        });
    });
}

/** Kutubxonalar (versiyasi URL da qotirilgan): avval kesh, yo‘q bo‘lsa tarmoq va keshga yozish */
function cacheFirst(request) {
    return caches.open(CACHE).then(function (cache) {
        return cache.match(request, { ignoreVary: true }).then(function (cached) {
            if (cached) {
                if (request.url.indexOf(TG_SCRIPT) === 0) put(cache, request); // Telegram skripti — fonda yangilanadi
                return cached;
            }
            return fetch(request).then(function (response) {
                if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
                return response;
            });
        });
    });
}

self.addEventListener('fetch', function (event) {
    var request = event.request;
    if (request.method !== 'GET') return;           // API ga POST — tegilmaydi
    var url = new URL(request.url);
    if (request.mode === 'navigate' && url.origin === self.location.origin) {
        event.respondWith(networkFirst(request));
        return;
    }
    if (CDN_HOSTS.indexOf(url.hostname) >= 0) {
        event.respondWith(cacheFirst(request));
    }
});
