"use strict";
(()=>{
 const button=document.getElementById("install-app"),dialog=document.getElementById("install-dialog");let promptEvent=null;
 const standalone=()=>window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 const installed=()=>{button.textContent="✓ RESRIDE installed";button.disabled=true;promptEvent=null};
 if(standalone())installed();
 window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;button.textContent="↧ Install RESRIDE"});
 window.addEventListener("appinstalled",installed);
 button.addEventListener("click",async()=>{if(standalone())return installed();if(promptEvent){const event=promptEvent;promptEvent=null;try{await event.prompt();const result=await event.userChoice;if(result.outcome==="accepted")installed();else button.textContent="↧ Install RESRIDE";return}catch{}}dialog.showModal()});
 document.getElementById("install-close").addEventListener("click",()=>dialog.close());
 if("serviceWorker" in navigator&&window.isSecureContext)navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>{});
})();
