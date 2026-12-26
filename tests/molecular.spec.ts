import {test,expect} from "@playwright/test";
test.use({launchOptions:{args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]}});
const url=process.env.ATLAS_URL??"http://127.0.0.1:3000/";
for(const width of [1440,390]){
  test("Linked views, superposition and scrub at "+width,async({page})=>{
    test.setTimeout(70000);
    await page.setViewportSize({width,height:880});
    await page.goto(url+"#1irk");
    await page.getByRole("button",{name:/Compare 1IRK/}).click();
    const frame=page.frameLocator('iframe[title="Receptor comparison"]');
    await expect(frame.locator("#info")).toContainText("RMSD 3.02",{timeout:25000});
    await expect(frame.locator("#tags span:visible")).toHaveCount(6);
    expect(await page.locator("main").evaluate(el=>{
      const viewer=el.querySelector("iframe")!,footer=el.querySelector("footer")!;
      el.scrollTop=el.scrollHeight;
      return footer.getBoundingClientRect().top>=viewer.getBoundingClientRect().bottom;
    })).toBe(true);
    const marker=()=>frame.locator("#tags span:visible").first().getAttribute("style");
    const initial=await marker();
    await frame.locator("canvas").press("ArrowRight");
    await expect.poll(marker).not.toBe(initial);
    await frame.locator("#overlay").click();
    await expect(frame.locator("#overlay")).toHaveAttribute("aria-pressed","true");
    await frame.locator("#loop").click();
    await frame.locator("#scrub").fill("50");
    await expect(frame.locator("#percent")).toHaveText("50%");
    await expect(frame.locator("#morph")).toHaveAttribute("aria-pressed","true");
    const half=await marker();
    await frame.locator("#play").click();
    await expect(frame.locator("#percent")).toHaveText("100%",{timeout:15000});
    await expect.poll(marker).not.toBe(half);
    await frame.locator("#play").click();
    await expect(frame.locator("#play")).toHaveText("Pause");
    await frame.locator("#play").click();
    await frame.locator("#reset").click();
    await expect(frame.locator("#percent")).toHaveText("0%");
    expect(await frame.locator("body").evaluate(b=>b.scrollWidth<=innerWidth)).toBe(true);
    await page.getByRole("button",{name:/Atomic view/}).click();
    await expect(page.locator('iframe[src*="viewer.html"]')).toHaveCount(1);
  });
}
test("Mol* themes, site detail, experimental distance and PNG",async({page})=>{
  test.setTimeout(90000);
  await page.goto(url+"viewer.html?id=1ir3");
  const body=page.locator("body");
  await expect(body).toHaveAttribute("data-ready","true",{timeout:30000});
  await expect(page.locator("#chain")).toContainText("Substrate");
  await expect(page.locator("#ligand")).toContainText("ATP analogue");
  for(const theme of ["uncertainty","secondary-structure","hydrophobicity","chain-id"]){
    await page.selectOption("#colour",theme);
    await expect(body).toHaveAttribute("data-colour",theme,{timeout:15000});
    await expect(page.locator("#legend")).not.toBeEmpty();
  }
  await page.selectOption("#mode","spacefill");
  await expect(body).toHaveAttribute("data-mode","spacefill",{timeout:20000});
  await page.click("#measure");
  await page.selectOption("#residue","A:1158");
  await page.selectOption("#residue","A:1162");
  await expect(page.locator("#distance")).toContainText("8.23 Å");
  await expect(page.locator("#feature")).toContainText("Autophosphorylation");
  await expect(page.locator("#entry")).toContainText("1189");
  const download=page.waitForEvent("download");
  await page.click("#png");
  const png=await download;
  expect(png.suggestedFilename()).toBe("1ir3-spacefill.png");
  expect(await png.failure()).toBeNull();
});
test("Insulin prediction uses confidence and precursor numbering",async({page})=>{
  test.setTimeout(60000);
  await page.goto(url+"#insulin");
  await page.getByRole("button",{name:/Explore AlphaFold/}).click();
  const frame=page.frameLocator('iframe[title="Predicted P01308"]');
  await expect(frame.locator("body")).toHaveAttribute("data-ready","true",{timeout:30000});
  await expect(frame.locator("#colour")).toHaveValue("plddt-confidence");
  await expect(frame.locator("#residue option")).toHaveCount(111);
  await frame.locator("#residue").selectOption("A:90");
  await expect(frame.locator("#feature")).toContainText("Insulin A chain · pLDDT");
  await expect(frame.locator("#site")).toBeHidden();
});
