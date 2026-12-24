# Milestone 6 review · 24 December 2026

**Scope** Source comparison, automated checks and a task walkthrough. Independent scientific sign-off, learner observation and physical-device testing remain open. This educational atlas cannot establish clinical outcomes.

## Scientific checks

- The [human double stain](https://commons.wikimedia.org/wiki/File:Human_pancreatic_islet.jpg) uses blue for insulin and red for glucagon. Text now names what the antibodies detect. The separate H&E specimen has unspecified species and cannot establish hormone identity.
- [Reactome INS(25–110)](https://reactome.org/content/detail/R-HSA-264893) represents proinsulin. [UniProt P01308](https://rest.uniprot.org/uniprotkb/P01308.txt) annotates C-peptide 57–87. The new test matches all four deposited [1MSO](https://www.rcsb.org/structure/1MSO) chains against A 90–110 and B 25–54 in the precursor. Two copies in the asymmetric unit do not describe insulin's circulating assembly.
- [1IRK](https://www.rcsb.org/structure/1IRK) and [1IR3](https://www.rcsb.org/structure/1IR3) use author numbering. The seven resolved residues from A:1158 through A:1164 match exactly one window in [P06213](https://rest.uniprot.org/uniprotkb/P06213.txt) after treating PTR as phosphorylated Tyr. Thus A:1162 maps to Tyr1189. Both labels now appear together. This check covers that site only. The engineered 1IR3 domain differs from 1IRK in more than phosphorylation.
- Cross-checked [IRS activation](https://reactome.org/content/detail/R-HSA-74713), [AKT activation](https://reactome.org/content/detail/R-HSA-1257604), [TBC1D4 phosphorylation](https://reactome.org/content/detail/R-HSA-1445144) and [GLUT4 movement](https://reactome.org/content/detail/R-HSA-1445148). The relationship picker traverses parallel branches. Gene records now attribute pathway activity to their products. The disease diagram presents one possible course consistent with [NIDDK](https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-2-diabetes).

## Usability and performance

[Baseline](https://github.com/lalith747/bioverse/actions/runs/51537294433) and [repeat](https://github.com/lalith747/bioverse/actions/runs/51537847040) used GitHub-hosted Chromium against public Vercel. Each width used three fresh home contexts, unthrottled. LCP and load are medians in milliseconds. Bytes sum encoded response bodies reported by the browser. Readiness is one observation per width, from navigation to graph canvas or viewer ready in the same tab.

| Width | Home bytes | LCP | Load | Graph ms | 1MSO ms |
| --- | --- | --- | --- | --- | --- |
| 390 | 221335 → 220992 | 164 → 168 | 189 → 135 | 1020 → 956 | 1761 → 1293 |
| 1440 | 251129 → 250786 | 204 → 208 | 203 → 159 | 1355 → 959 | 1041 → 828 |

Resolving the opening URL before mounting the visual removed one unnecessary anatomy request per pathway-to-structure run at each width. No home overflow was observed. Home LCP rose 4 ms at each width. Runner variability and cache state limit timing conclusions. Software WebGL results cannot predict phone GPU performance.

Axe 4.10.3 WCAG 2.0/2.1 A and AA rules found one serious prohibited label on the graph at each width. Giving the interactive group a valid role cleared both findings. The repeat reported zero violations on home, search, collections, pathway and 1MSO at both widths. This leaves manual assistive technology and canvas testing open. Firefox passed the navigation and accession lookup smoke test.

The pathway now remembers tissue and reaction while users inspect a linked record. INSR search prioritizes the receptor over structure aliases. [Verification](https://github.com/lalith747/bioverse/actions/runs/51537847003) passed 11 unit checks, type checking, production build and 11 browser tests. Two account UI tests run only against the configured deployment with mocked endpoints. Live confirmation email and actual account synchronization remain unverified. See the [roadmap](ROADMAP.md) for release gates.
