import {createHash} from "node:crypto";
import {writeFile} from "node:fs/promises";
const models={
  "P01308": [
    "0d71181346ce6d218d681417e849d3cc6f7b04dfd11fa85702b2984da2b81b14",
    110
  ],
  "P06213": [
    "5e3fb11d7423a09ffebf2ae8943bba371695e591dec2988210caac253e93c178",
    1382
  ],
  "P35568": [
    "83f98fc6f8af6e4c641f02bdb1c283c635ca290781266502181fdd1b8a6a74a2",
    1242
  ],
  "Q9Y4H2": [
    "6de3714223b4a5aa7d3f7c8f4fc7b260d7441110a8652f7b132a97b827259466",
    1338
  ],
  "P27986": [
    "a5c45eaafba2f7271adbbd901b508414a79698ec39a258c8538e1331f84f7b50",
    724
  ],
  "P42336": [
    "920ed3d17b1c83ddc54f0a6115c46ed251d42dc180070a95254f0ff415515f62",
    1068
  ],
  "P31751": [
    "3cabfab3362fb3b4790ffddb4c4e119e06ff772e26fc74801c0824dd40eb429d",
    481
  ],
  "O60343": [
    "4a22dccb41783f10528f83c0acbb5f698a64a941b1d29bb210512c728ddd3002",
    1298
  ],
  "P14672": [
    "0eb448f62d0f14f49360b3a4f950550afd282957b2fe1e551da9999094468c8f",
    509
  ],
  "P31749": [
    "871f70703ab1fe973dab600109d7c4ca42b86d23d4f42c4026126619e6ad5377",
    480
  ],
  "O15530": [
    "b33c7bf04024cee4662ba61b6402a62f6e97c29fa9ec4394c6428ea2e84809ce",
    556
  ]
};
const queue=Object.entries(models);
await Promise.all(Array.from({length:3},async()=>{
  while(queue.length){
    const [id,[digest,count]]=queue.pop();
    const url="https://alphafold.ebi.ac.uk/files/AF-"+id+"-F1-model_v6.cif";
    for(let i=0;i<3;i++){
      try{
        const r=await fetch(url,{signal:AbortSignal.timeout(25000)});
        if(!r.ok)throw Error(id+" "+r.status);
        const bytes=Buffer.from(await r.arrayBuffer());
        if(createHash("sha256").update(bytes).digest("hex")!==digest||bytes.toString().match(/^ATOM .* CA .*$/gm)?.length!==count)throw Error("Check AlphaFold revision "+id);
        await writeFile("public/assets/"+id+".cif",bytes);
        console.log("Verified AFDB",id,count);
        break;
      }catch(e){if(i===2)throw e;await new Promise(done=>setTimeout(done,1200))}
    }
  }
}));
