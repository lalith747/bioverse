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
  for(const [term,id] of [["INSR","insr"],["INS","ins"],["Tyr1189","1irk"],["P01308","insulin"],["3630","ins"],["1MSO","1mso"],["SLC2A4","glut4"],["beta cell","beta"]]){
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

import {proteins} from "../data/proteins";
import {pathway} from "../data/atlas";

test("each reviewed product has a distinct gene, accession and complete sequence",()=>{
  assert.equal(proteins.length,10);
  assert.equal(new Set(proteins.map(p=>p.accession)).size,10);
  assert.equal(new Set(proteins.map(p=>p.gene)).size,10);
  for(const p of proteins){
    assert.equal(search(p.accession)[0].id,p.id);
    assert.ok(search(p.gene).some(r=>r.id==="gene-"+p.id));
    assert.ok(search(p.symbol).some(r=>r.id===p.id));
    assert.ok(edges.some(e=>e.from==="gene-"+p.id && e.kind==="ENCODES" && e.to===p.id));
    assert.match(p.sequence,/^M[ACDEFGHIKLMNPQRSTVWY]+$/);
    assert.ok(p.sequence.length>=480);
  }
});

test("each pathway reaction is reachable from insulin and leads to GLUT4",()=>{
  const forward=new Set(["insulin"]), reverse=new Set(["glut4"]);
  for(const e of pathway){
    assert.ok(forward.has(e.from));
    forward.add(e.to);
  }
  for(const e of [...pathway].reverse()){
    assert.ok(reverse.has(e.to));
    reverse.add(e.from);
  }
  assert.deepEqual(forward,reverse);
  assert.equal(pathway.length,12);
  assert.equal(edges.filter(e=>e.to==="pi3k"&&e.kind==="PART_OF").length,2);
});

test("experimental structures retain protein links and evidence",()=>{
  const structures=records.filter(item=>item.type==="Molecular structure");
  assert.equal(structures.length,3);
  for(const item of structures){
    const link=edges.find(e=>e.to===item.id&&e.kind==="HAS_STRUCTURE");
    assert.equal(link?.from,item.id==="1mso"?"insulin":"insr");
    assert.equal(sources[item.refs[0]][1],"https://www.rcsb.org/structure/"+item.id.toUpperCase());
    assert.match(sources[item.refs[1]][1],/^https:\/\/doi.org\//);
  }
});
