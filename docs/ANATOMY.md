# Phase 2 · Interactive atlas

## Reference geometry

BodyParts3D, © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html). The [pinned 4.3 mesh archive](https://github.com/olivercase/body_parts_3d_api/tree/fd527e6f4daf732fd814314d9257df5877b844bc) preserves the part files. scripts/anatomy.mjs lists every source filename. We crop the skin to a torso, rotate coordinates into a Y-up frame, recenter, quantize at 80 units per mm, pack indexed triangles and gzip each group. The packed geometry is checked against a SHA-256 digest before publication. Materials, annotation, surface highlights and clipping were added by BioVerse. This is a reference atlas with selected structures omitted. Do not infer a patient’s anatomy.

FJ1895 supplies pancreatic parenchyma and FJ1896 the duct tree. The head, body and tail selection zones are approximate display regions. The neck has no separate mask. Cutting the surface reveals geometry inside it, without generating diagnostic cross sections. The gold markers are enlarged, deterministic samples within the reference shell. They do not encode measured locations, population or density. See [human pancreatic islet mapping](https://doi.org/10.1038/s41467-024-47686-7). The adipose overlay follows part of the abdominal skin with an illustrative offset and extent. The muscle examples use both pectoralis major muscles. The liver combines selected hepatovenous segments. See the [tissue context](https://www.reactome.org/content/detail/R-HSA-74752).

## Cell

The 3D cutaway is an original BioVerse teaching model, CC BY 4.0. The separate human microscopy is credited in [SCIENCE.md](SCIENCE.md). No claim of segmented human organelle positions is made. Curved ER sheets, ribosomes, Golgi cisternae, granules, mitochondria, cell envelope and membrane markers illustrate [insulin production and secretion](https://pmc.ncbi.nlm.nih.gov/articles/PMC4324607/). [Human glucose transport](https://pubmed.ncbi.nlm.nih.gov/7593639/) differs from rodent models. GLUT1 and GLUT2 symbols and [GLP-1 receptor](https://pubmed.ncbi.nlm.nih.gov/26495786/) markers are enlarged and do not represent measured abundance. The release demonstration illustrates exocytosis, without quantitative kinetics.

## Recovery and extension

Use Node 24 on a cloud runner. Run npm ci and npm run build. This stages Three.js 0.180.0, its MIT notice and OrbitControls from npm, alongside the mesh groups. For a new group, identify the reviewed source, verify registration, rights and transformed bounds, record the digest and wire selection in public/organs.js. Keep new teaching geometry in public/cell.js. Use a source image as the alternative to any new 3D scene. The recovery archive includes generated geometry and the viewer runtime. Tests cover keyboard navigation, scene visibility and missing geometry. Physical devices and independent anatomical sign-off remain outstanding.
