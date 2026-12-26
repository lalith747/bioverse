import {test,expect} from "@playwright/test";
const base=process.env.ATLAS_URL??"http://127.0.0.1:3000/";
test.use({launchOptions:{args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]}});
for(const width of [390,1440]){
 test("3D reference anatomy and beta cell "+width,async({page})=>{
  test.setTimeout(150000);
  await page.setViewportSize({width,height:880});
  await page.emulateMedia({reducedMotion:"reduce"});
  const errors:string[]=[],resources:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",req=>resources.push(req.url()));
  await page.goto(base+"#body");
  await expect(page.locator("main .frame img")).toBeVisible();
  expect(resources.some(u=>u.includes("/anatomy/"))).toBe(false);
  await page.getByRole("button",{name:/Interactive 3D/}).click();
  const frame=page.frameLocator(".spatial iframe");
  const canvas=frame.locator("canvas");
  for(const [id,names] of [
   ["body",["Pancreas","Liver","Skeletal muscle","Adipose tissue"]],
   ["pancreas",["Head","Body","Tail","Duct tree","Islets"]],
   ["beta",["Nucleus","Rough ER","Golgi","Mitochondria","Insulin granules","Membrane","GLUT1 & GLUT2","GLP-1 receptor"]]
  ] as const){
   if(id!=="body")await page.locator('.trail a[href="#'+id+'"]').click();
   await expect(page.locator(".spatial iframe")).toHaveAttribute("src","/space.html?scene="+id);
   await expect(frame.locator("body")).toHaveAttribute("data-ready","true",{timeout:30000});
   await expect(canvas).toBeVisible();
   await canvas.scrollIntoViewIfNeeded();
   const before=await canvas.getAttribute("data-camera");
   await canvas.press("ArrowRight");
   await expect.poll(()=>canvas.getAttribute("data-camera")).not.toBe(before);
   const size=await frame.locator("body").evaluate(el=>el.scrollWidth-el.clientWidth);
   expect(size).toBeLessThanOrEqual(1);
   for(const name of names){
    await frame.getByRole("button",{name,exact:true}).click();
    await expect(frame.locator("#info strong")).toHaveText(name);
   }
   if(id==="pancreas"){
    const slider=frame.getByRole("slider",{name:"Cutaway"});
    await slider.press("End");await expect(slider).toHaveValue("100");
    await frame.getByRole("checkbox",{name:"Neighbours"}).uncheck();
   }
   if(id==="beta"){
    await frame.getByLabel("Show Rough ER").uncheck();
    await frame.getByRole("button",{name:"Show release"}).click();
    await expect(frame.locator("#info")).toContainText("exocytosis");
   }
   await frame.getByRole("button",{name:"Reset",exact:true}).click();
   await expect(frame.locator("[aria-pressed=true]")).toHaveCount(0);
   if(id==="beta")await expect(frame.getByLabel("Show Rough ER")).toBeChecked();
  }
  await page.getByText("Microscopy & secretion",{exact:true}).click();
  await expect(page.locator(".em-strip")).toBeVisible();
  await expect(page.locator(".spatial")).toHaveCount(0);
  expect(errors).toEqual([]);
 });
}
test("Missing geometry preserves the plate",async({page})=>{
 await page.route("**/anatomy/duct.bin",r=>r.abort());
 await page.goto(base+"?view=3d#pancreas");
 await expect(page.frameLocator(".spatial iframe").locator("#loading")).toContainText("3D unavailable",{timeout:20000});
 await page.getByRole("button",{name:"Anatomical plate",exact:true}).click();
 await expect(page.locator(".frame img")).toBeVisible();
});
