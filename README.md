# M H M Mubassir

The home page is a set of illustrated stories about my work on influenza. It links to a research map and a searchable collection of articles and preprints. The HTML includes the full text, figures, links and publication records so the pages remain useful without JavaScript.

## Updating the site

Use Node.js 18 or newer. No package installation is required. From the repository root run

```sh
node build/build.mjs
node build/check.mjs
```

Commit the generated pages along with their sources. The builder writes directly into the GitHub Pages root or into `dist/` if that directory already exists.

- Edit contact details, external profiles, the year and the Nextstrain address in `content/profile.json`.
- Add dated news items to the beginning of `content/updates.json`. The final field is a publication ID, profile link key or page location.
- Update the four project stories in `content/stories.json` and the research map in `content/map.json`. Keep existing IDs stable for bookmarked links.
- Add new work and change the status of published preprints in `content/publications.json`. Author order, shared first authorship, publication type and DOI drive the filters and links.
- Edit the page templates and biographical text in `build/build.mjs`, the stylesheet in `assets/academic.css` and browser behavior in `assets/*.js`.

## Figures and photographs

The homepage uses a simplified family tree. `build/tree.mjs` reads the 731 tips in the original `assets/img/h5-nextstrain-tree.svg`. The circular layout preserves the branching relationships but its distances are schematic. The full dated tree is linked on [Nextstrain](https://nextstrain.org/community/mhmmubassir/h5_2344b_USA@main/full).

The lab and conference photographs come from the original site. The two snow goose photographs are by [Wenshu Chen](https://www.fws.gov/media/flock-snow-geese-flight) and [Krista Lundgren](https://www.fws.gov/media/spearhead-snow-geese) of the U.S. Fish and Wildlife Service. The influenza B illustration by M H M Mubassir and portrait appear in [UGA’s feature](https://thescope.vet.uga.edu/flu-b-at-uga). The portrait loads from the feature, with the GitHub avatar as a fallback.

The structure image comes from [RCSB PDB entry 9DIP](https://www.rcsb.org/structure/9DIP), [Lin et al., Science (2024)](https://doi.org/10.1126/science.adt0180). The interactive viewer loads [Mol*](https://molstar.org/) on request. Update its version and both integrity hashes together. The still image and the direct RCSB link are available independently.

Manrope and Newsreader are served locally. Their SIL Open Font Licenses are in `assets/fonts/`.
