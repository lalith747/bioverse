import {test} from "node:test";
import assert from "node:assert/strict";
import {byId,edges,search,sources} from "../data/atlas";
import {findPath,modelFor} from "../data/network";
import {targets} from "../data/targets";

test("All target tissues link to their cells, evidence and 3D views",()=>{
  for(const t of targets){
    assert.ok(byId.has(t.id));
    assert.equal(byId.get(t.cell)?.type,"Cell type");
    assert.equal(modelFor(t.id),"/#"+t.cell);
    assert.ok(edges.some(e=>e.from===t.cell&&e.kind==="PART_OF"&&e.to===t.id));
    assert.ok(sources[t.ref][1].startsWith("https://"));
    assert.ok(findPath("insulin",t.cell));
  }
  assert.equal(search("muscle fiber")[0].id,"fibre");
  assert.equal(search("GLUT2")[0].id,"hepatocyte");
  assert.equal(search("fat cell")[0].id,"adipocyte");
});
test("Hepatic transport stays distinct from GLUT4 trafficking",()=>{
  assert.deepEqual(edges.filter(e=>e.from==="glut4"&&e.kind==="EXPRESSED_IN").map(e=>e.to).sort(),["adipocyte","fibre"]);
  const liver=targets.find(t=>t.id==="liver")!;
  assert.match(liver.response,/GLUT2 stays/);
  assert.match(liver.response,/gluconeogenesis/);
  assert.ok(edges.some(e=>e.from==="adipose"&&e.to==="liver"));
});
