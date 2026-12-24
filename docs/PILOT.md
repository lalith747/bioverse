# Milestone 7 · Pilot validation

24 December 2026 · Human pancreas and insulin atlas · [Source review](REVIEW.md) · [Decision criteria](ROADMAP.md)

## Account readiness

The pilot uses Supabase email confirmation and passwordless links. A real team mailbox received a signup message. The approved link produced a confirmed user matching the recipient, a successful authorized library read and successful session logout. The first redirect pointed to localhost. The saved Site URL was subsequently verified as https://bioverse-inky.vercel.app with no extra redirect rules.

On 24 December 2026 a fresh sign-in request from the deployed Collections form reached the same confirmed team mailbox. Cloud Chromium followed the new link and returned to the production origin. Supabase verified the matching email (200). The browser removed the fragment and made zero library requests before the explicit open action. The new account initialized its default library (201), reloaded it (200) and signed out (204). Guest mode returned. Reopening the consumed link showed the invalid-link message with a clean URL and no library access button. This second check used the existing confirmed account. A second new-user registration was not performed. Passwordless accounts do not have a password by default.

Set the BioVerse project’s [Site URL](https://supabase.com/dashboard/project/vnmomzwzmidnmjuiwadv/auth/url-configuration) to https://bioverse-inky.vercel.app/ and keep confirmation enabled. Follow [Supabase redirect guidance](https://supabase.com/docs/guides/auth/redirect-urls). Avoid wildcard preview destinations. Request a fresh link from Collections with a team address. Verify that the final origin is the atlas, the fragment disappears, the displayed identity matches, and the library opens only after consent. Check logout and a used link. Never copy email links into issue reports. The built-in [mail service](https://supabase.com/docs/guides/auth/auth-smtp) limits recipients and throughput. Wider enrollment needs separately authorized delivery infrastructure.

Cloud browser fixtures exercise link handling without sending mail. Guest lists persist in memory for that page only. A link can open a different tab. Export guest JSON in the original tab and import after opening the private library. A link never silently uploads guest entries. A password login to a new library can initialize it from guest data. Sessions expire and are not persisted across reloads. A fresh email link provides access if a password is forgotten.

## Independent review packet · open

For each row record reviewer role, scientific source and version, exact disputed wording, severity, proposed edit, evidence and retest outcome. Resolve every factual blocker before wider release. No reviewer has signed off yet.

| Reviewer | Open the view | Check |
| --- | --- | --- |
| Endocrinology | [Islet](https://bioverse-inky.vercel.app/#islet) and [beta cell](https://bioverse-inky.vercel.app/#beta) | Compare image labels and secretion steps with the evidence. Flag species, stain or causal overclaims. |
| Endocrinology | [Signalling](https://bioverse-inky.vercel.app/#signal) and [disease](https://bioverse-inky.vercel.app/#diabetes) | Review parallel branches and tissue scope. Identify any suggestion of a universal clinical course. |
| Structural biology | [1MSO](https://bioverse-inky.vercel.app/#1mso) | Compare deposited chains with precursor positions and check assembly language. |
| Structural biology | [1IRK](https://bioverse-inky.vercel.app/#1irk) and [1IR3](https://bioverse-inky.vercel.app/#1ir3) | Verify author numbering, phosphotyrosine mapping, mutations and missing domains. |

## Five-learner pilot · open

Obtain consent first. Explain that the app is being evaluated, participation is voluntary and the learner can stop at any time. Use guest mode. Do not request health history, personal credentials or recordings. Start each participant at the home page. Give one prompt at a time without naming controls.

1. Find a cell that releases insulin. What evidence distinguishes it from surrounding tissue?
2. Find the human protein and open its experimental structure. Which parts of the precursor are absent?
3. Compare site 1162 in both receptor views. What number would you look up in the sequence?
4. Choose the fat-cell pathway, follow a relationship to a gene and return to the same relationship.
5. Save a relevant paper and add a note explaining what the paper supports.

Record only anonymous participant code, task, device class, elapsed seconds, hints, outcome and misconception. Count completion without a hint separately. Review any task with fewer than four unaided completions or a repeated misconception, fix it and repeat. No claims of superiority from a pilot.

## Physical device and accessibility checks · open

On iOS Safari with VoiceOver and Android Chrome with TalkBack repeat the tasks in portrait and landscape. Check focus after closing dialogs, text enlargement, selection without color, touch rotation, keyboard access to each relationship and recovery after backgrounding the 3D view. Repeat with NVDA on desktop. Record device, OS, browser, assistive technology, task and reproduction steps. A blocked task needs an alternative before expansion. Hosted WebKit and Chromium results cover browser engines only.

## Cloud results

The [production suite](https://github.com/lalith747/bioverse/actions/runs/51540545384) passed 16 checks including a scrubbed error return, an explicit verified account choice and a rejected token with retry. Auth responses in these browser checks are fixtures. The first team email and authenticated read described above were live.

[Hosted measurements](https://github.com/lalith747/bioverse/actions/runs/51540545254) used 20 Chromium contexts at 390 × 844, each followed by a repeat in the same context. The network profile was 40 ms latency, 10 Mbps down and 4 Mbps up. Times use the nearest-rank 75th percentile in milliseconds. Each step is measured from its own navigation. The first step ends when the anatomy image decodes, the second when the pathway canvas appears and the third when the 1MSO viewer reports ready.

| Visit | Anatomy | Pathway | 1MSO |
| --- | ---: | ---: | ---: |
| First | 405 | 795 | 2316 |
| Repeat | 316 | 793 | 746 |

Use these values as a baseline on the same profile. Software graphics, cloud proximity and cache conditions limit generalization. Firefox passed navigation and accession search. WebKit at phone width passed traversal of all 12 relationships by keyboard, touch navigation, history restoration and an expired callback. Axe reported zero violations across the five sampled views at both widths.
