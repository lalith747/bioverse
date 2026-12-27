import {chromium,firefox,webkit} from "@playwright/test";
import assert from "node:assert/strict";
const base="https://bioverse-inky.vercel.app/";
const browser=await chromium.launch({args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
async function audit(page,name){
  await page.addScriptTag({path:"node_modules/axe-core/axe.min.js"});
  const findings=await page.evaluate(async()=>{
    const report=await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
    return report.violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes[0].target]);
  });
  console.log("ACCESS",name,JSON.stringify(findings));
  assert.deepEqual(findings,[],name);
}
for(const width of [390,1440]){
  for(let run=0;run<3;run++){
    const page=await browser.newPage({viewport:{width,height:880}});
    await page.addInitScript(()=>{
      window.lastPaint=0;
      new PerformanceObserver(list=>{
        for(const e of list.getEntries())window.lastPaint=Math.round(e.startTime);
      }).observe({type:"largest-contentful-paint",buffered:true});
    });
    await page.goto(base,{waitUntil:"networkidle"});
    await page.locator("figure img").evaluate(img=>img.decode());
    const metrics=await page.evaluate(()=>{
      const entries=[...performance.getEntriesByType("navigation"),...performance.getEntriesByType("resource")];
      const bytes=entries.reduce((sum,e)=>sum+e.encodedBodySize,0);
      return {bytes,lcp:window.lastPaint,load:Math.round(entries[0].loadEventEnd),overflow:document.documentElement.scrollWidth>innerWidth};
    });
    console.log("BENCH",width,JSON.stringify(metrics));
    if(run===0){
      await audit(page,width+"-home");
      await page.locator(".search").click();
      await page.locator("dialog[open] input").first().fill("INS");
      await audit(page,width+"-search");
      await page.keyboard.press("Escape");
      await page.locator("header").getByText("Collections").click();
      await page.locator(".research[open]").waitFor();
      await audit(page,width+"-library");
    }
    await page.close();
  }
  const page=await browser.newPage({viewport:{width,height:880}});
  const loaded=[];
  page.on("request",req=>{if(req.url().includes("Blausen"))loaded.push(req.url())});
  for(const id of ["signal","1mso"]){
    const start=Date.now();
    await page.goto(base+"#"+id);
    if(id==="signal")await page.locator(".graph canvas").first().waitFor();
    else await page.frameLocator("iframe").locator("body[data-ready=true]").waitFor();
    console.log("READY",width,id,Date.now()-start,"ms");
    if(id==="signal")console.log("SIGNAL_BYTES",width,await page.evaluate(()=>performance.getEntriesByType("resource").reduce((sum,r)=>sum+r.encodedBodySize,0)));
    await audit(page,width+"-"+id);
  }
  console.log("UNRELATED_PLATE",width,loaded.length);
  assert.equal(loaded.length,0);
  for(const route of ["network","network?map=pathway","#diabetes"]){
    await page.goto(base+route);
    await page.locator(route.startsWith("network")?"[data-node]":".cascade").first().waitFor();
    await audit(page,width+"-"+route);
  }
  await page.close();
}
const times={cold:[],warm:[]};
for(let i=0;i<20;i++){
  const p=await browser.newPage({viewport:{width:390,height:844}});
  const cdp=await p.context().newCDPSession(p);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:40,downloadThroughput:1250000,uploadThroughput:500000});
  for(const mode of ["cold","warm"]){
    const t=Date.now();
    if(mode==="warm")await p.goto("about:blank");
    await p.goto(base);
    await p.locator("figure img").evaluate(img=>img.decode());
    const a=Date.now();
    await p.goto(base+"#signal");
    await p.locator(".graph canvas").first().waitFor();
    const b=Date.now();
    await p.goto(base+"#1mso");
    await p.frameLocator("iframe").locator("body[data-ready=true]").waitFor();
    times[mode].push([a-t,b-a,Date.now()-b]);
  }
  await p.close();
}
for(const [mode,runs] of Object.entries(times)){
  console.log("PROFILE",mode,runs.length,"p75",JSON.stringify([0,1,2].map(i=>runs.map(r=>r[i]).sort((a,b)=>a-b)[14])));
}
await browser.close();
const gecko=await firefox.launch();
const page=await gecko.newPage();
await page.goto(base);
await page.locator(".next").click();
await page.locator("h1").filter({hasText:"Pancreatic tissue"}).waitFor();
await page.locator(".search").click();
await page.getByLabel("Search biological records").fill("P01308");
await page.getByLabel("Search biological records").press("Enter");
await page.locator(".mature").first().waitFor();
assert.equal(await page.locator("h1").textContent(),"Insulin");
console.log("FIREFOX navigation passed");
await gecko.close();

const wk=await webkit.launch();
const touch=await wk.newPage({viewport:{width:390,height:844},hasTouch:true});
await touch.goto(base+"#signal");
const picker=touch.getByLabel("Inspect relationship");
await picker.focus();
for(let i=0;i<12;i++){
  if(i)await picker.press("ArrowDown");
  assert.equal(await picker.inputValue(),String(i));
  assert.equal(await touch.locator(".reaction strong a").count(),2);
}
await touch.locator(".reaction strong a").last().tap();
await touch.locator("h1").filter({hasText:"GLUT4"}).waitFor();
await touch.goBack();
assert.equal(await picker.inputValue(),"11");
await touch.goto(base+"#error=access_denied");
await touch.getByText(/This link could not be verified/).waitFor();
assert.equal(touch.url(),base);
console.log("WEBKIT mobile touch, keyboard and callback passed");
await wk.close();
