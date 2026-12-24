import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {records,byId,edges,search,sources} from "../data/atlas";

test("unique records and evidence-backed links",()=>{
  assert.equal(records.length,byId.size);
  for(const item of records){
    assert.ok(edges.some(edge=>[edge.from,edge.to].includes(item.id)));
    for(const ref of item.refs) assert.equal(new URL(sources[ref][1]).protocol,"https:");
  }
  for(const edge of edges) assert.ok(sources[edge.source] && edge.context);
});

test("accessions and synonyms resolve to the correct records",()=>{
  for(const [term,id] of [["P01308","insulin"],["3630","ins"],["1MSO","1mso"],["SLC2A4","glut4"],["beta cell","beta"]]){
    assert.equal(search(term)[0].id,id);
  }
  assert.deepEqual(search("no-such-record"),[]);
});

test("deposited insulin coordinates and precursor sequence",()=>{
  const cif=readFileSync("public/assets/1mso.cif","utf8");
  assert.match(cif,/data_1MSO/i);
  assert.match(cif,/X-RAY DIFFRACTION/);
  assert.match(cif,/HETATM.*ZN/);
  const seq=readFileSync("public/assets/insulin.fasta","utf8").split("\n").slice(1).join("");
  assert.equal(seq.length,110);
  assert.equal(seq.slice(89),"GIVEQCCTSICSLYQLENYCN");
  assert.equal(seq.slice(24,54),"FVNQHLCGSHLVEALYLVCGERGFFYTPKT");
});
