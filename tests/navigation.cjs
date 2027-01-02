const assert=require("node:assert/strict"),fs=require("node:fs");
const root=fs.existsSync("dist/index.html")?"dist/":"";
const {paths,fromLocation,group}=require("../"+root+"router.js");
const html=fs.readFileSync(root+"index.html","utf8"), config=JSON.parse(fs.readFileSync("vercel.json","utf8"));
for(const [view,path] of Object.entries(paths)){
 assert.equal(fromLocation(path),view);
 assert.equal(fromLocation(path+"/"),view);
 assert.equal(fromLocation("/", "#"+view),view);
 assert.match(html,new RegExp('id="'+view+'" class="screen"'));
 if(path!=="/")assert.ok(config.rewrites.some(r=>r.source===path&&r.destination==="/index.html"));
}
assert.equal(fromLocation("/index.html"),"home");
assert.equal(fromLocation("/","##unknown"),"home");
assert.equal(group("preferences"),"booking");
assert.equal(group("match"),"booking");
assert.ok(config.rewrites.every(r=>!r.source.startsWith("/api")&&!r.source.includes("(.*)")));
for(const [,path,view] of html.matchAll(/href="([^"]+)" data-view="([^"]+)"/g))assert.equal(path,paths[view]);
for(const [,view,path] of html.matchAll(/data-view="([^"]+)" href="([^"]+)"/g))assert.equal(path,paths[view]);
console.log("PASS: 11 dedicated URLs, legacy hash compatibility, exact rewrites, navigation links and ride progress grouping");
