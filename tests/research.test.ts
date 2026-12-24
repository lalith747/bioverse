import test from "node:test";
import assert from "node:assert/strict";
import {search} from "../data/atlas";
import {parsePapers} from "../data/papers";
import {library,toCsv} from "../data/library";

test("rank identifier and symbol matches before broad text",()=>{
  assert.equal(search(" P14672 ")[0].id,"glut4");
  assert.equal(search("β cell")[0].id,"beta");
  assert.equal(search("insulin signaling")[0].id,"signal");
  assert.equal(search("pip3")[0].id,"pip3");
  assert.ok(search("glucose muscle").some(x=>x.id==="glut4"));
  assert.deepEqual(search("???"),[]);
});
test("only display licensed abstracts and valid PubMed records",()=>{
  const paper={pmid:"12595704",title:"Human insulin",abstractText:"<p>Test</p>"};
  const results=parsePapers({resultList:{result:[paper,{...paper,license:"cc by"},{title:"Invalid"}]}});
  assert.equal(results.length,2);
  assert.equal(results[0].abstract,"");
  assert.equal(results[1].abstract,"Test");
});
test("reject duplicate items and unsafe navigation, quote CSV formulas",()=>{
  const item={id:"ins",type:"Gene",title:"INS",note:"=1+1"};
  const good={name:"Genes",items:[item]};
  assert.match(toCsv([good]),/'=1\+1/);
  assert.ok(!library.safeParse([good,good]).success);
  assert.ok(!library.safeParse([{...good,items:[item,item]}]).success);
  assert.ok(!library.safeParse([{...good,items:[{...item,id:"javascript:void(0)"}]}]).success);
});
