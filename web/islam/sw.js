

'use strict';
 
const VERSION = 'open-1'                ;                                              
const PREFIX = 'jawna-islam-';
const SHELL = PREFIX + 'shell-' + VERSION;    
const ASSETS = PREFIX + 'assets-v1';           
const DATA = PREFIX + 'data-v1';               
const PAGES = PREFIX + 'pages-v1';             
const KEEP = [SHELL, ASSETS, DATA, PAGES];
const MAX_PAGES = 60, MAX_ASSETS = 400, MAX_DATA = 800;  
const MAX_BYTES = 25 * 1024 * 1024;            

const SHELL_URLS = [
  '/islam/cards/source-signs-697434ab7933.woff2',
  '/islam/contact/', '/islam/contact/contact.css?v=d4131f58a140', '/islam/contact/contact.js?v=19d3f6a78f4b', '/islam/contact/client.js?v=486f53eac3fc',
  '/islam/adhkar/media.js?v=0d2d3c57eda9', '/islam/adhkar/readers.js?v=b07f2c2fa417', '/islam/adhkar/readers.css?v=600a65276240',
  '/islam/water/',  
  '/islam/ui/jawna-lab.js?v=6faf0498a69e',
  '/islam/', '/islam/home/', '/islam/today/',   '/islam/settings/', '/islam/about/',  
  '/islam/quran/', '/islam/adhkar/', '/islam/hadith/', '/islam/search/', '/islam/prayer/', '/islam/alarm/', '/islam/qibla/', '/islam/reminders/',    
  '/islam/manifest.webmanifest',
  '/islam/ui/jawna-ui.css?v=76cb07f5ec42', '/islam/ui/jawna-ui.js?v=ff70495ab2a4', '/islam/ui/jawna-settings.js?v=801271c0037f', '/islam/i18n/ui-en.json?v=26e778b26cb2', '/islam/ui/icons.svg?v=f6a8cc699251f1445543bf420b7124055c4312e7339462d5cd797c8ca654ce21',
  '/islam/ui/jawna-quran-meta.js?v=7aae95ca7e4d',
  '/islam/settings/settings.css?v=a05785f1cd77', '/islam/settings/settings.js?v=79088e447a7a',
  '/islam/about/about.css?v=f41011260285',
  '/islam/today/streak.js?v=5b9960cd8ad5', '/islam/today/today.css?v=ba9811f67ca0', '/islam/today/today.js?v=d37bd5baee4d', '/islam/today/jawna-refs.js?v=c37733c1db49', '/islam/reminders/reminders-runtime.js?v=2785ff32cdd0', '/islam/reminders/group-share.js?v=e86c6405d7bf',
   
  '/islam/icons/icon-192.png?v=4b9052374928eaad727b3be5b24a75bb0b14d1098a2e2e6db9ec97ba56b0798d', '/islam/icons/apple-touch-icon.png?v=86f634649e3b32ed1297569aa7bf03b66ea1b8f09a3c74765e8c9b25f4739ad7', '/islam/icons/favicon.svg?v=f529e70fe71e08e3dc7bda7cc20dd6757f47198419a5d7712944d00da41d063b',
  '/quran/fonts/amiri-quran.woff2', '/quran/text/quran-uthmani.txt', '/quran/text/quran-simple.txt', '/islam/open-config.js', '/islam/ui/open-content.js'
];

 
 
const CORE = ['/islam/', '/islam/home/'];
const LINK = /(?:src|href)="(\/(?:islam|alarm|quran|hadith|prayer)\/[^"#<>]+?\.(?:js|css|svg|png|webp|json|woff2|webmanifest)(?:\?[^"#<>]*)?)(?:#[^"]*)?"/g;
const stamped = u => /[?&]v=[0-9a-f]{8,}/.test(u) || /-[0-9a-f]{12}\.woff2$/.test(u) || /\/bootr-[0-9a-f]{16}-\d{3}\.json$/.test(u);  
const FILL_DONE = '/islam/__sw-fill-done';


const FILL2_DONE = '/islam/__sw-fill2-done';
const IDLE_PAGES = ['/islam/ramadan/', '/islam/calendar/', '/islam/zakat/', '/islam/hifz/', '/islam/feqh/', '/islam/duas/', '/islam/names/', '/islam/learn/'];
async function pool(list, n, fn) { const q = [...list]; await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length) { try { await fn(q.shift()); } catch (_) {} } })); }
async function grab(pages, extra, conc) {
  const cache = await caches.open(SHELL), want = new Set(extra);
  await pool(pages, conc, async url => {
    let res = await cache.match(url);
    if (!res) { res = await fetch(new Request(url, { cache: 'reload', credentials: 'same-origin' })); if (!res.ok) return; await cache.put(url, res.clone()); }
    const html = await res.text();
    for (const m of html.matchAll(LINK)) if (m[1] !== '/islam/sw.js' && want.size < 160) want.add(m[1]);
  });
  const olds = (await caches.keys()).filter(n => n !== SHELL && (n.startsWith(PREFIX + 'shell-') || n === ASSETS));
  await pool([...want], conc, async url => {
    if (await cache.match(url)) return;
    if (stamped(url)) for (const n of olds) { const r = await (await caches.open(n)).match(url); if (r && r.status === 200 && !r.redirected) { await cache.put(url, r); return; } }
     
    const res = await fetch(new Request(url, { cache: stamped(url) ? 'default' : 'reload', credentials: 'same-origin' }));
    if (res.ok) await cache.put(url, res);
  });
}
let fillP = null;
function fill() {
  return fillP || (fillP = (async () => {
    const cache = await caches.open(SHELL);
    if (!(await cache.match(FILL_DONE))) {
      await grab(SHELL_URLS.filter(u => u.endsWith('/')), SHELL_URLS.filter(u => !u.endsWith('/')), 3);
      await cache.put(FILL_DONE, new Response('1'));
    }
     
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(PREFIX) && !KEEP.includes(n)).map(n => caches.delete(n)));
    if (!(await cache.match(FILL2_DONE))) {
      await new Promise(r => setTimeout(r, 8000));  
      await grab(IDLE_PAGES, [], 2);
      await cache.put(FILL2_DONE, new Response('1'));
    }
  })().catch(() => { fillP = null; }));
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await grab(CORE, SHELL_URLS.filter(u => /manifest/.test(u)), 6);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    if (self.registration.navigationPreload) { try { await self.registration.navigationPreload.enable(); } catch (_) {} }
    await self.clients.claim();
  })());
   
  fill();
});

function bypass(req, url) {
  if (req.method !== 'GET') return true;
  if (url.origin !== self.location.origin) return true;
  if (req.headers.has('range')) return true;                               
  const p = url.pathname;
  if (p.startsWith('/api/') || p.startsWith('/islam/api/')) return true;   
  if (p === '/islam/sw.js' || p === '/notifications-sw.js') return true;
  if (/\.(mp3|m4a|aac|ogg|opus|wav|webm|mp4)$/i.test(p) || p.startsWith('/quran/audio/') || p.startsWith('/quran/wbw/')) return true;
  if (req.destination === 'audio' || req.destination === 'video') return true;
  if (req.cache === 'no-store') return true;
  return false;
}

function cacheable(res) {
  if (!res || res.status !== 200 || res.type !== 'basic') return false;
  if (/no-store/i.test(res.headers.get('cache-control') || '')) return false;
  const len = +res.headers.get('content-length');
  return !(len > MAX_BYTES);
}

async function trim(name, max) {
  const cache = await caches.open(name), keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function fromShell(req) {
  const shell = await caches.open(SHELL);
  return shell.match(req);
}

 
async function page(event) {
  const req = event.request, url = new URL(req.url);
  const key = url.origin + url.pathname;  
  const keep = res => { if (cacheable(res)) { const copy = res.clone(); event.waitUntil(caches.open(PAGES).then(c => c.put(key, copy)).then(() => trim(PAGES, MAX_PAGES))); } return res; };
  const copy = async () => (await (await caches.open(PAGES)).match(key)) || (await fromShell(key));
  const net = (async () => { const pre = event.preloadResponse ? await event.preloadResponse : null; return pre || fetch(req); })();
  const wait = ms => new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
  

  const t0 = Date.now();
  let shown = null;  
  const limit = copy().then(async h => { if (!h) return 4000; const txt = await h.clone().text(); if (!(await ready(txt))) return 4000; shown = txt; return FAST; }).catch(() => 4000);
  let slow = false;
  try {
    const res = await Promise.race([net, limit.then(ms => wait(Math.max(0, ms - (Date.now() - t0)))).catch(e => { slow = true; throw e; })]);
    if (res && res.status >= 500 && res.status <= 504) return (await copy()) || res;  
    

    if (res && (res.type === 'opaqueredirect' || res.status === 404) && /^\/islam\/[a-z0-9][a-z0-9_\/-]*$/i.test(url.pathname) && !/^\/islam\/(?:api|asr-model)\//.test(url.pathname))
      return Response.redirect(new URL(url.pathname.endsWith('/') ? '/islam/home/' : url.pathname + '/' + url.search, url).href, 302);
    return keep(res);
  } catch (_) {
    const hit = await copy();
    if (hit) { if (slow) event.waitUntil(net.then(res => fresher(event, key, res, shown)).catch(() => {})); return hit; }
     
    if (slow) { try { return keep(await Promise.race([net, wait(26000)])); } catch (e) {} }
    return offline();
  }
}

const FAST = 0;  
async function ready(html) {
  try {
    const urls = [];
    for (const m of html.matchAll(LINK)) if (m[1] !== '/islam/sw.js' && stamped(m[1])) urls.push(m[1]);
    if (!urls.length) return false;
    const cs = await Promise.all([ASSETS, SHELL, DATA].map(n => caches.open(n)));
    const has = async u => { for (const c of cs) if (await c.match(u)) return true; return false; };
    return (await Promise.all(urls.map(has))).every(Boolean);
  } catch (_) { return false; }
}

 
 
 
async function fresher(event, key, res, shown) {
  if (!cacheable(res)) return;
  const txt = shown == null ? null : await res.clone().text();
  await (await caches.open(PAGES)).put(key, res);
  await trim(PAGES, MAX_PAGES);
  if (txt == null || txt === shown || !event.resultingClientId) return;
  for (let i = 0; i < 20; i++) {
    const c = await self.clients.get(event.resultingClientId);
    if (c) { c.postMessage({ t: 'fawz-fresh-page' }); return; }
    await new Promise(r => setTimeout(r, 100));
  }
}

function offline() {
  const html = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>غير متصل</title>' +
    '<style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f2f2f7;color:#000;font-family:-apple-system,"SF Arabic",system-ui,"Segoe UI",Tahoma,sans-serif;text-align:center;padding:24px}@media(prefers-color-scheme:dark){body{background:#000;color:#fff}p{color:#aeaeb2!important}}' +
    'i{display:inline-grid;place-items:center;width:64px;height:64px;border-radius:20px;background:rgba(14,125,87,.12);color:#0e7d57;font-style:normal;font-size:30px}h1{font-size:22px;margin:16px 0 6px}p{color:#6c6c70;margin:0 0 20px;line-height:1.6}a{display:inline-block;padding:12px 22px;border-radius:12px;background:#0e7d57;color:#fff;text-decoration:none;font-weight:700}</style></head>' +
    '<body><div><i aria-hidden="true">☾</i><h1>أنت غير متصل</h1><p>هذه الصفحة لم تُحفظ بعد للعمل دون اتصال.<br>الصفحات التي فتحتها من قبل تعمل دون إنترنت.</p><a href="/islam/prayer/">مواقيت الصلاة</a> <a href="" onclick="location.reload();return false" style="background:transparent;color:#0e7d57">إعادة المحاولة</a></div>' +
    '<script>try{var s=JSON.parse(localStorage.getItem("jawna.settings")||"{}");if(s.ui&&s.ui.lang&&s.ui.lang!=="ar"){document.documentElement.lang="en";document.documentElement.dir="ltr";document.title="Offline";var q=function(x){return document.querySelector(x)};q("h1").textContent="You are offline";q("p").innerHTML="This page has not been saved for offline use yet.<br>Pages you opened before work without internet.";var a=document.querySelectorAll("a");a[0].textContent="Prayer times";a[1].textContent="Try again";}}catch(e){}<\/script></body></html>';  
  return new Response(html, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

 
async function swr(event, name, max) {
  const req = event.request;
  const cache = await caches.open(name);
  const hit = (await cache.match(req)) || (await fromShell(req));
  const isStamped = stamped(req.url);
  if (hit && isStamped) return hit;  
  const previous = isStamped ? cache.keys(req, { ignoreSearch: true }).catch(() => []) : null;
  const update = fetch(req).then(async res => {
    if (cacheable(res)) {
      await cache.put(req, res.clone());
      if (previous) {
        for (const key of await previous) if (key.url !== req.url) await cache.delete(key);
      }
      await trim(name, max);
    }
    return res;
  });
  if (hit) { event.waitUntil(update.catch(() => {})); return hit; }
  const older = async () => (await cache.match(req, { ignoreSearch: true })) || (await (await caches.open(SHELL)).match(req, { ignoreSearch: true }));
  try { const res = await update; if (res.status >= 500) return (await older()) || res; return res; }
  catch (e) { const old = await older(); if (old) return old; throw e; }
}

self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (bypass(req, url)) return;
  try { event.waitUntil(fill()); } catch (_) {}
  if (req.mode === 'navigate') { event.respondWith(page(event)); return; }
  const p = url.pathname;
  if (/\.json$/i.test(p) || p.endsWith('.webmanifest')) { event.respondWith(swr(event, DATA, MAX_DATA)); return; }
  if (/\.(js|css|svg|png|jpg|jpeg|webp|woff2|ttf)$/i.test(p))   { event.respondWith(swr(event, ASSETS, MAX_ASSETS)); return; }
   
});

 
 
self.addEventListener('push', event => event.waitUntil((async () => {
  const c = await caches.open('fawzrings'), res = await c.match('/islam/__rings.json'), now = Date.now();
  const data = res ? await res.json().catch(() => ({})) : {};
  const seenRes = await c.match('/islam/__shown.json'), seen = seenRes ? await seenRes.json().catch(() => []) : [];
  const due = (data.items || []).filter(x => x.at <= now + 10000 && x.at > now - 300000 && !seen.includes(x.p + ':' + x.at));
  const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const live = wins.some(w => { try { return w.focused && w.visibilityState === 'visible' && /^\/(islam\/)?prayer\//.test(new URL(w.url).pathname); } catch (_) { return false; } });
  if (!due.length || live) return;
  for (const x of due) {
    await self.registration.showNotification(x.title, { body: x.body || '', tag: 'fawz-prayer-' + x.p, renotify: true, silent: !!x.quiet,
      requireInteraction: !x.quiet, icon: '/islam/icons/icon-192.png', badge: '/islam/icons/icon-192.png', vibrate: x.quiet ? [] : [300, 150, 300], data: { url: '/islam/prayer/' } });
    seen.push(x.p + ':' + x.at);
  }
  await c.put('/islam/__shown.json', new Response(JSON.stringify(seen.slice(-60))));
})()));
self.addEventListener('notificationclick', event => {
   
  if(event.notification.data && event.notification.data.xsync){
    const n=event.notification,d=n.data;
    const action={token:Date.now()+'-'+Math.random(),at:Date.now(),action:event.action||'open',item:{id:d.rid,url:d.url,title:d.title,body:d.body}};
    event.waitUntil(xsyncAction(action));
    if(event.action==='skip'||event.action==='snooze'){n.close();return;}
  }
  const tag = String(event.notification.tag || '');
  event.notification.close();
  let target = '/islam/prayer/';  
  if (tag.startsWith('islam-reminder-')) {
    try { const u = new URL((event.notification.data && event.notification.data.url) || '/islam/prayer/', self.location.origin); if (u.origin === self.location.origin && (u.pathname.startsWith('/islam/') || event.notification.data.xsync)) target = u.href; } catch (_) {}
  }
  event.waitUntil((async () => {
    const href = new URL(target, self.location.origin).href;
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const same = wins.find(w => w.url === href);
    if (same) { try { return await same.focus(); } catch (_) {} }
    const islam = wins.find(w => { try { return new URL(w.url).pathname.startsWith('/islam/'); } catch (_) { return false; } });
    if (islam && 'navigate' in islam) { try { const w = await islam.navigate(href); if (w) return await w.focus(); } catch (_) {} }
    return self.clients.openWindow(href);
  })());
});

self.addEventListener('message', event => {
  const type = event.data && event.data.type;
  if (type === 'jawna-islam:skip-waiting') self.skipWaiting();
  if (type === 'jawna-islam:clear') event.waitUntil(caches.keys().then(ns => Promise.all(ns.filter(n => n.startsWith(PREFIX) || n.startsWith('jawna-fzfind-')).map(n => caches.delete(n)))));
  if (type === 'jawna-islam:version' && event.ports && event.ports[0]) event.ports[0].postMessage({ version: VERSION });
});

 

 

 

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

 

 

 

 

 

 

 

 

 

 

 

 

 

 

 

 

 

 

 

 

 
 
 
 
 

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

 
function xsyncAction(action){
  return new Promise((resolve,reject)=>{
    const r=indexedDB.open('jawna-xsync-actions',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('actions',{keyPath:'token'});
    r.onerror=()=>reject(r.error);
    r.onsuccess=()=>{const db=r.result,tx=db.transaction('actions','readwrite');tx.objectStore('actions').put(action);tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>{db.close();reject(tx.error);};};
  }).then(()=>self.clients.matchAll({type:'window',includeUncontrolled:true})).then(ws=>ws.forEach(w=>w.postMessage({type:'jawna-xsync-action'})));
}
self.addEventListener('notificationclose',event=>{
  const d=event.notification.data;
  if(d&&d.xsync)event.waitUntil(xsyncAction({token:Date.now()+'-'+Math.random(),at:Date.now(),action:'skip',item:{id:d.rid,url:d.url,title:d.title,body:d.body}}));
});
