import {test,expect} from "@playwright/test";
import {records} from "../data/atlas";
const base=process.env.ATLAS_URL??"http://127.0.0.1:3000/";
test.use({reducedMotion:"reduce",launchOptions:{args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]}});

test("Record headings, titles and evidence",async({page})=>{
  test.setTimeout(120000);
  for(const item of records){
    await page.goto(base+"#"+item.id);
    await expect(page.locator("main h1")).toHaveText(item.name);
    await expect(page).toHaveTitle(item.name+" · BioVerse");
    await expect(page.locator("aside a.source").first()).toHaveAttribute("href",/^https:/);
  }
});

test("Anatomy plates clear the view controls and footer",async({page})=>{
  test.setTimeout(90000);
  for(const id of ["body","pancreas"]){
    await page.goto(base+"#"+id);
    await expect(page.locator("main figure")).toBeVisible();
    for(const width of [320,390,768,901,1024,1152,1440]){
      await page.setViewportSize({width,height:790});
      await expect.poll(()=>page.evaluate(()=>{
        const box=(s:string)=>document.querySelector("main "+s)!.getBoundingClientRect();
        return box(".modebar").bottom<=box("figure").top+1 &&
          box("figure").bottom<=box("footer").top+1 && document.body.scrollWidth<=innerWidth;
      }),{message:id+" at "+width}).toBe(true);
    }
  }
});

test("Keyboard search and mobile navigation restore focus",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+"#pancreas");
  await expect(page).toHaveTitle(/Pancreas/);
  await expect(page.locator(".atlas-search")).toHaveCount(0);
  const search=page.locator("button.search");
  await search.press("Enter");
  const results=page.locator(".atlas-search .result");
  await page.locator(".atlas-search input").press("ArrowDown");
  await expect(results.first()).toBeFocused();
  await page.keyboard.press("End");
  await expect(results.last()).toBeFocused();
  await page.keyboard.press("Home");
  await expect(results.first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  await page.locator("#show-tree").press("Enter");
  await expect(page.locator(".journey")).toHaveAttribute("inert","");
  await page.keyboard.press("Escape");
  await expect(page.locator("#show-tree")).toBeFocused();
});

test("Keyboard access to signalling nodes",async({page})=>{
  await page.goto(base+"#signal");
  await expect(page.locator(".graph a")).toHaveCount(11);
  await page.getByLabel("Inspect relationship").selectOption("11");
  await expect(page.locator(".graph a[data-lit=true]")).toHaveCount(2);
  await page.locator('.graph a[href="#glut4"]').press("Enter");
  await expect(page.locator("main h1")).toContainText(/GLUT4/i);
});

test("Link arrows stay beside their labels on narrow and wide screens",async({page})=>{
  await page.goto(base+"#signal");
  await expect(page.getByRole("link",{name:"Interactive pathway map",exact:true})).toBeVisible();
  for(const width of [320,390,1024,1440]){
    await page.setViewportSize({width,height:850});
    const arrows=page.locator("a .link-ending svg:visible");
    expect(await arrows.count()).toBeGreaterThanOrEqual(2);
    const detached=await arrows.evaluateAll(nodes=>nodes.filter(svg=>{
      const word=document.createRange();
      word.selectNodeContents(svg.previousSibling!);
      const label=word.getBoundingClientRect();
      const icon=svg.getBoundingClientRect();
      const gap=icon.left-label.right;
      const center=icon.top+icon.height/2;
      return gap<1 || gap>7 || center<label.top || center>label.bottom ||
        svg.getAttribute("aria-hidden")!=="true";
    }).map(svg=>svg.closest("a")?.textContent));
    expect(detached,"Arrow spacing at "+width).toEqual([]);
    expect(await page.evaluate(()=>document.body.scrollWidth<=innerWidth)).toBe(true);
  }
});
