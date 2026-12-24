import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";

const fingerprints={
  "1IRK":"343b24b92d9d4c936586d69412ea0120321e2dac9d05eb5e8186ea50726182c9",
  "1IR3":"ba5a5a830e322a285c35c252501843b664fd240ac9f0db52b5cd9bd65afdbd58"
};
for(const [id,digest] of Object.entries(fingerprints)){
  const file="public/assets/"+id.toLowerCase()+".cif";
  const verified=data=>createHash("sha256").update(data).digest("hex")===digest;
  const cached=await readFile(file).catch(()=>null);
  if(cached&&verified(cached)) continue;
  const response=await fetch("https://files.rcsb.org/download/"+id+".cif",{signal:AbortSignal.timeout(30000)});
  if(!response.ok) throw Error(id+" unavailable: "+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());
  if(!verified(bytes)) throw Error("Review new PDB revision of "+id);
  await writeFile(file,bytes);
}
