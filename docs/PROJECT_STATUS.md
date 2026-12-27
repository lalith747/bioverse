# BioVerse | 24 December 2026

## Phase 7 · 27 December 2026

[Atlas](https://bioverse-inky.vercel.app/) · [Signalling](https://bioverse-inky.vercel.app/#signal) · [Network](https://bioverse-inky.vercel.app/network)

The signalling overview now draws its small fixed edge set on canvas with native links for keyboard navigation. Search mounts on demand. The viewer releases its WebGL probe and respects reduced motion. Responsive controls, labelled SVG icons, keyboard focus and mobile panels share the atlas styling. No scientific images changed.

Release checks include record headings and sources, seven viewport widths for anatomy, keyboard search and graph navigation, automated WCAG checks, production timing samples and three browser engines. Physical devices, human screen reader testing and independent scientific review remain separate checks.

## Phase 6 · 27 December 2026

[Muscle fibre](https://bioverse-inky.vercel.app/#fibre) · [Hepatocyte](https://bioverse-inky.vercel.app/#hepatocyte) · [White adipocyte](https://bioverse-inky.vercel.app/#adipocyte)

Each target has a body location, a 3D teaching cutaway, basal and stimulated states, a scrubber, a comparison and references. The tissue links maintain the current scale and open the new cell at baseline. The torso selection can be isolated. All six records are in search and the graph. The pre-existing muscle cascade and core pancreas journey remain separate.

Cloud Chromium confirmed all three cellular endpoints, a stable surface transporter count for liver and increased surface GLUT4 for muscle and fat. On a single-vCPU cloud Chromium session, navigating from adipose location to its cell initially exceeded a 12-second interaction timeout. After combining duplicate render requests and jumping directly to the requested tissue on first paint, a repeat trial navigated in 128 ms with the cell ready after 3.18 s. This single preview is not a device benchmark. The release tests cover desktop and phone widths, organ selection, animation, reduced motion and no-WebGL descriptions. See Actions on this revision for outcomes. These are qualitative diagrams, pending independent scientific and physical-device review. Phase 7 awaits approval.

## Phase 5 · 27 December 2026

[Knowledge graph](https://bioverse-inky.vercel.app/network) · [Pathway map](https://bioverse-inky.vercel.app/network?map=pathway) · [Pancreas to GLUT4](https://bioverse-inky.vercel.app/network?path=1&focus=pancreas&to=glut4)

The force-directed graph and reaction map share the atlas records and evidence. The sidebar and Connections panel open a focused graph. The cascade still has its embedded reaction inspector. The larger SVG supports pointer and keyboard pan, zoom, a minimap and record links. The graph offers search, type filtering, neighbour selection, 3D links and three route modes. The path link stores both endpoints and mode in the URL.

First cloud preview verified the 13-link guided route. The release tests exercise route integrity, label collisions, graph selection, reaction citations, zoom and mobile navigation. See Actions for results. Independent scientific and physical device review are still outstanding. Phase 6 awaits approval.

## Phase 4 · 26 December 2026

[Muscle cascade](https://bioverse-inky.vercel.app/#signal) starts paused. [Type 2 diabetes](https://bioverse-inky.vercel.app/#diabetes) opens the paired outcome with Replay. Full and compact diagrams share one clock. Compare, pause, pick a stage, change speed or inspect a molecule. The existing twelve-reaction graph and tissue controls follow the player.

Cloud Chromium opened all 13 molecule choices across eight stages. The new checks cover both widths, pausing, transport endpoints, speed, reduced motion, evidence, linked structures and step changes. See Actions on the release commit for final results. Icon counts are illustrative. See [evidence and limits](SCIENCE.md#phase-4). Independent scientific review and physical device checks are outstanding. Phase 5 awaits approval.

## Phase 3 · 26 December 2026

Open [1IRK](https://bioverse-inky.vercel.app/#1irk) and choose Compare. Pair, overlay and morph share one camera. The superposition is specific to 1IRK / 1IR3. [Methods and reuse](SCIENCE.md#phase-3). Atomic inspection, PNG export and Cα measurements remain in Mol*. Protein records offer 11 AlphaFold predictions on demand.

Vercel Chromium checks of the first release verified matched views, a pointer pick on A Lys1182, Cα PTR1158–PTR1162 at 8.23 Å in 1IR3, and the rendered P01308 prediction. See Actions on the release revision for full outcomes. Physical-device testing and independent scientific review remain open. Phase 4 awaits approval.

## Phase 2 · 26 December 2026

[Human torso](https://bioverse-inky.vercel.app/?view=3d#body) · [Pancreas](https://bioverse-inky.vercel.app/?view=3d#pancreas) · [Beta cell](https://bioverse-inky.vercel.app/?view=3d#beta)

Choose Interactive 3D to load the standalone Three.js viewer. The original plates and human microscopy remain available. The 3D query parameter follows navigation. Camera orientation resets per scene. See [model provenance](ANATOMY.md) and tests/spatial.spec.ts. Brevo is paused. Obtain approval before moving to molecular Phase 3.

## Milestone 8 · Multiscale explorer, Phase 1

Open [Body](https://bioverse-inky.vercel.app/#body) or start the guided tour. The original Next links remain available. The eight ruler levels cover twelve stops in data/journey.json. Tissue includes a separate islet field. The granule-to-gene jump traces biosynthesis. The switch from 1MSO to INSR changes molecules and tissue context. Units indicate the scale being discussed. They cannot calibrate an illustration, a gene sequence or the viewer camera.

The ruler supports wheel and two-finger gestures. Arrow keys step through stops. Space controls playback outside interactive controls. Escape ends the tour. GSAP is loaded on demand. The motion switch and system preference allow immediate scene changes. Body and granule stops use [credited source images](SCIENCE.md). The next visual phase requires approval.

For public email, keep confirmation enabled. The sender must be verified in Brevo and a dedicated SMTP credential configured in Supabase before declaring non-team delivery ready. Never place credentials in this repository or the browser bundle. Verify a non-team registration, redirect, library read and logout before opening enrollment.

## Milestone 7 · Pilot readiness

[Validation packet and sign-in checklist](PILOT.md) · [Cloud verification](https://github.com/lalith747/bioverse/actions/runs/51540545216) · [Production browser suite](https://github.com/lalith747/bioverse/actions/runs/51540545384)

The pilot includes passwordless email links, server verification of the returned identity and explicit library opening. The first live signup verified the mailbox and exposed a localhost redirect. The saved production Site URL and live return now pass for the confirmed team account, including library creation, reload, logout and replay rejection. Independent review, observed learner sessions and physical devices remain open.

## Milestone 6 · Review and validation

Read the [review and measurements](REVIEW.md) and [post-MVP roadmap](ROADMAP.md). The public build includes the receptor mapping, pathway state retention, search ranking, accessibility and deep-link fixes. Production measurements run in review.yml. The recovery workflow tests the deployed version and verifies a restored bundle. Drive holds a separate source snapshot. No account data is included.

## Milestone 5 · Research workspace

Use Literature for Europe PMC retrieval or Collections for named lists, notes and export. Guest data lasts for the open page. Sign in again after refresh to load your account. Existing cloud data takes precedence when signing in. Export guest lists before opening an existing account, then import the JSON to append them. Concurrent updates compare the library revision. Reload after a conflict.

Supabase BioVerse in Mumbai runs the private research_libraries table. Vercel production requires NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Never use an admin key. Use the migration in supabase/migrations on an empty project. Run the isolation SQL only on a test database. Configure the Auth site URL for production confirmation links and review the provider's mail limits before opening registration widely. The source archive excludes accounts, sessions and personal notes. Use Export JSON inside each account for private data portability.

The opening illustration uses a responsive Next.js preview with original PNG on zoom or preview failure. The Actions suites cover identifier ranking, licensed abstracts, live PMID lookup, library round trips, keyboard navigation, mobile widths and conditional loading. The cloud UI conflict test mocks Auth and PostgREST. Database ownership and optimistic writes were verified separately in a rolled-back transaction. No user confirmation email was sent. See Actions for run-specific results.

## Milestone 4 · Molecular workbench

Open [insulin](https://bioverse-inky.vercel.app/#1mso), [inactive INSR](https://bioverse-inky.vercel.app/#1irk) or [active INSR](https://bioverse-inky.vercel.app/#1ir3). Choose a chain, resolved residue, ion or ligand to highlight and focus. Site 1162 visits the activation loop. Reset clears focus and selection while retaining the representation. Cartoon, ball and stick, and molecular surface apply to polymers. Ligands and ions retain separate styling.

The cloud tests check the live Mol* selection atom count, representation state, structure links and WebGL fallback, alongside the previous journeys. See Actions for the results at each revision. See SCIENCE.md for coverage limits. Physical phones and low-memory GPUs still need direct review.

## Milestone 3 · Insulin signalling

[Pathway](https://bioverse-inky.vercel.app/#signal) · [AKT2](https://bioverse-inky.vercel.app/#akt) · [SLC2A4 gene](https://bioverse-inky.vercel.app/#gene-glut4)

Inspect 12 directed links, change tissue context and select endpoints to open proteins, their genes and sequence downloads. PI3K links to two example subunits. The original #akt URL now opens AKT2. Use #akt1 for AKT1. The two tissue views share the core graph. See docs/SCIENCE.md for mechanisms compressed by this view.

Run Atlas verification and Cloud recovery archive in Actions for the build, local-to-runner and production tests, and Git restore checks. The new checks cover all ten added gene pairs, sequences, sources, pathway reachability and interactive selection. Release results are recorded per commit in Actions.

## Milestone 2 · Anatomical and cellular exploration

[Production atlas](https://bioverse-inky.vercel.app/) · [Human islet](https://bioverse-inky.vercel.app/#islet) · [Secretion](https://bioverse-inky.vercel.app/#beta)

The labelled anatomy view now leads to a tissue field, a separately sourced human insulin/glucagon double stain with interactive markers, and four selectable secretion steps. Each view includes provenance. The original specimens have no documented donor match. Physical-device and external scientific review remain pending.

GitHub Actions runs cloud builds. Vercel follows main. The recovery workflow builds a Git bundle, verifies a restore and includes the pinned human micrograph with the source. Rebuild the extracted source in the cloud with npm ci and npm run build. Use SHA256SUMS from the archive root to verify files. See the Actions runs for release-specific results.

## Milestone 1 complete

The original workspace and GitHub repository search yielded no existing BioVerse implementation. The new private repository contains the foundation and a working vertical slice. The product hypothesis is that connected visual navigation reduces the effort of following an insulin mechanism. User research is still needed.

Open the atlas at / and use the bottom action to move through pancreas, tissue, islet, beta cell, INS, insulin and the deposited 1MSO structure. Continue to signalling and type 2 diabetes. Search P01308 or 3630, or link directly to /#1mso. On mobile, use Evidence & details for context.

## Architecture decision

One Next.js application uses strict TypeScript, React, Tailwind and responsive CSS. The explorer uses URL fragments for browser history. app/ reads the small FASTA on the server. components/ contains the atlas and lazy Cytoscape graph. data/atlas.ts validates curated entities and relationships with Zod. public/assets contains pinned scientific inputs. public/viewer.html isolates the Mol* runtime and styles in an iframe loaded on demand. This keeps the initial view independent of molecular code and external APIs. [Scientific sources and rights](SCIENCE.md) document the evidence. Supabase supports optional private collections.

## Verification

[GitHub Actions run 51517095177](https://github.com/lalith747/bioverse/actions/runs/51517095177) passed on commit 8462ab2. Three Node tests cover identifiers, references, sequence and coordinates. TypeScript and Next production build passed. Both Playwright journeys passed in Chromium with software WebGL at 1440 × 880 and 390 × 880. Tests observe actual camera displacement on drag, inspect the pathway, and return through accession search. The mobile test opens evidence. Screenshots are retained for three days in Actions. Rerun Atlas verification from Actions after changes.

## Deployment and limits

The app runs on the Vercel Hobby project bioverse with Next.js defaults at the repository root. Verify account eligibility and [Hobby limits](https://vercel.com/docs/plans/hobby) first. The atlas needs no API keys. Check direct links, WebGL, and attribution on the preview before release.

The anatomy is a 2D illustration. Tissue and islet use separate uncalibrated fields. The beta cell view is a mechanism diagram. Family-level pathway edges omit intermediates. Chromium tests cover simulated widths. Other engines still need review. The literature route depends on Europe PMC availability.

## Next milestone

Arrange independent review and a consented usability pilot, then prioritize fixes from the observed failures. See [release gates](ROADMAP.md).
