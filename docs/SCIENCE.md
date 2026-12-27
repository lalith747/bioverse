# Scientific model and asset registry

Curated 23 December 2026. The human atlas connects representations across scales. No single specimen spans the journey.

## Data model

[data/atlas.ts](../data/atlas.ts) holds Zod-validated records with stable internal IDs, types, names, aliases, external identifiers, species, summaries and source keys. Each directed edge has typed endpoints, a controlled relation, context and a reference. The source registry assigns evidence class and URL. Record descriptions are educational summaries. Read the edge direction in the manifest even when navigating in reverse.

The endocrine hierarchy follows the [Human Protein Atlas](https://v23.proteinatlas.org/humanproteome/tissue/pancreas). The secretion diagram follows [Rorsman and Ashcroft](https://pubmed.ncbi.nlm.nih.gov/29212789/), a human and mouse review. [NCBI Gene 3630](https://www.ncbi.nlm.nih.gov/gene/3630) and [UniProt P01308](https://www.uniprot.org/uniprotkb/P01308/entry) connect INS to the precursor. Signal peptide 1–24, B chain 25–54, C-peptide 57–87 and A chain 90–110 refer to precursor numbering. The mature chains have their own numbering in the structure.

[Reactome](https://reactome.org/content/detail/R-HSA-74752) and UniProt support receptor signalling. The class IA PI3K example pairs p85α and p110α. AKT1 and AKT2 are separate proteins. Arrows compress membrane recruitment and Rab-dependent vesicle transport. GLUT4 trafficking applies to muscle and adipose tissue. The [NIDDK overview](https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-2-diabetes) provides disease context. Associations imply no individual diagnosis.

## Distributed assets

- Blausen.com staff (2014), Medical gallery of Blausen Medical 2014, WikiJournal of Medicine 1(2), DOI 10.15347/wjm/2014.010. [Plate 0698](https://commons.wikimedia.org/wiki/File:Blausen_0698_PancreasAnatomy.png), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), unchanged. A labelled illustration supports regional orientation while 3D organ geometry awaits anatomical and licensing review.
- Polarlys, 2006, [Langerhanssche Insel](https://commons.wikimedia.org/wiki/File:Langerhanssche_Insel.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), renamed islet.jpg without pixel changes. Retain attribution and share alike for adaptations. Species and calibration unspecified. The tissue panel uses this image. H&E alone cannot assign hormone identity.
- Paoli and Carrer, [Figure 1](https://doi.org/10.3390/cancers12092606), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), unchanged reference schematic. Excluded from the microscopy view.
- UniProt Consortium, [P01308 FASTA](https://rest.uniprot.org/uniprotkb/P01308.fasta), CC BY 4.0. Original sequence exposed as a download with annotated ranges in the viewer.
- wwPDB [1MSO](https://doi.org/10.2210/pdb1MSO/pdb), PDB archive CC0. Unmodified mmCIF. [Primary report](https://doi.org/10.1107/S0907444902023685), X-ray diffraction, 1.00 Å. The deposited unit includes two A/B pairs and zinc. It omits the precursor extensions. No receptor-bound state is implied.
- Mol* 4.18.0 browser JS and CSS from jsDelivr, [MIT license](../public/molstar-LICENSE.txt). Loaded only on opening the structure. Other databases are linked for reference. Review provider terms again before bulk import or commercial release.

- Afferent, 2013, [Human pancreatic islet](https://commons.wikimedia.org/wiki/File:Human_pancreatic_islet.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Unmodified double immunostain, FSBI Human Morphology SRI RAMS, Moscow. Insulin is blue and glucagon red. Marker controls explain the source colours without segmenting cells. This specimen is independent of the H&E field. No calibration or matching donor data are available. [OpenStax 17.9](https://openstax.org/books/anatomy-and-physiology/pages/17-9-the-endocrine-pancreas) covers glucagon function.

## Signalling records · 24 December 2026

[data/proteins.ts](../data/proteins.ts) includes ten canonical human sequences and GeneID cross-references from reviewed [UniProtKB](https://www.uniprot.org/help/license) entries, CC BY 4.0, reformatted for the atlas. The [read-only retrieval run](https://github.com/lalith747/bioverse/actions/runs/51519735610) checks human taxonomy and review status. Accession and GeneID links resolve from the same manifest. These are full canonical products, including precursor regions where present.

The diagram follows [IRS activation](https://reactome.org/content/detail/R-HSA-74713), [PIP3 and AKT](https://reactome.org/content/detail/R-HSA-1257604), [TBC1D4 phosphorylation](https://reactome.org/content/detail/R-HSA-1445144) and [GLUT4 translocation](https://reactome.org/content/detail/R-HSA-1445148). Parallel IRS and AKT branches are alternatives. Edge order is for browsing. Activation requires additional inputs including mTORC2. TBC1D4 regulates trafficking indirectly via Rab proteins. Muscle and adipose share the displayed branch but differ in other inputs and vesicle regulators. See [PMID 42974304](https://pubmed.ncbi.nlm.nih.gov/42974304/) for model-specific evidence. Liver is outside the GLUT4 map. Source labels describe curated annotations and literature, not measurements on a single donor.

## Molecular workbench · 24 December 2026

The [coordinate audit](https://github.com/lalith747/bioverse/actions/runs/51520690894) checked two unmodified wwPDB mmCIF deposits (CC0). scripts/structures.mjs verifies file hashes before deployment. All three views use deposited coordinates. The chain, residue and ligand menus read atomic records from the Mol* model, omit bulk water and use author numbering. The sequence record uses UniProt numbering. Residues without deposited coordinates cannot be selected.

- [1IRK](https://www.rcsb.org/structure/1IRK), 2.10 Å, X-ray, kinase chain A, no mutations reported. [Hubbard et al., Nature 1994](https://doi.org/10.1038/372746a0) describe Tyr1162 in the active site. Ethyl mercury ions are crystal constituents.
- [1IR3](https://www.rcsb.org/structure/1IR3), 1.90 Å, X-ray, chain A has five mutations reported by RCSB. Chain B is a peptide substrate. ANP is an ATP analogue. Magnesium and phosphotyrosines occur in the deposit. [Hubbard, EMBO Journal 1997](https://doi.org/10.1093/emboj/16.18.5572) describes the activation loop.

Both receptor structures are isolated kinase constructs. The site control focuses author residue 1162 separately in each model. The views have independent camera orientations. Crystal differences cannot be attributed to phosphorylation alone.

## Literature retrieval

The Next.js server queries the [Europe PMC REST service](https://europepmc.org/RestfulWebService) for up to eight relevance-ranked MED records. Keywords match titles and abstracts. A numeric PMID selects one record. The open access filter restricts the result set. Abstracts are displayed only with explicit CC BY or CC0 labels. Links point to PubMed. A paper matching a keyword is a discovery result, independent of the curated evidence graph. Publication saves retain citation metadata and the PMID, excluding abstract text. Responses include retrieval date and may be cached at the edge.

## Multiscale plates · 24 December 2026

- BruceBlaus, [Pancreas Location](https://commons.wikimedia.org/wiki/File:Pancreas_Location.png), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Original labelled medical illustration, unmodified. The adjacent pancreatic organ plate uses the separately credited Blausen 0698 image.
- P. de Boer et al., [Large-scale electron microscopy database for human type 1 diabetes](https://doi.org/10.1038/s41467-020-16287-5), Nature Communications 11, 2475 (2020), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The page displays details of Fig. 1b and the β-cell column of Fig. 1c through a viewport. The complete figure remains available. Distinct samples cannot be registered as one continuous optical zoom.
- [Insulin granule dynamics](https://pubmed.ncbi.nlm.nih.gov/12879249/) supports the approximate 300 nm example. [Human beta cell identity](https://pmc.ncbi.nlm.nih.gov/articles/PMC5440564/) provides cell scale context. These typical values do not measure individual specimens.

## Phase 3

26 December 2026. [1IRK](https://www.rcsb.org/structure/1IRK) and [1IR3](https://www.rcsb.org/structure/1IR3) use deposited author numbering. Chain A 981–1283 aligns at +27 to [P06213](https://www.uniprot.org/uniprotkb/P06213/entry) according to both struct_ref_seq tables. Positions 981 and 984 differ from the canonical sequence. [Activation loop](https://pmc.ncbi.nlm.nih.gov/articles/PMC3578362/) 1150–1172 includes Tyr1158, Tyr1162 and Tyr1163 (UniProt 1185, 1189, 1190). PTR is retained in the active coordinates. The five differences reported for 1IR3 include three modified residues.

scripts/kinase.mjs uses [Horn's method](https://doi.org/10.1364/JOSAA.4.000629), fixed scale, equal weights and a proper rotation of 1IR3 onto 1IRK. All 280 matched Cα atoms outside the loop contribute (3.016 Å RMSD). The tubes are visual splines through all 303 Cα pairs. The six-second linear coordinate blend can distort bonds and has no kinetic or energetic interpretation. Markers indicate corresponding positions only. Use the atomic viewer for ligands and measured distances.

[AlphaFold DB](https://alphafold.ebi.ac.uk/) v6 single-chain predictions by Google DeepMind and EMBL-EBI, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Database paper](https://doi.org/10.1093/nar/gkad1011), [model](https://doi.org/10.1038/s41586-021-03819-2). scripts/predictions.mjs pins the exact files and residue counts. Mol* recolours coordinates. pLDDT describes per-residue confidence. [UniProt](https://www.uniprot.org/help/license), CC BY 4.0, supplies sequence features on demand. Unavailable annotations fall back to the mapped position. The predicted precursor P01308 includes segments removed during processing.

## Phase 4

26 December 2026. The skeletal muscle diagrams are original educational SVGs. Timing, particle counts, spacing and colour are qualitative. The two panels use identical insulin input. The simulated difference in transporter delivery is illustrative and cannot be converted to a percentage of glucose disposal. This does not model insulin secretion, clinical glucose values or diagnosis.

- [Reactome insulin receptor signalling](https://reactome.org/content/detail/R-HSA-74752), [PIP₃ and AKT](https://reactome.org/content/detail/R-HSA-1257604), [TBC1D4 phosphorylation](https://reactome.org/content/detail/R-HSA-1445144) and [GLUT4 trafficking](https://reactome.org/content/detail/R-HSA-1445148). Eight teaching stages group overlapping processes. IRS proteins act as alternative scaffolds. AKT2 is the worked example. PDK1 is recruited and participates in AKT activation with mTORC2.
- [Human muscle study](https://pubmed.ncbi.nlm.nih.gov/10868945/) supports impaired IRS1 phosphorylation and PI3K activity with preserved receptor phosphorylation under the study conditions. [GLUT4 trafficking](https://pmc.ncbi.nlm.nih.gov/articles/PMC508827/) supports impaired insulin-responsive recruitment to the surface. [Preserved AKT activation](https://pmc.ncbi.nlm.nih.gov/articles/PMC408433/) cautions against a universal block at AKT. Orange callouts combine possible defects from different studies. Neither the defect location nor progression to [type 2 diabetes](https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-2-diabetes) is universal.
- 3D highlights identify representative molecules, not measured occupancy, binding geometries or transition states. 1IR3 shows the kinase fragment with peptide substrate. 1MSO shows crystallized mature insulin. PIP₃ and glucose are diagram symbols. For their stages the 3D spotlight shows the responsible protein. The individual predicted proteins are not a reconstructed complex. Phase 3 citations, versions and licences apply.

## Phase 5

27 December 2026. Both diagrams reuse the existing evidence and record types in data/atlas.ts. Neither layout encodes physical distances, reaction rates or cellular position. The graph uses a deterministic spring layout with semantic starting positions, repulsion and collision constraints. The pathway uses fixed positions and directed reaction arrows. IRS1/2 and AKT1/2 are parallel alternatives.

- Biological steps permits traversal in either direction. Dijkstra search assigns one unit per link except ASSOCIATED_WITH and PARTICIPATES_IN, which each cost the record count. This prioritizes a specific connection over a shortcut through shared pathway membership or disease. Weights control the explanation only.
- Fewest links minimizes edge count in either direction. Arrows only uses unit costs in the recorded direction. A disconnected directed pair may still share a biological relationship. Ties follow atlas order.
- Numbers give traversal order. Arrows and evidence retain the stored biological subject and object. Opening a gene's structure link shows its product. PDB and AlphaFold limitations from Phase 3 apply. Graph paths do not establish causation.

## Phase 6

27 December 2026. Spatial context uses the Phase 2 BodyParts3D reference meshes (© The Database Center for Life Science, CC BY 4.0) for the liver and pectoralis major, and the original illustrative abdominal subcutaneous overlay. "Isolate selection" hides neighbouring meshes. Adipose thickness is not measured.

The Three.js cell cutaways are original schematic geometry, separate from the atlas and experimental structures. Colours, sizes, timing, particle counts and placement are illustrative. The sequence shows selected processes together for teaching. No individual or dose response is predicted. The three cells represent different scales.
- [Skeletal muscle](https://www.ncbi.nlm.nih.gov/books/NBK537139/) shows a fibre segment with parallel striated myofibrils and peripheral nuclei. A surface subset illustrates GLUT4 insertion. Transverse tubules and contraction signalling are omitted.
- [Hepatocyte morphology](https://pmc.ncbi.nlm.nih.gov/articles/PMC6448667/) informs the polygonal outline. [Human liver glucose metabolism](https://pmc.ncbi.nlm.nih.gov/articles/PMC5293555/) describes GLUT2 transport. [Hepatic glucose regulation](https://pmc.ncbi.nlm.nih.gov/articles/PMC5777172/) distinguishes direct glycogen regulation and indirect effects on glucose production. The fed example assumes available glucose. GLUT2 remains in place. Fewer outgoing markers represent lower output, not closure of GLUT2.
- [White adipocyte imaging](https://pmc.ncbi.nlm.nih.gov/articles/pmid/24480339/) provides morphological context, including model systems. A single large lipid droplet displaces the nucleus. Coral markers represent released products of lipolysis. Droplet size is fixed.
- [Petersen and Shulman](https://pmc.ncbi.nlm.nih.gov/articles/PMC6170977/) review insulin action in all three tissues. GLUT4 is linked to muscle and adipose cells. Reduced lipolysis decreases delivery of glycerol and fatty acids to liver.
