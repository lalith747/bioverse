# BioVerse | 24 December 2026

## Milestone 1 complete

The original workspace and GitHub repository search yielded no existing BioVerse implementation. The new private repository contains the foundation and a working vertical slice. The product hypothesis is that connected visual navigation reduces the effort of following an insulin mechanism. User research is still needed.

Open the atlas at / and use the bottom action to move through pancreas, tissue, islet, beta cell, INS, insulin and the deposited 1MSO structure. Continue to signalling and type 2 diabetes. Search P01308 or 3630, or link directly to /#1mso. On mobile, use Evidence & details for context.

## Architecture decision

One Next.js application uses strict TypeScript, React, Tailwind and responsive CSS. The explorer uses URL fragments for browser history. app/ reads the small FASTA on the server. components/ contains the atlas and lazy Cytoscape graph. data/atlas.ts validates curated entities and relationships with Zod. public/assets contains pinned scientific inputs. public/viewer.html isolates the Mol* runtime and styles in an iframe loaded on demand. This keeps the initial view independent of molecular code and external APIs. [Scientific sources and rights](SCIENCE.md) document the evidence. Persistent accounts and database infrastructure can wait for cross-device collections.

## Verification

[GitHub Actions run 51517095177](https://github.com/lalith747/bioverse/actions/runs/51517095177) passed on commit 8462ab2. Three Node tests cover identifiers, references, sequence and coordinates. TypeScript and Next production build passed. Both Playwright journeys passed in Chromium with software WebGL at 1440 × 880 and 390 × 880. Tests observe actual camera displacement on drag, inspect the pathway, and return through accession search. The mobile test opens evidence. Screenshots are retained for three days in Actions. Rerun Atlas verification from Actions after changes.

## Deployment and limits

The app ran on the GitHub-hosted runner during tests. No persistent deployment exists. For a noncommercial preview, import this private repository into Vercel with Next.js defaults, Node 24 and the repository root. Verify account eligibility and [Hobby limits](https://vercel.com/docs/plans/hobby) first. The atlas needs no API keys. Check direct links, WebGL, and attribution on the preview before release.

The anatomy is a 2D illustration. Tissue and islet share one uncalibrated micrograph. The beta cell view is a mechanism diagram. Family-level pathway edges omit intermediates. Tests do not cover physical touch hardware, individual ligand selection, the full range of Mol* representations or all browser engines. Literature retrieval and collections remain outside this slice.

## Next milestone

Complete Milestone 2 with an independently reviewed human tissue series, matched specimen metadata, and physical phone testing. Follow with more granular pathway evidence, molecular selection tests and a hosted preview. Assess usability before adding AI.
