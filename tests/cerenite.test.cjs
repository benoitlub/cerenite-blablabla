const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");

function harness(){
 class El{
  constructor(){this.handlers={};this.textContent="";this.children=[];this.isConnected=true;this.classList={add:()=>{},remove:()=>{}}}
  addEventListener(name,fn){this.handlers[name]=fn}
  click(){return this.handlers.click?.()}
  setAttribute(){}
  replaceChildren(){for(const c of this.children)c.isConnected=false;this.children=[];this.textContent=""}
  appendChild(c){this.children.push(c);c.isConnected=true}
  get visible(){return this.children.length?this.children.map(c=>c.textContent).join(""):this.textContent}
 }
 const elements=new Map,el=s=>{if(!elements.has(s))elements.set(s,new El);return elements.get(s)};
 const requests=[];let playback=0,revoked=0;
 class MockAudio{constructor(){this.dataset={}}async play(){playback++;this.onplay?.()}pause(){}}
 const ctx={window:{},document:{querySelector:el,createElement:()=>new El},prompt:()=>"dummy-test-code",
 fetch:(url,opts)=>new Promise(resolve=>requests.push({url,opts,resolve:(data)=>resolve({ok:true,json:async()=>data})})),
 AbortController,URL:{createObjectURL:()=>"blob:fixture",revokeObjectURL:()=>revoked++},Blob,atob,Uint8Array,Audio:MockAudio,setTimeout,clearTimeout,setInterval,clearInterval,performance,console};
 vm.createContext(ctx);vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
 return {el,requests,playback:()=>playback,revoked:()=>revoked,run:code=>vm.runInContext(code,ctx)};
}

test("all words are visible without native speech",async()=>{
 const h=harness();await h.run("respond('quelque chose')");
 assert.equal(h.el("#reply").visible,h.run("other[0]"));
 assert.equal(h.requests.length,0);
});
test("stop cancels delayed sample, including an API that resolves after abort",async()=>{
 const h=harness();await h.el("#config").click();
 const click=h.el("#voxtralTest").click();assert.equal(h.requests.length,1);
 await h.el("#stop").click();
 assert.equal(h.requests[0].opts.signal.aborted,true);
 h.requests[0].resolve({audio_data:"AAAA"});await click;
 assert.equal(h.playback(),0);assert.match(h.el("#status").textContent,/À bientôt/);
});
test("mute cancels sample and prevents starting another sample while muted",async()=>{
 const h=harness();await h.el("#config").click();
 const click=h.el("#voxtralTest").click();await h.el("#mute").click();
 assert.equal(h.requests[0].opts.signal.aborted,true);
 h.requests[0].resolve({audio_data:"AAAA"});await click;
 await h.el("#voxtralTest").click();
 assert.equal(h.requests.length,1);assert.equal(h.playback(),0);
});
test("stop also cancels a late chat reply",async()=>{
 const h=harness();await h.el("#config").click();
 const pending=h.run("respond('un nouveau message')");
 assert.equal(h.requests.length,1);await h.el("#stop").click();
 h.requests[0].resolve({reply:"Cette ancienne réponse ne doit pas revenir."});await pending;
 assert.equal(h.requests[0].opts.signal.aborted,true);
 assert.match(h.el("#status").textContent,/À bientôt/);
 assert.equal(h.run("history.length"),0);
});
test("sample can be stopped after starting and its object URL is released",async()=>{
 const h=harness();await h.el("#config").click();
 const click=h.el("#voxtralTest").click();h.requests[0].resolve({audio_data:"AAAA"});await click;
 assert.equal(h.playback(),1);
 await h.el("#stop").click();assert.equal(h.revoked(),1);
});