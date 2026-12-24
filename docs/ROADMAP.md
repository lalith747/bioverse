# BioVerse after the MVP

24 December 2026 · Proposed priorities for the human pancreas atlas. Review after each gate. No participant recruitment, spending or new data collection is scheduled.

See the [Milestone 7 pilot packet](PILOT.md) for tasks, evidence and outstanding validation.

## 1 · Validate the existing journey

**Question** Can learners independently move between tissue, protein and structure without confusing evidence types?

- Ask an endocrinology reviewer to check secretion and tissue claims, and a structural biologist to check chain mappings, construct limitations and captions. Record the source version, severity, resolution and sign-off per issue in the repository. Block wider release on unresolved factual errors.
- Run a consented pilot with five learners. Start at the pancreas. Ask each to identify an insulin-positive cell, explain what is missing from 1MSO, find receptor residue 1162, return to the same pathway branch and save a supporting paper. Record completion, time, hints and misconceptions without personal medical data.
- Aim for four of five unaided completions per task and no systematic confusion between a gene and its product. Repeat failed tasks after changes. This small pilot can identify problems. A comparative usability claim needs a separate counterbalanced study against existing tools.
- Check iOS Safari and Android Chrome on physical devices, VoiceOver and NVDA, zoom, touch rotation and low-memory recovery. Require keyboard access to each relationship and usable alternatives for any blocked WebGL task.

## 2 · Harden saving and recovery before a wider beta

Verify the production callback URL and email delivery with authorized test accounts. Exercise signup, recovery, expiry, sign-out, two-device conflicts, ownership isolation, guest import and JSON export. Require a successful restore into an isolated environment and zero cross-account reads. Keep guest mode available if mail delivery is constrained. Review retention and privacy before collecting any analytics. Keep the zero-cost limit unless explicitly revised.

Measure cold and warm loads on a fixed network profile over at least 20 runs. Track the 75th percentile of first useful atlas content, graph readiness and 1MSO interaction separately. Investigate any regression above 20% on the same profile, any home request for molecular data or any direct pathway request for an anatomy plate. Verify a fresh Drive restore before the temporary Actions archive expires.

## 3 · Expand only where the pilot shows a need

Start with side-by-side receptor views if learners struggle to compare constructs. Align only mapped residues, label mutations and unresolved positions, and retain independent source links. Require a reviewed mapping fixture, mobile fallback and a memory measurement before release. If the bottleneck is literature instead, prioritize citation export, stable identifiers and visible retrieval provenance first.

Consider a second organ pathway only after the current journey passes review. Require licensed assets, human-specific provenance, typed relationships, accessible navigation and a cloud recovery test for each addition. Defer AI explanations until a curated reference set, citation checks, uncertainty handling and independent review are available. Keep private collections out of model inputs.
