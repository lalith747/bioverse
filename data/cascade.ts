// Each stage groups concurrent reactions. Indices point into the curated pathway.
export const stages=[
  {title:"Insulin binds",actors:["insulin","insr"],edge:0,ref:"receptor",
    caption:"Insulin binds the outside of its receptor. The hormone stays outside the cell."},
  {title:"The receptor switches on",actors:["insr"],edge:0,ref:"receptor",
    caption:"The two kinase domains of INSR add phosphates to each other. This increases their activity."},
  {title:"IRS proteins dock",actors:["irs1","irs2"],edge:1,ref:"irs",
    caption:"The receptor recruits IRS1 and IRS2 and phosphorylates tyrosines. These sites can bind PI3K."},
  {title:"PI3K makes PIP₃",actors:["pik3r1","pik3ca"],edge:3,ref:"P42336",
    caption:"The p85α subunit docks at IRS. The catalytic p110α subunit converts membrane PIP₂ to PIP₃."},
  {title:"AKT2 is activated",actors:["akt","pdpk1"],edge:8,ref:"lipid",
    caption:"PIP₃ brings PDK1 and AKT2 to the membrane. PDK1 phosphorylates AKT2 and mTORC2 helps complete activation."},
  {title:"Vesicle traffic is released",actors:["tbc1d4","akt"],edge:10,ref:"rab",
    caption:"AKT2 phosphorylates TBC1D4. This relieves a brake on Rab proteins that help move GLUT4 vesicles."},
  {title:"GLUT4 reaches the surface",actors:["glut4"],edge:11,ref:"traffic",
    caption:"Vesicles carrying GLUT4 move to the muscle cell surface and fuse with the membrane. GLUT4 is now exposed."},
  {title:"Glucose enters",actors:["glut4"],edge:11,ref:"tissues",
    caption:"Surface GLUT4 lets glucose enter down its concentration gradient. The transporter remains in the membrane."}
];
export const differences=[
  "Both cells receive the same insulin stimulus.",
  "Receptor activation is shown intact in this example.",
  "[1] Less IRS1 phosphorylation can reduce docking sites.",
  "[1] Weaker PI3K activity can limit PIP₃ production.",
  "AKT activation can be preserved even when PI3K activity falls.",
  "Signalling and vesicle traffic can be affected independently.",
  "[2] Less vesicle fusion leaves fewer GLUT4 transporters at the surface.",
  "With fewer surface transporters, less glucose enters in response to insulin."
];
