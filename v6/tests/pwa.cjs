const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const m=JSON.parse(fs.readFileSync("dist/manifest.json"));assert.equal(m.display,"standalone");assert.equal(m.id,"./");
for(const i of m.icons){const b=fs.readFileSync("dist/"+i.src);assert.equal(b.readUInt32BE(16)+"x"+b.readUInt32BE(20),i.sizes);}
const events={};const cache={addAll:async()=>{}},ctx=vm.createContext({URL,self:{location:{origin:"https://example.org"},addEventListener:(n,f)=>events[n]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches:{open:async()=>cache,match:async()=>"offline",keys:async()=>[]},fetch:async()=>{throw Error("offline")}});
vm.runInContext(fs.readFileSync("dist/sw.js","utf8"),ctx);let handled=0;const req=(url,method="GET",authorization=false)=>({request:{url,method,mode:"navigate",headers:{has:()=>authorization}},respondWith:p=>{handled++;p.catch(()=>{})}});
events.fetch(req("https://example.org/api/payment/order","POST"));events.fetch(req("https://example.org/api/payment/config"));events.fetch(req("https://example.org/__/auth/handler"));events.fetch(req("https://example.org/", "GET",true));events.fetch(req("https://other.org/x"));assert.equal(handled,0);
events.fetch(req("https://example.org/"));assert.equal(handled,1);
assert.match(fs.readFileSync("dist/offline.html","utf8"),/No order or ride has been created/);
console.log("PASS: install manifest, icon dimensions, offline fallback and payment/auth/cache exclusions");
