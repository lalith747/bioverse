import {test,expect} from "@playwright/test";
import {stages} from "../data/cascade";
test.use({launchOptions:{args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]}});
const base=process.env.ATLAS_URL??"http://127.0.0.1:3000/";
for(const width of [390,1440]){
  test("Muscle comparison and all eight stages at "+width,async({page})=>{
    test.setTimeout(60000);
    await page.setViewportSize({width,height:880});
    await page.goto(base+"#signal");
    const player=page.locator(".cascade");
    const run=player.locator(".run");
    await expect(player).toHaveAttribute("data-step","1",{timeout:15000});
    await expect(player.locator("iframe")).toHaveCount(0);
    await player.getByText("Healthy vs Insulin resistant").click();
    await expect(player.locator("svg:not(a svg):visible")).toHaveCount(2);
    await player.getByLabel("Cascade speed").selectOption("2");
    await run.click();
    await expect(player).toHaveAttribute("data-step","2",{timeout:8000});
    await run.click();
    await expect(run).toHaveText("Play");
    const snapshot=await player.locator("svg:not(a svg):visible").first().innerHTML();
    await page.waitForTimeout(350);
    expect(await player.locator("svg:not(a svg):visible").first().innerHTML()).toEqual(snapshot);
    await player.getByLabel("Next step",{exact:true}).click();
    await expect(player).toHaveAttribute("data-step","3");
    await player.getByLabel("Previous step",{exact:true}).click();
    await expect(player).toHaveAttribute("data-step","2");
    for(const [i,s] of stages.entries()){
      await player.locator(".cascade-steps button").nth(i).click();
      await expect(player.locator(".narrative")).toContainText(s.title);
      await expect(player.getByText(/Step evidence/)).toHaveAttribute("href",/^https:/);
      await expect(page.getByLabel("Inspect relationship")).toHaveValue(String(s.edge));
      for(const id of s.actors)await expect(player.locator('a[href="#'+id+'"]')).toHaveCount(1);
      await expect(player.locator('[data-surface="true"]')).toHaveCount(i<6?0:4);
      await expect(player.locator('[data-entered="true"]')).toHaveCount(i<7?0:4);
    }
    const healthy=player.locator('[data-cell="healthy"]'),resistant=player.locator('[data-cell="resistant"]');
    for(const key of ["surface","entered"]){
      await expect(healthy.locator('[data-'+key+'="true"]')).toHaveCount(3);
      await expect(resistant.locator('[data-'+key+'="true"]')).toHaveCount(1);
    }
    expect(await player.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.body.scrollWidth<=innerWidth)).toBe(true);
    await run.click();
    await expect(player).toHaveAttribute("data-step","1");
    await player.getByRole("button",{name:"Reset",exact:true}).click();
    await expect(run).toHaveText("Play");
    await page.goto(base+"#diabetes");
    await expect(player).toHaveAttribute("data-step","8");
    await expect(player).toContainText("Reduced uptake");
    await expect(page.locator(".disease-page")).toContainText("without diabetes");
    await expect(player.locator(".case-note a")).toHaveCount(3);
  });
}
test("Reduced motion, playback completion and step-linked 3D",async({page})=>{
  test.setTimeout(110000);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto(base+"#signal");
  const c=page.locator(".cascade");
  await expect(c).toHaveAttribute("data-motion","steps",{timeout:15000});
  await c.getByLabel("Cascade speed").selectOption("2");
  await c.locator(".run").click();
  await expect(c.locator(".run")).toHaveText("Replay",{timeout:35000});
  await expect(c).toHaveAttribute("data-step","8");
  await c.getByText("Inspect in 3D").click();
  for(const [step,id] of [[8,"P14672"],[2,"1ir3"]] as const){
    await c.locator(".cascade-steps button").nth(step-1).click();
    const viewer=c.frameLocator('iframe[title$="'+id+'"]');
    await expect(viewer.locator("body")).toHaveAttribute("data-ready","true",{timeout:30000});
    await expect(viewer.locator("#colour")).toHaveValue("uniform");
    await expect(viewer.locator("#legend")).toContainText(id.toUpperCase());
  }
  await c.getByText("Hide 3D").click();
  await expect(c.locator("iframe")).toHaveCount(0);
});
