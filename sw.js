"use strict";
const CACHE="resride-install-v8.1";
const OFFLINE="./offline.html";
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([OFFLINE,"./resride-icon-192.png","./resride-icon-512.png"])).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("resride-install-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const req=event.request,url=new URL(req.url);
 // No caching or interception of authentication, payment, API or external map requests.
 if(req.method!=="GET"||url.origin!==self.location.origin||url.pathname.includes("/api/")||url.pathname.includes("/__/")||req.headers.has("Authorization"))return;
 if(/resride-icon-(192|512)\.png$/.test(url.pathname)){event.respondWith(caches.match(req).then(hit=>hit||fetch(req)));return;}
 if(req.mode==="navigate")event.respondWith(fetch(req).catch(()=>caches.match(OFFLINE)));
});
