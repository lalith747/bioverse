import {test,expect} from "@playwright/test";
const base=process.env.ATLAS_URL??"http://127.0.0.1:3000/";
test("expired callback is scrubbed without echoing provider data",async({page})=>{
  await page.goto(base+"#error=access_denied&error_description=private-detail");
  await expect(page.getByText(/This link could not be verified/)).toBeVisible();
  expect(page.url()).toBe(base);
  await expect(page.locator("body")).not.toContainText("private-detail");
});
test("verified email requires explicit library choice",async({page})=>{
  test.skip(!process.env.ATLAS_URL);
  let reads=0;
  await page.route("https://*.supabase.co/**",r=>{
    if(r.request().url().includes("/auth/v1/user")){
      expect(r.request().headers().authorization).toBe("Bearer fixture");
      return r.fulfill({json:{email:"member@example.invalid",email_confirmed_at:"2026-12-24"}});
    }
    reads++;
    return r.fulfill({json:[{collections:[{name:"Verified",items:[]}],revision:1}]});
  });
  await page.goto(base+"#access_token=fixture&refresh_token=discard&type=magiclink");
  await expect(page.getByText(/Email verified · member/)).toBeVisible();
  expect(page.url()).toBe(base);
  expect(reads).toBe(0);
  await page.getByText("Open my private library").click();
  await expect(page.getByText("Private library loaded.")).toBeVisible();
  expect(reads).toBe(1);
  await expect(page.getByText(/Email verified/)).toHaveCount(0);
});
test("rejected token and passwordless retry",async({page})=>{
  test.skip(!process.env.ATLAS_URL);
  await page.route("https://*.supabase.co/**",r=>{
    const req=r.request(),url=new URL(req.url());
    if(url.pathname==="/auth/v1/user")return r.fulfill({status:401,json:{}});
    expect(url.pathname).toBe("/auth/v1/otp");
    expect(url.searchParams.get("redirect_to")).toBe(base);
    expect(req.postDataJSON()).toEqual({email:"user@example.invalid",create_user:true});
    return r.fulfill({json:{}});
  });
  await page.goto(base+"#access_token=invalid");
  await expect(page.getByText(/This link could not be verified/)).toBeVisible();
  await page.getByLabel("Email",{exact:true}).fill("user@example.invalid");
  await page.getByRole("button",{name:"Email me a link"}).click();
  await expect(page.getByText(/Check your inbox/)).toBeVisible();
});

test("signup uses the production return and waits for confirmation",async({page})=>{
  test.skip(!process.env.ATLAS_URL);
  let mode=0;
  await page.route("https://*.supabase.co/**",r=>{
    const req=r.request(),url=new URL(req.url());
    expect(url.pathname).toBe("/auth/v1/signup");
    expect(url.searchParams.get("redirect_to")).toBe(base);
    expect(req.method()).toBe("POST");
    expect(req.postDataJSON().email).toBe("member@example.invalid");
    return r.fulfill([{status:500,json:{}},{status:429,json:{}},{status:200,json:{}}][mode++]);
  });
  await page.goto(base);
  await page.locator("header").getByText("Collections").click();
  await page.getByText("Sign in or create an account").click();
  await page.getByLabel("Email",{exact:true}).fill("member@example.invalid");
  await page.getByLabel("Password",{exact:true}).fill("fixture-only-12345");
  for(const msg of [/Email delivery is unavailable/,/Too many requests/,/newest confirmation link/]){
    await page.getByRole("button",{name:"Create account",exact:true}).click();
    await expect(page.locator(".notice")).toHaveText(msg);
  }
  await expect(page.getByLabel("Password",{exact:true})).toHaveValue("");
  await expect(page.getByText(/Guest session/)).toBeVisible();
  await expect(page.getByText("Sign out",{exact:true})).toHaveCount(0);
});
