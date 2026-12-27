import { proteins } from "./proteins";
import { z } from "zod";

const references: Record<string,readonly [string,string,string]> = {};
for(const p of proteins){
  references[p.accession]=["UniProt · "+p.accession,"https://www.uniprot.org/uniprotkb/"+p.accession+"/entry","Reviewed human protein"];
  references[p.gene]=["NCBI Gene · "+p.symbol+" "+p.gene,"https://www.ncbi.nlm.nih.gov/gene/"+p.gene,"Gene record"];
}
export const sources: Record<string,readonly [string,string,string]> = {
  ...references,
  bp:["BodyParts3D · Database Center for Life Science","https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html","Human anatomical reference · CC BY 4.0"],
  biogenesis:["Insulin granule biogenesis, trafficking and exocytosis","https://pmc.ncbi.nlm.nih.gov/articles/PMC4324607/","Review · secretory pathway"],
  glucoseTransport:["Human and rat beta cells · PMID 7593639","https://pubmed.ncbi.nlm.nih.gov/7593639/","Experimental study · species differences"],
  incretin:["GLP-1 receptor expression · PMID 26495786","https://pubmed.ncbi.nlm.nih.gov/26495786/","Human pancreatic tissues"],
  location:["BruceBlaus · Pancreas Location","https://commons.wikimedia.org/wiki/File:Pancreas_Location.png","Medical illustration · CC BY-SA 4.0"],
  nanotomy:["de Boer et al. · Human pancreatic islets · Fig. 1","https://doi.org/10.1038/s41467-020-16287-5","Electron microscopy · CC BY 4.0"],
  granules:["Insulin granule dynamics · PMID 12879249","https://pubmed.ncbi.nlm.nih.gov/12879249/","Review · insulin secretion"],
  identity:["Pancreatic beta cell identity in humans","https://pmc.ncbi.nlm.nih.gov/articles/PMC5440564/","Review · human beta cells"],
  irs:["Reactome · IRS activation","https://reactome.org/content/detail/R-HSA-74713","R-HSA-74713 · Human pathway"],
  lipid:["Reactome · PIP₃ activates AKT","https://reactome.org/content/detail/R-HSA-1257604","R-HSA-1257604 · Human pathway"],
  rab:["Reactome · AKT phosphorylates TBC1D4","https://reactome.org/content/detail/R-HSA-1445144","R-HSA-1445144 · Curated event"],
  traffic:["Reactome · GLUT4 translocation","https://reactome.org/content/detail/R-HSA-1445148","R-HSA-1445148 · Human pathway"],
  tissues:["GLUT4 trafficking in adipocytes and skeletal muscle · PMID 42974304","https://pubmed.ncbi.nlm.nih.gov/42974304/","Systematic review · multiple model systems"],
  atlas: ["Human Protein Atlas · Pancreas", "https://v23.proteinatlas.org/humanproteome/tissue/pancreas", "Database annotation"],
  anatomy: ["Blausen Medical · Pancreas anatomy", "https://commons.wikimedia.org/wiki/File:Blausen_0698_PancreasAnatomy.png", "Illustration"],
  stain: ["Afferent · Human pancreatic islet", "https://commons.wikimedia.org/wiki/File:Human_pancreatic_islet.jpg", "Human tissue · double immunostain · 2013"],
  histology: ["Polarlys · Islet of Langerhans", "https://commons.wikimedia.org/wiki/File:Langerhanssche_Insel.jpg", "H&E micrograph · species unspecified"],
  review: ["Rorsman & Ashcroft · Pancreatic β-Cell Electrical Activity and Insulin Secretion: Of Mice and Men · PMID 29212789", "https://pubmed.ncbi.nlm.nih.gov/29212789/", "Review"],
  gene: ["NCBI Gene · INS 3630", "https://www.ncbi.nlm.nih.gov/gene/3630", "Database annotation"],
  insulin: ["UniProt · P01308", "https://www.uniprot.org/uniprotkb/P01308/entry", "Reviewed protein"],
  processing: ["Reactome · R-HSA-264893", "https://reactome.org/content/detail/R-HSA-264893", "Database annotation"],
  receptor: ["Reactome · R-HSA-74752", "https://reactome.org/content/detail/R-HSA-74752", "Curated pathway"],
  irk:["RCSB PDB · 1IRK","https://www.rcsb.org/structure/1IRK","X-ray diffraction · 2.10 Å"],
  ir3:["RCSB PDB · 1IR3","https://www.rcsb.org/structure/1IR3","X-ray diffraction · 1.90 Å"],
  inactive:["Hubbard et al. · Insulin receptor kinase domain · PMID 7997262","https://doi.org/10.1038/372746a0","Nature · 1994"],
  active:["Hubbard · Activated insulin receptor kinase · PMID 9312016","https://doi.org/10.1093/emboj/16.18.5572","EMBO Journal · 1997"],
  pdb: ["RCSB PDB · 1MSO", "https://www.rcsb.org/structure/1MSO", "Experimental structure"],
  paper: ["The structure of T6 human insulin at 1.0 Å resolution · PMID 12595704", "https://doi.org/10.1107/S0907444902023685", "X-ray crystallography"],
  muscleIRS:["Insulin signalling in human skeletal muscle · PMID 10868945","https://pubmed.ncbi.nlm.nih.gov/10868945/","Human muscle study"],
  muscleGLUT:["GLUT4 trafficking in human insulin resistance","https://pmc.ncbi.nlm.nih.gov/articles/PMC508827/","Human muscle study"],
  variableAKT:["Preserved AKT activation in muscle despite lower PI3K activity","https://pmc.ncbi.nlm.nih.gov/articles/PMC408433/","Human muscle study"],
  action:["Petersen & Shulman · Mechanisms of insulin action","https://pmc.ncbi.nlm.nih.gov/articles/PMC6170977/","Physiological Reviews · 2018"],
  hepatic:["Regulation of hepatic glucose metabolism","https://pmc.ncbi.nlm.nih.gov/articles/PMC5777172/","Review · direct and indirect insulin action"],
  transport:["Liver glucose metabolism in humans","https://pmc.ncbi.nlm.nih.gov/articles/PMC5293555/","Review · GLUT2 and glucose flux"],
  fibreShape:["Physiology of skeletal muscle","https://www.ncbi.nlm.nih.gov/books/NBK537139/","NCBI Bookshelf · muscle fibre organization"],
  liverShape:["Microscopic anatomy of the liver","https://pmc.ncbi.nlm.nih.gov/articles/PMC6448667/","Review · liver histology"],
  fatShape:["Imaging white adipose tissue","https://pmc.ncbi.nlm.nih.gov/articles/pmid/24480339/","Microscopy · model systems"],
  disease: ["NIDDK · Type 2 diabetes", "https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-2-diabetes", "Educational review"]
} as const;
type Source = keyof typeof sources;
const citation = z.custom<Source>(value => typeof value === "string" && Object.hasOwn(sources,value));
const entity = z.object({
  id:z.string().min(1), name:z.string().min(1),
  type:z.enum(["Body","Organelle","Organ","Tissue","Anatomical structure","Cell type","Gene","Protein","Protein complex","Pathway","Molecular structure","Disease","Compound","Publication"]),
  summary:z.string().min(1), detail:z.string().min(1), refs:z.array(citation).nonempty(),
  aliases:z.string().array(), external:z.string().array(), organism:z.literal("Homo sapiens")
});
export type Entity = z.infer<typeof entity>;
function record(id:string,name:string,type:Entity["type"],summary:string,detail:string,refs:Source[],aliases:string[]=[],external:string[]=[]){
  return entity.parse({id,name,type,summary,detail,refs,aliases,external,organism:"Homo sapiens"});
}
export const records = [
  record("body","Human body","Body","The pancreas lies in the upper abdomen, behind the stomach.","Locate the golden pancreas below the stomach in this labelled illustration, then follow it into endocrine tissue.",["location","atlas","anatomy","bp","tissues"],["torso"]),
  record("granule","Insulin granule","Organelle","A membrane-bound compartment stores insulin inside a beta cell.","Granules are roughly 300 nm across. When calcium rises, granules can fuse with the cell membrane and release insulin. The next stop traces the protein back to its gene in the nucleus.",["nanotomy","granules","review"],["secretory vesicle","organelle"]),
  record("pancreas","Pancreas","Organ","A gland behind the stomach that helps digest food and regulate blood glucose.","The head sits in the curve of the duodenum. The body extends toward the spleen and tapers into the tail. A branching duct collects digestive secretions.",["atlas","anatomy","bp"]),
  record("tissue","Pancreatic tissue","Tissue","Clusters of enzyme-producing acinar cells surround scattered endocrine islets.","Acinar cells release digestive enzymes into ducts. Islet cells release hormones into the blood. Look for the paler cluster among the darker acini.",["atlas","histology"],["exocrine","acini","endocrine"]),
  record("islet","Islet of Langerhans","Anatomical structure","An endocrine cluster within pancreatic tissue coordinates signals that regulate blood glucose.","Beta cells secrete insulin, alpha cells secrete glucagon and delta cells secrete somatostatin. The human islet image uses blue for insulin and red for glucagon. H&E staining alone cannot reliably identify each hormone-producing cell type.",["atlas","stain","histology"],["pancreatic islets"]),
  record("beta","Pancreatic β cell","Cell type","A glucose-sensitive endocrine cell that stores insulin in secretory granules.","Glucose metabolism raises the ATP-to-ADP ratio. ATP-sensitive potassium channels close, depolarizing the membrane. Voltage-gated calcium channels open and calcium entry triggers granule fusion.",["review","insulin","stain","identity","nanotomy","biogenesis","glucoseTransport","incretin"],["beta cell","secretion","KATP"]),
  record("ins","INS","Gene","The human insulin gene encodes preproinsulin, the precursor of insulin.","Beta cells translate INS messenger RNA into a 110-residue precursor. Removing its signal peptide produces proinsulin. Further processing releases C-peptide and mature insulin.",["gene","processing","insulin"],["insulin gene"],["3630"]),
  record("insulin","Insulin","Protein","A peptide hormone released by beta cells that activates the insulin receptor.","Mature insulin consists of a 21-residue A chain and a 30-residue B chain linked by disulfide bonds. The precursor also contains a signal peptide and a connecting segment.",["insulin","processing","pdb"],["preproinsulin","INS"],["P01308"]),
  record("1irk","INSR kinase · 1IRK","Molecular structure","Autoinhibited human insulin receptor kinase domain, captured by X-ray diffraction at 2.10 Å.","Chain A covers the intracellular kinase domain only. Author Tyr1162 (UniProt P06213 Tyr1189) occupies the active site. RCSB reports no mutations. EMC is an ethyl mercury ion in the crystal.",["irk","inactive","P06213"],["INSR","Tyr1162","Tyr1189","EMC","autoinhibited"],["1IRK","7997262"]),
  record("1ir3","INSR kinase · 1IR3","Molecular structure","Phosphorylated human receptor kinase domain with a substrate peptide and ATP analogue, resolved at 1.90 Å.","Chain A is an engineered kinase domain with five mutations reported by RCSB. Chain B is a substrate peptide. PTR denotes phosphotyrosine. Chain A PTR1162 corresponds to UniProt P06213 Tyr1189. The crystal includes ANP and magnesium. The extracellular receptor is absent.",["ir3","active","P06213"],["INSR","PTR","PTR1162","Tyr1189","ANP","phosphorylated","ATP analogue"],["1IR3","9312016"]),
  record("1mso","Human insulin · 1MSO","Molecular structure","Experimental T₆ human insulin crystal structure determined by X-ray diffraction at 1.00 Å.","The asymmetric unit contains two mature insulin molecules (A/B and C/D) and zinc ions. The signal peptide and C-peptide are absent. Crystal packing differs from the circulating state.",["pdb","paper"],["zinc","T6"],["1MSO","12595704"]),
  record("signal","Insulin signalling","Pathway","Insulin binding starts a signalling cascade in target cells.","In skeletal muscle and adipose tissue this branch promotes GLUT4 delivery to the cell surface. In liver, insulin regulates glucose production and storage through other mechanisms.",["insulin","receptor","lipid","traffic","tissues","muscleIRS","muscleGLUT","variableAKT"],["signaling","muscle","adipose"],["R-HSA-74752"]),
  ...proteins.flatMap(p=>[
    record(p.id,p.label,"Protein",p.name,p.detail,[p.accession,p.gene],[p.symbol,p.name,...(p.id==="tbc1d4"?["AS160"]:[])],[p.accession]),
    record("gene-"+p.id,p.symbol,"Gene","Human protein-coding gene for "+p.name+".","Encoded protein function: "+p.detail,[p.gene,p.accession],[p.name],[p.gene])
  ]),
  record("pi3k","PI3K","Protein complex","Class IA phosphoinositide 3-kinase.","The example here pairs the regulatory p85α and catalytic p110α subunits. Other pairings exist.",["P27986","P42336","lipid"],["phosphoinositide 3-kinase"]),
  record("pip3","PIP₃","Compound","Phosphatidylinositol 3,4,5-trisphosphate.","This short-lived lipid helps recruit AKT and PDK1 to the inner face of the plasma membrane.",["lipid"],["PIP3","phosphatidylinositol trisphosphate"]),
  record("muscle","Skeletal muscle","Tissue","Insulin promotes glucose uptake and glycogen storage.","The pectoralis major is a visible example. Muscle contraction also stimulates glucose uptake through partly separate signals.",["action","fibreShape","bp"],["striated muscle","pectoralis major"]),
  record("fibre","Muscle fibre","Cell type","A skeletal muscle fibre is a long cell packed with parallel myofibrils.","Insulin promotes delivery of GLUT4 to the surface and transverse tubules. Glucose can fuel contraction or be stored as glycogen.",["action","fibreShape","traffic"],["skeletal myocyte","muscle fiber","sarcolemma","myofiber"]),
  record("liver","Liver","Organ","Insulin helps reduce glucose output and promotes glycogen storage.","Hepatocytes respond to insulin directly. Reduced fatty acid and glycerol delivery from adipose tissue also helps limit gluconeogenesis.",["hepatic","action","bp"],["hepatic glucose output","gluconeogenesis"]),
  record("hepatocyte","Hepatocyte","Cell type","A liver cell that exchanges glucose with blood.","GLUT2 allows glucose movement in either direction. Insulin changes metabolism inside the cell. Glucose availability and other hormones influence net flux.",["transport","hepatic","liverShape"],["liver cell","GLUT2","SLC2A2","glycogenesis"]),
  record("adipose","Adipose tissue","Tissue","Insulin supports fat storage and restrains lipid breakdown.","White adipose tissue stores energy as triglycerides. The abdominal overlay shows one example of subcutaneous fat.",["action","fatShape","bp"],["fat tissue","subcutaneous fat","white fat"]),
  record("adipocyte","White adipocyte","Cell type","A fat cell stores most of its lipid in one large droplet.","Insulin promotes GLUT4 trafficking and suppresses lipolysis, reducing release of fatty acids and glycerol.",["action","fatShape","traffic"],["fat cell","lipolysis","triglycerides"]),
  record("diabetes","Type 2 diabetes","Disease","Blood glucose rises when insulin secretion cannot meet the body’s needs.","Insulin resistance reduces the response of target tissues. Beta-cell dysfunction limits compensatory insulin secretion. Their relative contributions vary between people.",["disease","review","muscleIRS","muscleGLUT","variableAKT"],["T2D","T2DM","insulin resistance"])
];
export const byId = new Map(records.map(item=>[item.id,item]));
const relationship = z.object({
  from:z.string(), to:z.string(), kind:z.enum(["PART_OF","EXPRESSED_IN","ENCODES","HAS_STRUCTURE","PARTICIPATES_IN","ACTIVATES","PHOSPHORYLATES","PRODUCES","RECRUITS","REGULATES","ASSOCIATED_WITH"]),
  context:z.string().min(1), source:citation
}).refine(edge=>byId.has(edge.from)&&byId.has(edge.to)&&edge.from!==edge.to);
function link(from:string,to:string,kind:z.infer<typeof relationship>["kind"],context:string,source:Source){
  return relationship.parse({from,to,kind,context,source});
}
export const pathway = [
  link("insulin","insr","ACTIVATES","Insulin binds the extracellular domain. The receptor phosphorylates its own intracellular kinase domains.","insulin"),
  ...["irs1","irs2"].map(id=>link("insr",id,"PHOSPHORYLATES","The activated receptor phosphorylates "+id.toUpperCase()+" on tyrosines, creating docking sites.","irs")),
  ...["irs1","irs2"].map(id=>link(id,"pi3k","RECRUITS",id.toUpperCase()+" recruits class IA PI3K through its regulatory subunit at the membrane.","P27986")),
  link("pi3k","pip3","PRODUCES","The catalytic subunit adds a phosphate to PI(4,5)P₂, generating the membrane lipid PIP₃.","P42336"),
  link("pip3","pdpk1","RECRUITS","PIP₃ helps concentrate PDK1 and AKT at the membrane so that phosphorylation can occur.","lipid"),
  ...["akt1","akt"].map(id=>link("pdpk1",id,"PHOSPHORYLATES","PDK1 phosphorylates the AKT activation loop. Full activation also requires other inputs including mTORC2.","lipid")),
  ...["akt1","akt"].map(id=>link(id,"tbc1d4","PHOSPHORYLATES","AKT phosphorylation of TBC1D4 helps release a brake on Rab-dependent GLUT4 vesicle traffic.","rab")),
  link("tbc1d4","glut4","REGULATES","Phosphorylation of TBC1D4 favours GLUT4 trafficking through Rab proteins. Vesicle fusion increases surface glucose transporters.","traffic")
];
export const edges = [
  link("pancreas","body","PART_OF","The pancreas is an abdominal organ.","anatomy"),
  link("granule","beta","PART_OF","Beta cells store insulin in secretory granules.","granules"),
  link("granule","insulin","ASSOCIATED_WITH","Insulin is packaged into secretory granules.","granules"),
  ...proteins.map(p=>link("gene-"+p.id,p.id,"ENCODES",p.symbol+" encodes "+p.name+".",p.accession)),
  link("pik3r1","pi3k","PART_OF","Regulatory subunit in the example complex.","P27986"),
  link("pik3ca","pi3k","PART_OF","Catalytic subunit in the example complex.","P42336"),
  link("tissue","pancreas","PART_OF","Endocrine and exocrine tissue form the pancreas.","atlas"),
  link("islet","tissue","PART_OF","Islets are distributed among exocrine acini.","atlas"),
  link("beta","islet","PART_OF","Beta cells are endocrine cells in islets.","atlas"),
  link("ins","beta","EXPRESSED_IN","Beta cells express the insulin gene.","gene"),
  link("ins","insulin","ENCODES","INS encodes the precursor of mature insulin.","insulin"),
  link("insr","1irk","HAS_STRUCTURE","Autoinhibited kinase domain, chain A.","irk"),
  link("insr","1ir3","HAS_STRUCTURE","Engineered phosphorylated kinase domain, chain A.","ir3"),
  link("insulin","1mso","HAS_STRUCTURE","The crystal contains processed human insulin.","pdb"),
  ...Array.from(new Set(pathway.flatMap(edge=>[edge.from,edge.to]))).map(id=>link(id,"signal","PARTICIPATES_IN","Component of the muscle and adipose signalling branch.",byId.get(id)!.refs[0])),
  ...pathway,
  link("fibre","muscle","PART_OF","Skeletal muscle contains bundles of muscle fibres.","fibreShape"),
  link("hepatocyte","liver","PART_OF","Hepatocytes form the main functional tissue of the liver.","liverShape"),
  link("adipocyte","adipose","PART_OF","White adipocytes store triglycerides in adipose tissue.","fatShape"),
  link("glut4","fibre","EXPRESSED_IN","Insulin promotes GLUT4 delivery to muscle fibre membranes.","action"),
  link("glut4","adipocyte","EXPRESSED_IN","Insulin promotes GLUT4 delivery to the fat cell surface.","traffic"),
  link("insr","hepatocyte","EXPRESSED_IN","Hepatic insulin receptors help regulate glycogen metabolism.","hepatic"),
  link("adipose","liver","ASSOCIATED_WITH","Suppressed fat breakdown reduces delivery of fatty acids and glycerol to the liver.","hepatic"),
  link("signal","diabetes","ASSOCIATED_WITH","Insulin resistance reduces target tissue responses.","disease"),
  link("beta","diabetes","ASSOCIATED_WITH","Impaired secretion can limit compensation for insulin resistance.","review")
];
function normalize(value:string){
  return value.toLowerCase().replaceAll("β","beta").replaceAll("α","alpha")
    .replaceAll("₂","2").replaceAll("₃","3").replaceAll("signaling","signalling").replace(/[^a-z0-9]+/g," ").trim();
}
const index=records.map(item=>{
  const terms=[item.name,item.id,...item.aliases,...item.external].map(normalize);
  return {item,terms,description:normalize([...terms,item.type,item.summary,item.detail].join(" "))};
});
export function search(query:string){
  const key=normalize(query);
  if(!key)return query.trim()?[]:records;
  const tokens=key.split(" ");
  return index.flatMap(({item,terms,description})=>{
    if(!tokens.every(word=>description.includes(word)))return [];
    const rank=normalize(item.id)===key||item.external.some(code=>normalize(code)===key)?-1:terms.includes(key)?0:terms.some(t=>t.startsWith(key))?1:terms.some(t=>t.includes(key))?2:3;
    return [{item,rank}];
  }).sort((a,b)=>a.rank-b.rank).map(hit=>hit.item);
}
