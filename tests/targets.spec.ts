import {test,expect} from "@playwright/test";
import {targets} from "../data/targets";
test.use({launchOptions:{args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]}});
const base=process.env.ATLAS_URL??"http://127.0.0.1:3000/";
for(const width of [390,1440]){
 test("Target cells and insulin responses at "+width,async({page})=>{
  test.setTimeout(105000);
  await page.setViewportSize({width,height:880});
  await page.emulateMedia({reducedMotion:"reduce"});
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(base+"#fibre");
  for(const [i,t] of targets.entries()){
    if(i)await page.locator('.targets .target-tabs').first().getByText(t.name,{exact:true}).click();
    await expect(page.locator("h1")).toHaveText(t.label);
    const panel=page.locator(".targets"),frame=page.frameLocator(".targets iframe");
    const body=frame.locator("body"),canvas=frame.locator("canvas");
    await expect(body).toHaveAttribute("data-ready","true",{timeout:25000});
    await expect(body).toHaveAttribute("data-surface",t.id==="liver"?"5":"1");
    await expect(panel.locator(".response p")).toHaveText(t.baseline);
    await expect(panel.locator(".target-summary a")).toHaveAttribute("href",/^https:/);
    await expect(canvas).toBeVisible();
    const camera=await canvas.getAttribute("data-camera");
    await canvas.press("ArrowRight");
    await expect.poll(()=>canvas.getAttribute("data-camera")).not.toBe(camera);
    const transporter=t.id==="liver"?"GLUT2":"GLUT4";
    await frame.getByRole("button",{name:transporter,exact:true}).click();
    await expect(frame.locator("#info strong")).toHaveText(transporter);
    const visible=frame.getByLabel("Show "+transporter);
    await visible.uncheck();
    await frame.getByRole("button",{name:"Reset",exact:true}).click();
    await expect(visible).toBeChecked();
    await panel.getByLabel("Response progress").fill("43");
    await expect(panel.locator(".response p")).toHaveText(t.signal);
    await panel.getByRole("button",{name:"Show response"}).click();
    await expect(body).toHaveAttribute("data-progress","100");
    await expect(body).toHaveAttribute("data-surface","5");
    await expect(body).toHaveAttribute("data-flux",i===0?"higher":"lower");
    await expect(panel.locator(".response p")).toHaveText(t.response);
    await panel.getByText("Basal",{exact:true}).click();
    await expect(body).toHaveAttribute("data-progress","0");
    await panel.locator("summary").click();
    await expect(panel.locator("details a")).toHaveCount(3);
    expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.body.scrollWidth<=innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
 });
}
test("Atlas location, tissue drill-down and pausable animation",async({page})=>{
  test.setTimeout(130000);
  await page.goto(base+"#muscle");
  for(const t of targets){
    await page.locator('.targets .target-tabs').first().getByText(t.name,{exact:true}).click();
    const frame=page.frameLocator('.targets iframe');
    await expect(frame.locator("body")).toHaveAttribute("data-ready","true",{timeout:35000});
    await expect(frame.locator('#layers button[aria-pressed=true]')).toContainText(new RegExp(t.name,"i"));
    await frame.getByLabel("Isolate selection").check();
    await expect(frame.getByLabel("Skin opacity")).toBeDisabled();
    await frame.getByLabel("Isolate selection").uncheck();
    await expect(frame.getByLabel("Skin opacity")).toBeEnabled();
  }
  await page.getByText("Explore the insulin response",{exact:false}).click();
  await expect(page.locator("h1")).toHaveText("White adipocyte");
  const body=page.frameLocator(".targets iframe").locator("body");
  await expect(body).toHaveAttribute("data-ready","true",{timeout:20000});
  const input=page.getByLabel("Response progress");
  await page.getByRole("button",{name:"Add insulin"}).click();
  await expect.poll(async()=>Number(await input.inputValue())).toBeGreaterThan(1);
  await page.locator(".response").getByText("Pause").click();
  const value=await input.inputValue();
  await page.waitForTimeout(300);
  expect(await input.inputValue()).toBe(value);
  await page.locator(".response").getByText("Resume").click();
  await expect(body).toHaveAttribute("data-progress","100",{timeout:15000});
  await page.locator(".targets a[href='#hepatocyte']").first().click();
  await expect(page.locator("h1")).toHaveText("Hepatocyte");
});
test("Target descriptions and state controls work without WebGL",async({page})=>{
  await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=(()=>null) as any});
  await page.goto(base+"#hepatocyte");
  await expect(page.frameLocator(".targets iframe").locator("body")).toHaveAttribute("data-ready","failed",{timeout:12000});
  await page.getByRole("button",{name:"With insulin"}).click();
  await expect(page.locator(".response p")).toContainText("GLUT2 stays");
});
