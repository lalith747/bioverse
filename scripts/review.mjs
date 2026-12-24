import {chromium,firefox} from "@playwright/test";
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
    await audit(page,width+"-"+id);
  }
  console.log("UNRELATED_PLATE",width,loaded.length);
  assert.equal(loaded.length,0);
  await page.close();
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
