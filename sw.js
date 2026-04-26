const CACHE_NAME='translator-pro-v2';
const FILES=['/','/index.html','/manifest.json','/icon-192.png','/icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))));});
self.addEventListener('fetch',event=>{
  if(event.request.url.includes('/.netlify/functions/')) return;
  event.respondWith(caches.match(event.request).then(response=>response||fetch(event.request)));
});
