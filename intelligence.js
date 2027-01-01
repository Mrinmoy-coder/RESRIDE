"use strict";
// Pure research engine: seeded synthetic data + random forest inference and guarded agent loop.
(function(root){
 const FEATURES=["road proxy km","congestion scenario","rush-hour indicator","rain scenario","junction-density proxy"];
 function rng(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
 function dataset(n,seed){const r=rng(seed);return Array.from({length:n},()=>{const d=.15+18*r(),c=r(),p=r()>.6?1:0,rain=r()>.8?1:0,j=r();return {x:[d,c,p,rain,j],y:2+2.25*d+9*c*c+4*p+3*rain+4*j+1.8*d*c+(r()-.5)*3}})}
 function mean(rows){return rows.reduce((s,r)=>s+r.y,0)/Math.max(1,rows.length)}
 function fitTree(rows,depth,rand){
  const avg=mean(rows);if(depth<=0||rows.length<18)return {v:avg};
  let best=null;const fs=[0,1,2,3,4].sort(()=>rand()-.5).slice(0,3);
  for(const f of fs){const vals=rows.map(r=>r.x[f]).sort((a,b)=>a-b);for(const q of [.2,.4,.6,.8]){const t=vals[Math.floor(q*(vals.length-1))];const l=rows.filter(r=>r.x[f]<=t),r=rows.filter(r=>r.x[f]>t);if(l.length<7||r.length<7)continue;const lm=mean(l),rm=mean(r);const loss=l.reduce((s,x)=>s+(x.y-lm)**2,0)+r.reduce((s,x)=>s+(x.y-rm)**2,0);if(!best||loss<best.loss)best={f,t,l,r,loss}}}
  if(!best)return {v:avg};return {f:best.f,t:best.t,l:fitTree(best.l,depth-1,rand),r:fitTree(best.r,depth-1,rand)};
 }
 function infer(tree,x){while(tree.v===undefined)tree=x[tree.f]<=tree.t?tree.l:tree.r;return tree.v}
 function train(){const rows=dataset(1400,9901),train=rows.slice(0,1120),test=rows.slice(1120),r=rng(905);const trees=Array.from({length:25},()=>fitTree(Array.from({length:740},()=>train[Math.floor(r()*train.length)]),7,r));const raw=x=>trees.reduce((s,t)=>s+infer(t,x),0)/trees.length;const errs=test.map(row=>Math.abs(raw(row.x)-row.y)).sort((a,b)=>a-b);const baselineMae=test.reduce((s,row)=>s+Math.abs(2+3*row.x[0]-row.y),0)/test.length;const mae=errs.reduce((a,b)=>a+b,0)/errs.length;
  return {count:train.length,testCount:test.length,treeCount:trees.length,baselineMae,mae,p90:errs[Math.floor(.90*errs.length)],predict:(d,c,p,rain,j=.5)=>Math.max(2,raw([Math.min(18,Math.max(.15,d)),c,p,rain,j])),features:FEATURES};
 }
 function eligible(v,p){return v.available&&!p.excluded.includes(v.id)&&v.seats>=p.seats&&v.hygiene>=80&&v.water>=65&&(!p.accessible||v.accessible)}
 function dispatch({fleet,origin,prefs,model,distance,traffic}){
  const constraints={...prefs,excluded:prefs.excluded||[]},trace=[];
  trace.push({name:"Planner",message:"Read pickup, ride mode, passenger count and accessibility preferences.",state:"complete"});
  const filtered=fleet.filter(v=>eligible(v,constraints)&&distance(origin,v)*1.3<=18);
  trace.push({name:"Fleet & hygiene",message:filtered.length+" of "+fleet.length+" vehicles meet availability, capacity, readiness and model-distance constraints.",state:filtered.length?"complete":"blocked"});
  if(!filtered.length){trace.push({name:"Verifier",message:"No safe eligible match. Change preferences or retry later; no constraints relaxed.",state:"blocked"});return {selected:null,ranked:[],trace}}
  const ranked=filtered.map(v=>{const d=distance(origin,v)*1.3;const junction=Math.min(.85,.35+d*.035);const eta=Math.ceil(model.predict(d,traffic.congestion,traffic.peak,traffic.rain,junction));return {...v,distance:d,eta,score:eta*(prefs.priority?1.55:1)+(100-v.hygiene)*.12+(100-v.water)*.075}}).sort((a,b)=>a.score-b.score||a.id.localeCompare(b.id));
  trace.push({name:"ETA model",message:"Random forest scored "+ranked.length+" eligible candidate"+(ranked.length===1?"":"s")+" using synthetic traffic and distance features.",state:"complete"});
  const selected=ranked.find(v=>eligible(v,constraints))||null;
  trace.push({name:"Verifier",message:selected?"Rechecked constraints for "+selected.id+". Recommendation prepared; confirmation is required.":"No valid alternative remains.",state:selected?"complete":"blocked"});
  return {selected,ranked,trace};
 }
 function interpret(text){const s=text.toLowerCase(),p={};if(/priority|urgent|restroom soon|toilet soon/.test(s))p.type="priority";else if(/family|xl|five|5 passengers/.test(s))p.type="family";else if(/comfort|standard/.test(s))p.type="standard";if(/wheelchair|accessible|accessibility/.test(s))p.accessible=true;const n=s.match(/\b([1-5])\s*(?:passengers?|people|persons?|seats?|members?)/);if(n)p.seats=+n[1];return p}
 root.ResrideAI={train,dispatch,eligible,interpret,FEATURES};
})(globalThis);
