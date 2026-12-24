import {z} from "zod";
const text=z.string().nullish();
const paper=z.object({
  pmid:z.string().regex(/^\d{1,10}$/),title:z.string().min(1),
  authorString:text,firstPublicationDate:text,pubYear:text,doi:text,
  journalInfo:z.object({journal:z.object({title:text}).nullish()}).nullish(),
  abstractText:text,license:text
});
function plain(value:string){
  return value.replace(/<[^>]*>/g,"").replaceAll("&amp;","&").replaceAll("&lt;","<").replaceAll("&gt;",">").trim();
}
export function parsePapers(payload:unknown){
  const data=z.object({resultList:z.object({result:z.array(z.unknown())})}).parse(payload);
  return data.resultList.result.flatMap(row=>{
    const parsed=paper.safeParse(row);
    if(!parsed.success)return [];
    const p=parsed.data;
    const license=p.license?.trim().toLowerCase()??"";
    const reusable=/^cc[- ]?(by|0)( [0-9.]+)?$/.test(license);
    return [{pmid:p.pmid,title:plain(p.title),authors:p.authorString??"Authors unavailable",
      date:p.firstPublicationDate||p.pubYear||"",journal:p.journalInfo?.journal?.title??"",
      doi:p.doi??"",license,abstract:reusable&&p.abstractText?plain(p.abstractText):""}];
  });
}
export type Paper=ReturnType<typeof parsePapers>[number];
export function topic(id:string,name:string){
  const queries:Record<string,string>={
    pancreas:"pancreas insulin",tissue:"pancreatic tissue insulin",islet:"pancreatic islets",
    beta:"pancreatic beta cell",ins:"insulin gene",insulin:"insulin",signal:"insulin signaling",
    diabetes:"type 2 diabetes","1mso":"12595704","1irk":"7997262","1ir3":"9312016"
  };
  return queries[id]??name+" insulin";
}
