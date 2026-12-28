const CACHE = 'examresizer-core-v20';
const core = ['/manifest.json','/favicon.png','/favicon-192.png','/apple-touch-icon.png','/favicon-512.png','/', '/site.css','/front.css','/study-desk.webp','/night-clouds.webp','/challenge-islands.webp','/new-year-sky.webp','/js/front.js','/js/globe.js','/vendor/lucide.min.js','/brand.css','/utilities.css','/js/app.js','/js/study.js','/library.html'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE).then(cache=>cache.addAll(core)).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(name.startsWith('examresizer-core-') && name!==CACHE) await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==location.origin||url.search||
    !/^\/(?:$|(?:index|library|resizer|mock|pyq|iq|pdf|about|contact|disclaimer|privacy-policy|exam-upload-guide|mock-score-review|work-rate-problems|terms-and-conditions|study-[a-z0-9-]+)\.html$|(?:vendor|js)\/|data\/(?:exam-patterns|(?:gate|practice)-[a-z0-9_]+-\d{2})\.json$|mocks\/subjects\/SUBJECT_[A-Z0-9_]+\.json$|[^/]+\.(?:css|png|webp)$)/.test(url.pathname)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try {
      const response=await fetch(request);
      if(response.status===200&&!response.redirected&&!/no-store|private/i.test(response.headers.get('Cache-Control')||'')){
        await cache.put(request,response.clone()).catch(()=>{});
      }
      return response;
    }catch(error){
      const cached=await cache.match(request);
      if(cached) return cached;
      throw error;
    }
  })());
});
