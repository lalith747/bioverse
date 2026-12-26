import test from "node:test";
import assert from "node:assert/strict";
import {byId,pathway,sources} from "../data/atlas";
import {stages,differences} from "../data/cascade";
import {proteins} from "../data/proteins";
test("Eight stages map to evidence, structural records and real reactions",()=>{
  assert.equal(stages.length,8);
  assert.equal(differences.length,8);
  for(const s of stages){
    assert.ok(pathway[s.edge]);
    assert.match(sources[s.ref][1],/^https:\/\//);
    for(const id of s.actors){
      assert.ok(byId.has(id));
      assert.ok(id==="insulin"||proteins.some(p=>p.id===id));
    }
  }
  assert.deepEqual(stages.map(s=>s.actors[0]),["insulin","insr","irs1","pik3r1","akt","tbc1d4","glut4","glut4"]);
  for(const key of ["muscleIRS","muscleGLUT","variableAKT"])assert.ok(byId.get("diabetes")!.refs.includes(key));
});
