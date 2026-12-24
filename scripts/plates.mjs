import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
const plates=[
  [
    "body-location.png",
    "https://upload.wikimedia.org/wikipedia/commons/1/14/Pancreas_Location.png",
    "fd5e3d232e967f84aaf97c01c5d34e733fd2a516966cfe5a72b22a7075857468"
  ],
  [
    "human-em.png",
    "https://media.springernature.com/full/springer-static/image/art%3A10.1038%2Fs41467-020-16287-5/MediaObjects/41467_2020_16287_Fig1_HTML.png",
    "ef7dc10c406f7cc92df70154d0c13a49f618e0fbd4ac64910ec9d804dd4c9da3"
  ]
];
for(const [name,source,digest] of plates){
  const file="public/assets/"+name;
  const ok=bytes=>bytes&&createHash("sha256").update(bytes).digest("hex")===digest;
  if(ok(await readFile(file).catch(()=>null)))continue;
  let saved=false;
  for(const uri of [source,"https://bioverse-inky.vercel.app/assets/"+name,source]){
    try{
      const response=await fetch(uri,{headers:{"User-Agent":"BioVerse/1.0 (https://bioverse-inky.vercel.app)"},signal:AbortSignal.timeout(16000)});
      if(!response.ok)continue;
      const bytes=Buffer.from(await response.arrayBuffer());
      if(!ok(bytes))continue;
      await writeFile(file,bytes);
      saved=true;
      break;
    }catch{}
  }
  if(!saved)throw Error("Cannot verify "+name);
}
