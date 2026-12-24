import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {proteins} from "../data/proteins";

// These three pinned mmCIF files have single-line, whitespace-delimited CA rows.
function residues(id:string,chain:string){
  const cif=readFileSync("public/assets/"+id+".cif","utf8");
  const cols=cif.match(/^_atom_site\.\w+/gm)!;
  const index=(key:string)=>cols.indexOf("_atom_site."+key);
  const result=new Map<number,string>();
  for(const line of cif.split("\n")){
    if(!/^(ATOM|HETATM)\s/.test(line))continue;
    const row=line.trim().split(/\s+/);
    if(row[index("auth_asym_id")]!==chain||row[index("label_atom_id")]!=="CA")continue;
    result.set(Number(row[index("auth_seq_id")]),row[index("auth_comp_id")]);
  }
  return result;
}
const code=new Map("ALA CYS ASP GLU PHE GLY HIS ILE LYS LEU MET ASN PRO GLN ARG SER THR VAL TRP TYR".split(" ").map((name,i)=>[name,"ACDEFGHIKLMNPQRSTVWY"[i]]));
code.set("PTR","Y");
test("1MSO asymmetric unit matches both processed P01308 chain pairs",()=>{
  const seq=readFileSync("public/assets/insulin.fasta","utf8").split("\n").slice(1).join("").trim();
  for(const chain of "ABCD"){
    const rows=residues("1mso",chain);
    const expected="AC".includes(chain)?seq.slice(89):seq.slice(24,54);
    assert.equal(rows.size,expected.length);
    for(const [n,name] of rows)assert.equal(code.get(name),expected[n-1]);
  }
});
test("resolved activation loop around author A:1162 aligns uniquely to canonical Tyr1189",()=>{
  const seq=proteins.find(p=>p.accession==="P06213")!.sequence;
  for(const id of ["1irk","1ir3"]){
    const rows=residues(id,"A");
    assert.equal(rows.get(1162),id==="1irk"?"TYR":"PTR");
    const motif=Array.from({length:7},(_,i)=>code.get(rows.get(1158+i)!)).join("");
    assert.equal(motif.length,7);
    assert.equal(seq.indexOf(motif),1185-1);
    assert.equal(seq.lastIndexOf(motif),1185-1);
  }
});
