import { test, expect } from "@playwright/test";
test.use({launchOptions:{args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]}});
for(const width of [1440,390]){
  test("Pancreas to experimental insulin at "+width,async({page})=>{
    test.setTimeout(100000);
    await page.setViewportSize({width,height:880});
    // Expose the live Mol* camera only to the test page.
    await page.route("**/viewer.html",async route=>{
      const response=await route.fetch();
      const html=await response.text();
      await route.fulfill({response,body:html.replace("document.body.dataset.ready", "window.camera = viewer.plugin.canvas3d.camera; document.body.dataset.ready")});
    });
    page.on("pageerror",e=>console.log(e.message));
    page.on("console",msg=>{if(msg.type()==="error") console.log(msg.text().slice(0,400))});
    await page.goto(process.env.ATLAS_URL ?? "http://127.0.0.1:3000/");
    const title=page.locator("h1");
    await expect(title).toHaveText("Pancreas");
    await page.getByLabel("Zoom in").click();
    await expect(page.getByLabel("Reset zoom")).toHaveText("125%");
    for(const name of ["Pancreatic tissue","Islet of Langerhans","Pancreatic β cell","INS","Insulin","Human insulin · 1MSO"]){
      await page.locator(".next").click();
      await expect(title).toHaveText(name);
      if(await page.locator("figure").count()){
        await expect.poll(()=>page.locator("figure img").evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
      }
      if(name==="Islet of Langerhans"){
        await expect(page.locator("figure img")).toHaveJSProperty("naturalWidth",1600);
        await page.getByText("Red · Glucagon").click();
        await expect(page.locator(".plate-note")).toContainText("alpha cells");
        await page.getByText("Blue · Insulin").click();
        await expect(page.locator(".plate-note")).toContainText("beta cells");
      }
      if(name==="Pancreatic β cell"){
        await page.getByRole("button",{name:/Granule fusion/}).click();
        await expect(page.locator(".phase p")).toContainText("release insulin");
      }
      if(name==="Insulin") await expect(page.locator(".mature code")).toHaveCount(2);
    }
    const viewer=page.frameLocator("iframe");
    await expect(viewer.locator('body[data-ready="true"]')).toBeAttached({timeout:45000});
    const canvas=viewer.locator("canvas").first();
    await expect(canvas).toBeVisible();
    await canvas.scrollIntoViewIfNeeded();
    const camera=()=>viewer.locator("body").evaluate(()=>Array.from((window as any).camera.state.position) as number[]);
    const bounds=(await canvas.boundingBox())!;
    const x=bounds.x+bounds.width/2, y=bounds.y+bounds.height/2;
    await page.mouse.move(x,y);
    const original=await camera();
    await page.mouse.down();
    await page.mouse.move(x+60,y+35,{steps:16});
    await page.mouse.up();
    await expect.poll(async()=>Math.hypot(...(await camera()).map((v,i)=>v-original[i]))).toBeGreaterThan(1);
    await page.screenshot({path:"insulin-"+width+".png"});
    if(width===390){
      await page.getByText("Evidence & details").click();
      await expect(page.locator("aside")).toContainText("1.00 Å");
      await page.locator("aside button").click();
    }
    await page.locator(".next").click();
    await expect(page.locator(".graph canvas").first()).toBeVisible();
    await page.getByRole("button",{name:"Adipose tissue"}).click();
    await expect(page.locator(".pathway")).toContainText("Rab10");
    await page.getByRole("button",{name:"Skeletal muscle"}).click();
    await expect(page.locator(".pathway")).toContainText("Contraction");
    const picker=page.getByLabel("Inspect relationship");
    await expect(picker.locator("option")).toHaveCount(12);
    for(let i=0;i<12;i++){
      await picker.selectOption(String(i));
      await expect(page.locator(".reaction a").last()).toHaveAttribute("href",/^https:/);
      await expect(page.locator(".reaction strong a")).toHaveCount(2);
    }
    await expect(page.locator(".pathway")).toContainText("GLUT4 trafficking");
    await page.locator(".reaction strong a").last().click();
    await expect(title).toHaveText("GLUT4");
    await page.locator(".record-links a").last().click();
    await expect(title).toHaveText("SLC2A4");
    await expect(page.locator(".identifiers")).toContainText("6517");
    await page.locator(".record-links a").last().click();
    await page.locator(".sequence summary").click();
    await expect(page.locator(".sequence code")).toContainText("M");
    const fasta=await page.locator(".sequence a").getAttribute("href");
    const lines=decodeURIComponent(fasta!.split(",")[1]).trim().split("\n");
    expect(lines[0]).toContain("P14672");
    expect(lines.slice(1).join("")).toHaveLength(509);
    await page.locator(".search").click();
    await page.locator("input").fill("P01308");
    await page.locator(".result").first().click();
    await expect(title).toHaveText("Insulin");
  });
}

import {proteins} from "../data/proteins";
test("All signalling products, linked genes and PI3K subunits",async({page})=>{
  await page.goto(process.env.ATLAS_URL ?? "http://127.0.0.1:3000/");
  for(const p of proteins){
    await page.locator(".search").click();
    await page.locator("input").fill(p.accession);
    await page.locator(".result").first().click();
    await expect(page.locator("h1")).toHaveText(p.label);
    await page.locator(".sequence summary").click();
    expect((await page.locator(".sequence code").innerText()).replace(/\s/g,"")).toBe(p.sequence);
    await page.locator(".record-links a").last().click();
    await expect(page.locator("h1")).toHaveText(p.symbol);
    await expect(page.locator(".identifiers a").first()).toHaveAttribute("href","https://www.ncbi.nlm.nih.gov/gene/"+p.gene);
  }
  await page.locator(".search").click();
  await page.locator("input").fill("PI3K");
  await page.locator('.result[href="#pi3k"]').click();
  await expect(page.locator('.connection a[href="#pik3ca"]')).toBeVisible();
  await expect(page.locator('.connection a[href="#pik3r1"]')).toBeVisible();
});
