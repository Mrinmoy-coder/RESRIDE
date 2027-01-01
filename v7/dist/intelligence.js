"use strict";
// Pure research engine: seeded synthetic data + random forest inference and guarded agent loop.
(function(root){
 const FEATURES=["road proxy km","congestion scenario","rush-hour indicator","rain scenario","junction-density proxy"];
 function rng(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
 function dataset(n,seed){const r=rng(seed);return Array.from({length:n},()=>{const d=.15+18*r(),c=r(),p=r()>.6?1:0,rain=r()>.8?1:0,j=r();return {x:[d,c,p,rain,j],y:2+2.25*d+9*c*c+4*p+3*rain+4*j+1.8*d*c+(r()-.5)*3}})}
 function mean(rows){return rows.reduce((s,r)=>s+r.y,0)/Math.max(1,rows.length)}
 function fitTree(rows,depth,rand){
  const avg=mean(rows);if(depth<=0||rows.length<18)return {v:avg};
  let best=null;const fs=[0,1,2,3,4];for(let i=fs.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[fs[i],fs[j]]=[fs[j],fs[i]]}fs.length=3;
  for(const f of fs){const vals=rows.map(r=>r.x[f]).sort((a,b)=>a-b);for(const q of [.2,.4,.6,.8]){const t=vals[Math.floor(q*(vals.length-1))];const l=rows.filter(r=>r.x[f]<=t),r=rows.filter(r=>r.x[f]>t);if(l.length<7||r.length<7)continue;const lm=mean(l),rm=mean(r);const loss=l.reduce((s,x)=>s+(x.y-lm)**2,0)+r.reduce((s,x)=>s+(x.y-rm)**2,0);if(!best||loss<best.loss)best={f,t,l,r,loss}}}
  if(!best)return {v:avg};return {f:best.f,t:best.t,l:fitTree(best.l,depth-1,rand),r:fitTree(best.r,depth-1,rand)};
 }
 function infer(tree,x){while(tree.v===undefined)tree=x[tree.f]<=tree.t?tree.l:tree.r;return tree.v}
 function fitRegularized(rows,depth,lambda=3,gamma=.15){
  const sum=rs=>rs.reduce((a,r)=>a+r.y,0),gain=rs=>sum(rs)**2/(rs.length+lambda),value=sum(rows)/(rows.length+lambda);
  if(!depth||rows.length<24)return {v:value};let best=null;
  for(let f=0;f<5;f++){const values=rows.map(r=>r.x[f]).sort((a,b)=>a-b);for(const q of [.15,.3,.45,.6,.75,.9]){const t=values[Math.floor(q*(values.length-1))],l=rows.filter(r=>r.x[f]<=t),r=rows.filter(r=>r.x[f]>t);if(l.length<10||r.length<10)continue;const improvement=.5*(gain(l)+gain(r)-gain(rows))-gamma;if(improvement>0&&(!best||improvement>best.improvement))best={f,t,l,r,improvement}}}
  return best?{f:best.f,t:best.t,l:fitRegularized(best.l,depth-1,lambda,gamma),r:fitRegularized(best.r,depth-1,lambda,gamma)}:{v:value};
 }
 function train(){
  const training=dataset(1600,9901),cal=dataset(300,8871),test=dataset(400,7791),r=rng(905);
  const trees=Array.from({length:35},()=>fitTree(Array.from({length:850},()=>training[Math.floor(r()*training.length)]),7,r));
  const forest=x=>trees.reduce((s,t)=>s+infer(t,x),0)/trees.length;
  const base=mean(training),boost=[];let predictions=training.map(()=>base);
  for(let i=0;i<48;i++){const residual=training.map((row,j)=>({x:row.x,y:row.y-predictions[j]}));const t=fitTree(residual,3,r);boost.push(t);predictions=predictions.map((v,j)=>v+.15*infer(t,training[j].x))}
  const boosted=x=>base+boost.reduce((s,t)=>s+.15*infer(t,x),0);
  const regularized=[];let rp=training.map(()=>base);
  for(let i=0;i<42;i++){const t=fitRegularized(training.map((row,j)=>({x:row.x,y:row.y-rp[j]})),3);regularized.push(t);rp=rp.map((v,j)=>v+.16*infer(t,training[j].x))}
  const reg=x=>base+regularized.reduce((s,t)=>s+.16*infer(t,x),0);
  // Weights selected on research design, not fitted on the held-out test.
  const raw=x=>.25*forest(x)+.35*boosted(x)+.4*reg(x);
  const errors=(rows,fn)=>rows.map(row=>Math.abs(fn(row.x)-row.y));
  const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const calibration=errors(cal,raw).sort((a,b)=>a-b),radius=calibration[Math.min(cal.length-1,Math.ceil(.9*(cal.length+1))-1)];
  const importance=FEATURES.map((name,j)=>({name,delta:Math.max(0,avg(test.map((row,i)=>{const x=[...row.x];x[j]=test[(i+137)%test.length].x[j];return Math.abs(raw(x)-row.y)}))-avg(errors(test,raw)))})).sort((a,b)=>b.delta-a.delta);
  const errs=errors(test,raw).sort((a,b)=>a-b),predict=(d,c,p,rain,j=.5)=>Math.max(2,raw([Math.min(18,Math.max(.15,d)),c,p,rain,j]));
  return {count:training.length,calCount:cal.length,testCount:test.length,treeCount:trees.length,boostCount:boost.length,baselineMae:avg(errors(test,x=>2+3*x[0])),regularizedCount:regularized.length,regularizedMae:avg(errors(test,reg)),forestMae:avg(errors(test,forest)),boostMae:avg(errors(test,boosted)),mae:avg(errs),p90:errs[Math.floor(.9*errs.length)],coverage:errs.filter(e=>e<=radius).length/test.length,rmse:Math.sqrt(avg(errs.map(e=>e*e))),radius,predict,importance,features:FEATURES};
 }
 function eligible(v,p){return v.available&&!p.excluded.includes(v.id)&&v.seats>=p.seats&&v.hygiene>=80&&v.water>=65&&(!p.accessible||v.accessible)}
 function dispatch({fleet,origin,prefs,model,distance,traffic}){
  const constraints={...prefs,excluded:prefs.excluded||[]},trace=[];
  trace.push({name:"Planner",message:"Read pickup, ride mode, passenger count and accessibility preferences.",state:"complete"});
  trace.push({name:"Scheduling & accessibility",message:"Prioritize rider requirements; capacity and accessible cabin are hard constraints, not negotiable.",state:"complete"});
  const filtered=fleet.filter(v=>eligible(v,constraints)&&distance(origin,v)*1.3<=18);
  trace.push({name:"Fleet & hygiene",message:filtered.length+" of "+fleet.length+" vehicles meet availability, capacity, readiness and model-distance constraints.",state:filtered.length?"complete":"blocked"});
  if(!filtered.length){trace.push({name:"Verifier",message:"No safe eligible match. Change preferences or retry later; no constraints relaxed.",state:"blocked"});return {selected:null,ranked:[],trace}}
  const ranked=filtered.map(v=>{const d=distance(origin,v)*1.3;const junction=Math.min(.85,.35+d*.035);const eta=Math.ceil(model.predict(d,traffic.congestion,traffic.peak,traffic.rain,junction));return {...v,distance:d,eta,low:Math.max(1,Math.floor(eta-model.radius)),high:Math.ceil(eta+model.radius),score:(eta+model.radius)*(prefs.priority?1.55:1)+(100-v.hygiene)*.12+(100-v.water)*.075}}).sort((a,b)=>a.score-b.score||a.id.localeCompare(b.id));
  trace.push({name:"ETA model",message:"Three-model ETA ensemble scored "+ranked.length+" eligible candidate"+(ranked.length===1?"":"s")+" using synthetic traffic and distance features.",state:"complete"});
  trace.push({name:"Risk-aware ranking",message:"Ranked by pickup estimate, calibrated error band and cabin readiness.",state:"complete"});
  const selected=ranked.find(v=>eligible(v,constraints))||null;
  trace.push({name:"Verifier",message:selected?"Rechecked constraints for "+selected.id+". Recommendation prepared; confirmation is required.":"No valid alternative remains.",state:selected?"complete":"blocked"});
  return {selected,ranked,trace};
 }
 function interpret(text){const s=text.toLowerCase(),p={};if(/priority|urgent|restroom soon|toilet soon/.test(s))p.type="priority";else if(/family|xl|five|5 passengers/.test(s))p.type="family";else if(/comfort|standard/.test(s))p.type="standard";if(/wheelchair|accessible|accessibility/.test(s))p.accessible=true;const n=s.match(/\b([1-5])\s*(?:passengers?|people|persons?|seats?|members?)/);if(n)p.seats=+n[1];return p}
 root.ResrideAI={train,dispatch,eligible,interpret,FEATURES};
})(globalThis);
