import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
const stops=JSON.parse(readFileSync("data/journey.json","utf8")) as {id:string;caption:string;unit:string}[];
const base=process.env.ATLAS_URL??"http://127.0.0.1:3000/";
for(const width of [390,1440]){
  test("Scale ruler and captioned tour "+width,async({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto(base);
    const ruler=page.getByRole("navigation",{name:"Scale ruler"});
    await expect(ruler.locator("a")).toHaveCount(8);
    await expect(ruler.locator("[aria-current]")).toHaveAccessibleName("Organ");
    await page.locator(".start-body").click();
    await expect(page.locator("h1")).toHaveText("Human body");
    await expect.poll(()=>page.locator("main .frame img").evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBe(600);
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("h1")).toHaveText("Pancreas");
    await ruler.getByLabel("Organelle",{exact:true}).click();
    await expect(page.locator(".units b")).toHaveText("nm");
    await expect(page.locator("h1")).toHaveText("Insulin granule");
    await expect.poll(()=>page.locator(".micro-detail img").evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBe(1470);
    await page.getByText("Full figure",{exact:true}).click();
    await expect(page.locator(".micro .frame img")).toBeVisible();
    await ruler.hover();
    await page.mouse.wheel(0,140);
    await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await expect(page.locator("h1")).toHaveText("Insulin granule");
    await ruler.getByLabel("Gene",{exact:true}).click();
    await expect(page.locator("h1")).toHaveText("INS");
    await page.getByRole("button",{name:"Guided tour"}).click();
    await expect(page.locator(".caption")).toHaveText(stops[0].caption);
    await page.getByRole("button",{name:"Pause",exact:true}).click();
    for(const stop of stops.slice(1)){
      await page.getByLabel("Next stop").click();
      await expect(page.locator(".caption")).toHaveText(stop.caption);
      await expect(page.locator(".units b")).toHaveText(stop.unit);
      await expect(page).toHaveURL(base+"#"+stop.id);
    }
    await expect(page.frameLocator("iframe").locator("body[data-ready=true]")).toBeAttached({timeout:30000});
    await page.getByLabel("Previous stop").click();
    await expect(page).toHaveURL(base+"#1irk");
    await page.keyboard.press("Escape");
    await expect(page.locator(".caption")).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  });
}
test("Automatic tour, pinch, reduced motion and search isolation",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto(base+"#body");
  await expect(page.getByText("Motion off")).toBeVisible();
  await page.getByLabel("Guided tour").click();
  await expect(page).toHaveURL(base+"#pancreas",{timeout:12000});
  await page.keyboard.press("Space");
  await expect(page.getByRole("button",{name:"Play",exact:true})).toBeVisible();
  await page.keyboard.press("Escape");
  const ruler=page.locator(".ruler");
  await ruler.evaluate(node=>{
    for(const [name,x] of [["touchstart",50],["touchmove",95]] as const){
      const touches=[0,x].map((clientX,identifier)=>new Touch({identifier,target:node,clientX,clientY:20}));
      node.dispatchEvent(new TouchEvent(name,{touches,bubbles:true,cancelable:true}));
    }
  });
  await expect(page).toHaveURL(base+"#tissue");
  await page.keyboard.press("Control+k");
  await page.keyboard.press("ArrowDown");
  await expect(page).toHaveURL(base+"#tissue");
});

for(const width of [390,1104]){
  test("Scroll through the whole body without changing levels "+width,async({page})=>{
    await page.setViewportSize({width,height:530});
    await page.goto(base+"#body");
    const main=page.locator("main");
    await expect(main.locator("h1")).toHaveText("Human body");
    await expect(main.locator("figure")).toBeVisible();
    await main.hover({position:{x:5,y:70}});
    await page.mouse.wheel(0,2200);
    await expect.poll(()=>main.evaluate(m=>m.scrollTop>0 && m.scrollHeight-m.scrollTop-m.clientHeight<2)).toBe(true);
    for(const deltaY of [240,160,80,30]){
      await page.mouse.wheel(0,deltaY);
    }
    await expect(main.locator("footer")).toBeInViewport();
    await expect(page).toHaveURL(base+"#body");
    await page.mouse.wheel(0,-2200);
    await expect.poll(()=>main.evaluate(m=>m.scrollTop)).toBe(0);
    await expect(main.locator("h1")).toBeInViewport();
    await expect(page).toHaveURL(base+"#body");
  });
}
