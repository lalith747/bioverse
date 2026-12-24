// Cache the licensed original in the cloud build output, never in Git history.
import {writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
const url="https://upload.wikimedia.org/wikipedia/commons/0/05/Human_pancreatic_islet.jpg";
const response=await fetch(url,{headers:{"User-Agent":"BioVerseAtlas/1.0 (https://bioverse-proteinvz-lk1511.vercel.app)"},signal:AbortSignal.timeout(25000)});
if(!response.ok || !response.headers.get("content-type")?.includes("image/jpeg")) throw Error("Islet image unavailable: "+response.status);
const image=Buffer.from(await response.arrayBuffer());
if(image.length<400000 || image.length>450000 || image.readUInt16BE(0)!==0xffd8) throw Error("Check the original islet photograph");
console.log("Human islet SHA256",createHash("sha256").update(image).digest("hex"));
await writeFile("public/assets/human-islet.jpg",image);
