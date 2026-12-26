import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";

test("Matched kinase sites, rigid transform, independently measured core and loop",()=>{
  execFileSync(process.execPath,["scripts/kinase.mjs"]);
  const {points,count,rmsd}=JSON.parse(readFileSync("public/kinase.json","utf8"));
  assert.equal(points.length,303);
  assert.equal(count,280);
  let sum=0;
  for(const [i,[n,x,y,z,a,b,c]] of points.entries()){
    assert.equal(n,981+i);
    const d=Math.hypot(x-a,y-b,z-c);
    if(n<1150||n>1172)sum+=d*d;
    if(n===1162)assert.ok(d>23&&d<24);
    if(i){
      const [,u,v,w,p,q,r]=points[i-1];
      for(const bond of [Math.hypot(x-u,y-v,z-w),Math.hypot(a-p,b-q,c-r)])assert.ok(bond>2.6&&bond<4.3);
    }
  }
  assert.ok(Math.abs(Math.sqrt(sum/count)-rmsd)<.00001);
  assert.ok(Math.abs(rmsd-3.015755)<.00001);
});
