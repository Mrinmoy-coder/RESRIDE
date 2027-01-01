"use strict";
(function(root){
 const cache=new Map();let lastRequest=0;
 function pointValid(p){return p&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&p.lat>=-90&&p.lat<=90&&p.lng>=-180&&p.lng<=180}
 function key(a,b){return [a.lat,a.lng,b.lat,b.lng].map(x=>x.toFixed(5)).join(",")}
 function decode(data){if(data?.code!=="Ok"||!Array.isArray(data.routes))throw Error("No road route returned");const routes=data.routes.slice(0,3).filter(r=>Number.isFinite(r.distance)&&r.distance>0&&Number.isFinite(r.duration)&&r.duration>0&&r.geometry?.type==="LineString"&&Array.isArray(r.geometry.coordinates)&&r.geometry.coordinates.length>=2&&r.geometry.coordinates.length<=20000&&r.geometry.coordinates.every(c=>Array.isArray(c)&&pointValid({lat:c[1],lng:c[0]}))).map(r=>({km:r.distance/1000,minutes:Math.ceil(r.duration/60),line:r.geometry.coordinates.map(c=>[c[1],c[0]])}));if(!routes.length)throw Error("No usable route");return routes}
 async function lookup(a,b,{fetcher=fetch,signal}={}){if(!pointValid(a)||!pointValid(b)||key(a,a)===key(b,b))throw Error("Choose distinct valid hubs");const k=key(a,b);if(cache.has(k))return cache.get(k);if(Date.now()-lastRequest<5000)throw Error("Please wait five seconds before another route request");lastRequest=Date.now();const url="https://router.project-osrm.org/route/v1/driving/"+[a,b].map(p=>p.lng.toFixed(5)+","+p.lat.toFixed(5)).join(";")+"?alternatives=true&overview=simplified&geometries=geojson&steps=false";const r=await fetcher(url,{signal,credentials:"omit",referrerPolicy:"no-referrer"});if(!r.ok)throw Error("Routing service unavailable");const result=decode(await r.json());if(cache.size>=15)cache.delete(cache.keys().next().value);cache.set(k,result);return result}
 root.ResrideRouting={lookup,decode,key};
})(globalThis);
