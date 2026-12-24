import {parsePapers} from "../../../data/papers";
export async function GET(request:Request){
  const params=new URL(request.url).searchParams;
  const term=params.get("q")?.trim()??"";
  if(term.length<2 || term.length>100 || !/^[\p{L}\p{N} .,'()\/+–-]+$/u.test(term)){
    return Response.json({error:"Enter 2–100 letters, numbers or common punctuation."},{status:400});
  }
  const pmid=term.match(/^(?:PMID\s*)?(\d{1,10})$/i);
  const filter=pmid?"EXT_ID:"+pmid[1]:term.split(/\s+/).map(word=>'TITLE_ABS:"'+word+'"').join(" AND ");
  const query="SRC:MED AND "+filter+(params.get("open")==="1"?" AND OPEN_ACCESS:Y":"");
  const url=new URL("https://www.ebi.ac.uk/europepmc/webservices/rest/search");
  url.search=new URLSearchParams({query,resultType:"core",pageSize:"8",format:"json"}).toString();
  try{
    const response=await fetch(url,{signal:AbortSignal.timeout(12000),cache:"no-store"});
    if(!response.ok)throw Error("Provider unavailable");
    const papers=parsePapers(await response.json());
    return Response.json({papers,retrieved:new Date().toISOString()},{
      headers:{"Cache-Control":"public, max-age=120, s-maxage=3600, stale-while-revalidate=86400"}
    });
  }catch{
    return Response.json({error:"Europe PMC is unavailable. Retry or search PubMed directly."},{status:502});
  }
}
