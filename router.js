"use strict";
// Explicit routes, not a catch-all: API endpoints and assets are never rewritten.
(function(root){
 const paths=Object.freeze({home:"/",booking:"/ride",preferences:"/ride-options",explore:"/map",match:"/ride-match",history:"/trips",payments:"/payments",research:"/ai-lab",account:"/account",careers:"/careers",contact:"/contact"});
 const names=Object.freeze({home:"Home",booking:"Pickup & destination",preferences:"Ride options",explore:"Map & routes",match:"Your ride",history:"My trips",payments:"Payments",research:"AI lab",account:"Account",careers:"Careers",contact:"Contact"});
 function fromLocation(path="/",hash=""){
   const clean=path.replace(/\/+$/,"")||"/";
   if(clean==="/"&&hash&&Object.hasOwn(paths,hash.slice(1)))return hash.slice(1);
   if(clean==="/index.html")return "home";
   return Object.keys(paths).find(k=>paths[k]===clean)||"home";
 }
 function group(view){return view==="preferences"||view==="match"?"booking":view}
 const api={paths,names,fromLocation,group};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.ResrideRoutes=api;
})(globalThis);
