const CACHE_NAME = 'quran-v3';
const ASSETS = [
  './',
  './index.html'
];

// O'rnatish jarayoni
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Aktivlashtirish va eski kesh xatolarini tozalash
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fayllarni chaqirish (Tarmoq birinchi strategiyasi - xatolik ko'rsatmaydi)
self.addEventListener('fetch', (e) => {
  // Shriftlar yoki tashqi linklar keshga xalaqit bermasligi uchun tekshirish
  if (!e.request.url.startsWith(self.location.origin)) {
    return; 
  }
  
  e.respondWith(
    fetch(e.request)
      .then((response) => {
        // Agar internet bo'lsa va yuklansa, keshni yangilab qo'yadi
        if (response.status === 200) {
          const cacheCopy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, cacheCopy));
        }
        return response;
      })
      .catch(() => {
        // Agar internet bo'lmasa, keshdan qidiradi
        return caches.match(e.request);
      })
  );
});