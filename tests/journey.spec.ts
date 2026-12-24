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
    await expect(viewer.locator("body[data-ready]")).toBeAttached({timeout:45000});
    expect(await viewer.locator("body").getAttribute("data-ready")).toBe("true");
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
    await page.locator('.record-links a[href="#signal"]').click();
    await expect(picker).toHaveValue("11");
    await page.getByRole("button",{name:"Adipose tissue"}).click();
    await page.locator(".reaction strong a").last().click();
    await page.goBack();
    await expect(page.getByRole("button",{name:"Adipose tissue"})).toHaveAttribute("aria-pressed","true");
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

for(const width of [1440,390]){
  test("Molecular controls at "+width,async({page})=>{
    test.setTimeout(180000);
    await page.setViewportSize({width,height:900});
    page.on("pageerror",e=>console.error(e.message));
    page.on("console",msg=>{if(msg.type()==="error")console.error(msg.text().slice(0,500))});
    await page.route("**/viewer.html*",async route=>{
      const response=await route.fetch();
      const html=await response.text();
      await route.fulfill({response,body:html.replace("document.body.dataset.ready","window.plugin = plugin; document.body.dataset.ready")});
    });
    await page.goto((process.env.ATLAS_URL??"http://127.0.0.1:3000/")+"#1mso");
    for(const [code,count,site,ion] of [["1mso",4,"A:1","ZN"],["1irk",1,"A:1162","EMC"],["1ir3",2,"A:1162","ANP"]] as const){
      await page.locator(".molecule .structures a[href='#"+code+"']").click();
      const frame=page.frameLocator('iframe[title*="'+code.toUpperCase()+'"]');
      const body=frame.locator("body");
      await expect(frame.locator("body[data-ready]")).toBeAttached({timeout:30000});
      expect(await body.getAttribute("data-ready")).toBe("true");
      const chain=frame.locator("#chain");
      const selected=()=>body.evaluate(()=> (window as any).plugin.managers.structure.selection.stats.elementCount);
      await expect(chain.locator("option")).toHaveCount(count+1);
      await chain.selectOption("A");
      await expect.poll(selected).toBeGreaterThan(50);
      const chainAtoms=await selected();
      if(code==="1mso")await frame.locator("#residue").selectOption(site);
      else await frame.locator("#site").click();
      await expect(frame.locator("output")).toContainText(code==="1mso"?"GLY 1":code==="1irk"?"TYR 1162":"PTR 1162");
      if(code!=="1mso")await expect(frame.locator("output")).toContainText("P06213 Tyr1189");
      await expect.poll(selected).toBeLessThan(chainAtoms);
      expect(await selected()).toBeGreaterThan(0);
      const option=frame.locator("#ligand option").filter({hasText:ion}).first();
      await frame.locator("#ligand").selectOption(await option.getAttribute("value")??"");
      await expect(frame.locator("output")).toContainText(ion);
      expect(await selected()).toBeGreaterThan(0);
      await frame.locator("#reset").click();
      await expect.poll(selected).toBe(0);
      for(const style of ["ball-and-stick","molecular-surface","cartoon"]){
        await frame.locator("#mode").selectOption(style);
        await expect(body).toHaveAttribute("data-mode",style,{timeout:30000});
        const actual=await body.evaluate(()=>{
          const components=(window as any).plugin.managers.structure.hierarchy.current.structures[0].components;
          return components[0].representations.map((r:any)=>r.cell.transform.params.type.name);
        });
        expect(actual).toEqual([style]);
      }
    }
    await page.locator(".structure-meta a").first().click();
    await expect(page.locator("h1")).toHaveText("INSR");
    await expect(page.locator('.record .structures a')).toHaveCount(2);
  });
}
test("WebGL fallback retains the experimental source",async({page})=>{
  await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=(()=>null) as any});
  await page.goto((process.env.ATLAS_URL??"http://127.0.0.1:3000/")+"#1irk");
  await expect(page.frameLocator("iframe").locator("#status a")).toHaveAttribute("href","https://www.rcsb.org/3d-view/1IRK");
});
