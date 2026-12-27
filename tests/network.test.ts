import test from "node:test";
import assert from "node:assert/strict";
import {records,edges,byId,pathway} from "../data/atlas";
import {findPath,layout,modelFor,pathwayPositions,portraitPositions,colours} from "../data/network";

test("Biological steps trace INS expression through to GLUT4 without a pathway shortcut",()=>{
  const path=findPath("pancreas","glut4")!;
  assert.deepEqual(path.nodes.slice(0,7),["pancreas","tissue","islet","beta","ins","insulin","insr"]);
  assert.ok(path.nodes.includes("pi3k")&&path.nodes.includes("pip3"));
  assert.equal(path.nodes.at(-1),"glut4");
  assert.ok(!path.nodes.includes("signal")&&!path.nodes.includes("diabetes"));
  assert.ok(findPath("pancreas","glut4","shortest")!.links.length<path.links.length);
  assert.equal(findPath("pancreas","glut4","directed"),null);
  assert.equal(findPath("missing","glut4"),null);
  assert.deepEqual(findPath("beta","beta"),{nodes:["beta"],links:[]});
});
test("All record pairs have valid simple routes with directed evidence",()=>{
  for(const a of records){
    assert.ok(colours[a.type]);
    for(const b of records)for(const mode of ["guided","shortest","directed"] as const){
      const path=findPath(a.id,b.id,mode);
      if(!path){assert.equal(mode,"directed");continue}
      assert.equal(path.nodes[0],a.id);
      assert.equal(path.nodes.at(-1),b.id);
      assert.equal(new Set(path.nodes).size,path.links.length+1);
      path.links.forEach((e,i)=>{
        const u=path.nodes[i],v=path.nodes[i+1];
        assert.ok(edges.includes(e)&&((e.from===u&&e.to===v)||(mode!=="directed"&&e.from===v&&e.to===u)));
      });
    }
  }
});
test("Map layouts cover all records and keep labels separate",()=>{
  const graph=layout();
  assert.deepEqual(graph,layout());
  assert.equal(Object.keys(graph).length,records.length);
  for(const e of pathway)assert.ok(pathwayPositions[e.from]&&pathwayPositions[e.to]);
  for(const positions of [graph,pathwayPositions,portraitPositions])for(const [id,a] of Object.entries(positions)){
    assert.ok(byId.has(id));
    for(const [other,b] of Object.entries(positions)){
      if(id!==other)assert.ok(Math.abs(a.x-b.x)>=144||Math.abs(a.y-b.y)>=52,id+" overlaps "+other);
    }
  }
  assert.equal(modelFor("insulin"),"/#1mso");
  assert.equal(modelFor("gene-glut4"),"/viewer.html?af=P14672");
  assert.equal(modelFor("pip3"),undefined);
});
