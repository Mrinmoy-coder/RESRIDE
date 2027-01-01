"use strict";
(function(root){
 function rng(seed){return()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
 // Synthetic hourly demand with calendar effects. Chronological holdout, no future inputs.
 function trainDemand(){const r=rng(714),rows=Array.from({length:24*42},(_,i)=>{const h=i%24,d=Math.floor(i/24)%7;const peak=(h>=8&&h<=11)||(h>=17&&h<=20);return {h,d,y:Math.max(0,Math.round(4+(peak?22:0)+(d>=5?4:0)+(h>=22||h<=5?-3:0)+r()*7))}});const cut=24*35,train=rows.slice(0,cut),test=rows.slice(cut);const overall=train.reduce((s,x)=>s+x.y,0)/train.length;
 const buckets=new Map();for(const x of train){const k=x.h+":"+(x.d>=5);let a=buckets.get(k)||[];a.push(x.y);buckets.set(k,a)}const predict=(h,d)=>{const a=buckets.get(h+":"+(d>=5));return a?Math.round(a.reduce((s,x)=>s+x,0)/a.length):Math.round(overall)};
 const mae=f=>test.reduce((s,x)=>s+Math.abs(x.y-f(x)),0)/test.length;
 return {train:train.length,test:test.length,mae:mae(x=>predict(x.h,x.d)),baseline:mae(()=>overall),predict};}
 root.ResrideResearch={trainDemand};
})(globalThis);
