import { z } from "zod";

export const sources = {
  atlas: ["Human Protein Atlas · Pancreas", "https://v23.proteinatlas.org/humanproteome/tissue/pancreas", "Database annotation"],
  anatomy: ["Blausen Medical · Pancreas anatomy", "https://commons.wikimedia.org/wiki/File:Blausen_0698_PancreasAnatomy.png", "Illustration"],
  stain: ["Afferent · Human pancreatic islet", "https://commons.wikimedia.org/wiki/File:Human_pancreatic_islet.jpg", "Human tissue · double immunostain · 2013"],
  histology: ["Polarlys · Islet of Langerhans", "https://commons.wikimedia.org/wiki/File:Langerhanssche_Insel.jpg", "H&E micrograph · species unspecified"],
  review: ["Rorsman & Ashcroft · Pancreatic β-Cell Electrical Activity and Insulin Secretion: Of Mice and Men · PMID 29212789", "https://pubmed.ncbi.nlm.nih.gov/29212789/", "Review"],
  gene: ["NCBI Gene · INS 3630", "https://www.ncbi.nlm.nih.gov/gene/3630", "Database annotation"],
  insulin: ["UniProt · P01308", "https://www.uniprot.org/uniprotkb/P01308/entry", "Reviewed protein"],
  processing: ["Reactome · R-HSA-264893", "https://reactome.org/content/detail/R-HSA-264893", "Database annotation"],
  receptor: ["Reactome · R-HSA-74752", "https://reactome.org/content/detail/R-HSA-74752", "Curated pathway"],
  pdb: ["RCSB PDB · 1MSO", "https://www.rcsb.org/structure/1MSO", "Experimental structure"],
  paper: ["The structure of T6 human insulin at 1.0 Å resolution · PMID 12595704", "https://doi.org/10.1107/S0907444902023685", "X-ray crystallography"],
  disease: ["NIDDK · Type 2 diabetes", "https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-2-diabetes", "Educational review"]
} as const;
type Source = keyof typeof sources;
const citation = z.custom<Source>(value => typeof value === "string" && Object.hasOwn(sources,value));
const entity = z.object({
  id:z.string().min(1), name:z.string().min(1),
  type:z.enum(["Organ","Tissue","Anatomical structure","Cell type","Gene","Protein","Pathway","Molecular structure","Disease","Compound","Publication"]),
  summary:z.string().min(1), detail:z.string().min(1), refs:z.array(citation).nonempty(),
  aliases:z.string().array(), external:z.string().array(), organism:z.literal("Homo sapiens")
});
export type Entity = z.infer<typeof entity>;
function record(id:string,name:string,type:Entity["type"],summary:string,detail:string,refs:Source[],aliases:string[]=[],external:string[]=[]){
  return entity.parse({id,name,type,summary,detail,refs,aliases,external,organism:"Homo sapiens"});
}
export const records = [
  record("pancreas","Pancreas","Organ","A gland behind the stomach that helps digest food and regulate blood glucose.","The head sits in the curve of the duodenum. The body extends toward the spleen and tapers into the tail. A branching duct collects digestive secretions.",["atlas","anatomy"]),
  record("tissue","Pancreatic tissue","Tissue","Clusters of enzyme-producing acinar cells surround scattered endocrine islets.","Acinar cells release digestive enzymes into ducts. Islet cells release hormones into the blood. Look for the paler cluster among the darker acini.",["atlas","histology"],["exocrine","acini","endocrine"]),
  record("islet","Islet of Langerhans","Anatomical structure","An endocrine cluster within pancreatic tissue coordinates signals that regulate blood glucose.","Beta cells secrete insulin, alpha cells secrete glucagon and delta cells secrete somatostatin. H&E staining alone cannot reliably identify each hormone-producing cell type.",["atlas","stain"],["pancreatic islets"]),
  record("beta","Pancreatic β cell","Cell type","A glucose-sensitive endocrine cell that stores insulin in secretory granules.","Glucose metabolism raises the ATP-to-ADP ratio. ATP-sensitive potassium channels close, depolarizing the membrane. Voltage-gated calcium channels open and calcium entry triggers granule fusion.",["review","insulin","stain"],["beta cell","secretion","KATP"]),
  record("ins","INS","Gene","The human insulin gene encodes preproinsulin, the precursor of insulin.","Beta cells translate INS messenger RNA into a 110-residue precursor. Removing its signal peptide produces proinsulin. Further processing releases C-peptide and mature insulin.",["gene","processing","insulin"],["insulin gene"],["3630"]),
  record("insulin","Insulin","Protein","A peptide hormone released by beta cells that activates the insulin receptor.","Mature insulin consists of a 21-residue A chain and a 30-residue B chain linked by disulfide bonds. The precursor also contains a signal peptide and a connecting segment.",["insulin","processing","pdb"],["preproinsulin","INS"],["P01308"]),
  record("1mso","Human insulin · 1MSO","Molecular structure","Experimental T₆ human insulin crystal structure determined by X-ray diffraction at 1.00 Å.","The asymmetric unit contains two mature insulin molecules (A/B and C/D) and zinc ions. The signal peptide and C-peptide are absent. Crystal packing differs from the circulating state.",["pdb","paper"],["zinc","T6"],["1MSO","12595704"]),
  record("signal","Insulin signalling","Pathway","Insulin binding starts a signalling cascade in target cells.","In skeletal muscle and adipose tissue this branch promotes GLUT4 delivery to the cell surface. In liver, insulin regulates glucose production and storage through other mechanisms.",["insulin","receptor"],["signaling","muscle","adipose"],["R-HSA-74752"]),
  record("insr","Insulin receptor","Protein","INSR is a membrane receptor tyrosine kinase activated by insulin.","Receptor autophosphorylation enables recruitment and phosphorylation of IRS adaptor proteins.",["insulin","receptor"],["INSR"]),
  ...["IRS1","IRS2"].map(name=>record(name.toLowerCase(),name,"Protein","Insulin receptor substrate and intracellular adaptor.","Phosphorylated "+name+" can recruit PI3K. The contribution of each IRS protein depends on the target tissue.",["insulin","receptor"])),
  record("pi3k","PI3K","Protein","A family of lipid kinases recruited downstream of IRS proteins.","Class I PI3K generates PIP₃ at the membrane. This promotes AKT recruitment and activation through intermediate kinases.",["insulin","receptor"],["phosphoinositide 3-kinase"]),
  record("akt","AKT","Protein","A family of protein kinases that relay insulin signals.","AKT signalling promotes movement of GLUT4-containing vesicles to the surface in insulin-responsive muscle and fat cells.",["insulin","receptor"],["protein kinase B"]),
  record("glut4","GLUT4","Protein","An insulin-responsive glucose transporter encoded by SLC2A4.","More transporters at the surface allow more glucose to enter skeletal muscle and adipose cells.",["insulin"],["SLC2A4"]),
  record("diabetes","Type 2 diabetes","Disease","Blood glucose rises when insulin secretion cannot meet the body’s needs.","Insulin resistance reduces the response of target tissues. Beta-cell dysfunction limits compensatory insulin secretion. Their relative contributions vary between people.",["disease","review"],["T2D","T2DM","insulin resistance"])
];
export const byId = new Map(records.map(item=>[item.id,item]));
const relationship = z.object({
  from:z.string(), to:z.string(), kind:z.enum(["PART_OF","EXPRESSED_IN","ENCODES","HAS_STRUCTURE","PARTICIPATES_IN","ACTIVATES","RECRUITS","REGULATES","ASSOCIATED_WITH"]),
  context:z.string().min(1), source:citation
}).refine(edge=>byId.has(edge.from)&&byId.has(edge.to)&&edge.from!==edge.to);
function link(from:string,to:string,kind:z.infer<typeof relationship>["kind"],context:string,source:Source){
  return relationship.parse({from,to,kind,context,source});
}
export const pathway = [
  link("insulin","insr","ACTIVATES","Insulin binds the receptor at the cell surface.","insulin"),
  ...["irs1","irs2"].flatMap(id=>[
    link("insr",id,"ACTIVATES","Activated INSR phosphorylates "+id.toUpperCase()+".","insulin"),
    link(id,"pi3k","RECRUITS","Phosphorylated "+id.toUpperCase()+" recruits PI3K.","insulin")
  ]),
  link("pi3k","akt","ACTIVATES","PI3K promotes AKT activation through lipid signalling and intermediate kinases.","insulin"),
  link("akt","glut4","REGULATES","AKT promotes GLUT4 trafficking in muscle and adipose cells through intermediate effectors.","insulin")
];
export const edges = [
  link("tissue","pancreas","PART_OF","Endocrine and exocrine tissue form the pancreas.","atlas"),
  link("islet","tissue","PART_OF","Islets are distributed among exocrine acini.","atlas"),
  link("beta","islet","PART_OF","Beta cells are endocrine cells in islets.","atlas"),
  link("ins","beta","EXPRESSED_IN","Beta cells express the insulin gene.","gene"),
  link("ins","insulin","ENCODES","INS encodes the precursor of mature insulin.","insulin"),
  link("insulin","1mso","HAS_STRUCTURE","The crystal contains processed human insulin.","pdb"),
  ...Array.from(new Set(pathway.flatMap(edge=>[edge.from,edge.to]))).map(id=>link(id,"signal","PARTICIPATES_IN","Component of the muscle and adipose signalling branch.","insulin")),
  ...pathway,
  link("signal","diabetes","ASSOCIATED_WITH","Insulin resistance reduces target tissue responses.","disease"),
  link("beta","diabetes","ASSOCIATED_WITH","Impaired secretion can limit compensation for insulin resistance.","review")
];
export function search(query:string){
  const key=query.trim().toLowerCase();
  return records.filter(item=>[item.name,item.id,...item.aliases,...item.external].some(term=>term.toLowerCase().includes(key)));
}
