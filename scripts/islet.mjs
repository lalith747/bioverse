// Cache the licensed original in the cloud build output, never in Git history.
import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
const url="https://upload.wikimedia.org/wikipedia/commons/0/05/Human_pancreatic_islet.jpg";
const target="public/assets/human-islet.jpg";
const expected="c884d920493b4fffb58361717d1fd85fb3913b34d7f950429147877c9c7e8d51";
function verified(bytes){
  return createHash("sha256").update(bytes).digest("hex")===expected;
}
const cached=await readFile(target).catch(()=>null);
if(cached && verified(cached)) process.exit(0);
const response=await fetch(url,{headers:{"User-Agent":"BioVerseAtlas/1.0 (https://bioverse-proteinvz-lk1511.vercel.app)"},signal:AbortSignal.timeout(25000)});
if(!response.ok || !response.headers.get("content-type")?.includes("image/jpeg")) throw Error("Islet image unavailable: "+response.status);
const image=Buffer.from(await response.arrayBuffer());
if(!verified(image)) throw Error("Review changed human islet source before use");
await writeFile(target,image);
