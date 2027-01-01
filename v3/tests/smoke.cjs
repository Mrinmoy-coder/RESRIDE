const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const html=fs.readFileSync('dist/index.html','utf8'), elements={};
function element(){return {value:'',checked:false,hidden:false,disabled:false,textContent:'',style:{},options:[],dataset:{},handlers:{},classList:{toggle(){},add(){}},addEventListener(n,fn){this.handlers[n]=fn},appendChild(e){this.options.push(e)},append(...e){this.options.push(...e)},replaceChildren(){this.options=[]},setAttribute(){}}}
for(const [,id] of html.matchAll(/id="([^"]+)"/g))elements[id]=element();
elements.passengers.value='1';const rides=['standard','priority','family'].map(type=>Object.assign(element(),{dataset:{type}}));let interval,history={};
const context=vm.createContext({document:{getElementById:id=>elements[id],createElement:()=>element(),querySelectorAll:s=>s==='.ride-option'?rides:[]},window:{scrollTo(){}},navigator:{},localStorage:{getItem:k=>history[k]||null,setItem:(k,v)=>history[k]=v,removeItem:k=>delete history[k]},console,setTimeout:()=>{},setInterval:fn=>{interval=fn;return 1},clearInterval:()=>{interval=null},confirm:()=>true});
vm.runInContext(fs.readFileSync('dist/app.js','utf8'),context);
assert.equal(elements['train-count'].textContent,'800');assert.ok(parseFloat(elements.mae.textContent)<3);assert.match(elements['google-directions'].href,/google.com\/maps\/dir\/\?api=1/);
elements.find.handlers.click();assert.equal(elements['match-details'].hidden,false);assert.match(elements.eta.textContent,/min/);assert.match(elements.explanation.textContent,/synthetic/);
elements.book.handlers.click();assert.equal(elements.find.disabled,true);assert.equal(elements.cancel.hidden,false);for(let i=0;i<25&&interval;i++)interval();
assert.equal(elements.find.disabled,false);assert.match(elements['match-title'].textContent,/complete/);assert.equal(JSON.parse(history['resride-v3-trips'])[0].status,'Completed');
rides[2].handlers.click();assert.equal(elements.passengers.value,'5');elements.accessible.checked=true;elements.find.handlers.click();assert.match(elements['driver-name'].textContent,/Imran/);elements.book.handlers.click();elements.cancel.handlers.click();assert.equal(JSON.parse(history['resride-v3-trips'])[0].status,'Cancelled');
elements.destination.value=elements.pickup.value;elements.find.handlers.click();assert.match(elements.status.textContent,/different drop-off/);assert.equal(elements['match-details'].hidden,true);
console.log('PASS: trained synthetic model, quote, Google directions URL, match, trip simulation, family accessibility, cancellation and duplicate route validation');
