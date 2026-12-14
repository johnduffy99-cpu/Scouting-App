const CACHE='scoutline-v1-8-4-build-2026-12-14-1';
const ASSETS=['/','/index.html','/manifest.webmanifest','/icon.svg','/icons/apple-touch-icon.png','/icons/icon-192.png','/icons/icon-512.png','/icons/icon-maskable-512.png','/src/styles.css','/src/main.js','/src/dictation.js','/src/recorded-voice.js','/src/inline-voice.js','/src/voice-store.js','/src/model.js','/src/assignment-mode.js','/src/goalkeeper-workflow.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();
caches.open(CACHE).then(c=>c.put(e.request,copy));
return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('/index.html'))))});
