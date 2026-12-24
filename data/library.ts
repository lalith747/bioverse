import {z} from "zod";
import {byId} from "./atlas";

export const entry=z.object({
  id:z.string().refine(id=>byId.has(id)||/^pmid:[0-9]{1,10}$/.test(id)),
  title:z.string().min(1).max(2000),type:z.string().max(60),note:z.string().max(3000),
  citation:z.string().max(4000).optional()
});
export type Entry=z.infer<typeof entry>;
export const library=z.array(z.object({
  name:z.string().trim().min(1).max(70),
  items:z.array(entry).max(500).refine(items=>new Set(items.map(i=>i.id)).size===items.length)
})).min(1).max(50).refine(list=>new Set(list.map(c=>c.name.toLowerCase())).size===list.length);
export type Library=z.infer<typeof library>;
export const initial:Library=[{name:"Reading list",items:[]}];
export function hrefOf(id:string){
  return id.startsWith("pmid:")?"https://pubmed.ncbi.nlm.nih.gov/"+id.slice(5)+"/":"#"+id;
}
export function toCsv(collections:Library){
  function quote(value:string){
    const safe=/^[\s]*[=+@-]/.test(value)?"'"+value:value;
    return '"'+safe.replaceAll('"','""')+'"';
  }
  const rows=collections.flatMap(c=>c.items.map(item=>[c.name,item.id,item.title,item.type,item.citation??"",item.note,hrefOf(item.id)]));
  return [["Collection","ID","Title","Type","Citation","Note","Link"],...rows].map(row=>row.map(quote).join(",")).join("\r\n");
}
