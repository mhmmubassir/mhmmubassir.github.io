# M H M Mubassir

This is the static source for [mhmmubassir.github.io](https://mhmmubassir.github.io/). Open `index.html` in a browser to read the site locally. The main content, courses, publication list and links work without JavaScript. JavaScript adds search, filters, a small-screen menu, theme preferences and redirects for older bookmarks.

## GitHub Pages

This repository serves the static site from the root of the Pages branch. Commit the generated pages and their source files together. No package installation or runtime server is needed. The public PDF is [MHM_Mubassir_CV.pdf](MHM_Mubassir_CV.pdf).

## Editing

Run these commands from the directory that contains `build/`. They require Node.js 18 or newer and use only its standard library.

```sh
node build/build.mjs
node build/check.mjs
```

The builder uses the repository root for GitHub Pages. Commit the generated HTML, sitemap and robots file together with the source changes. Only the generator writes HTML, so make lasting edits in the source files.

| File | What to change |
| --- | --- |
| `content/profile.json` | Contact links, portrait, site URL, CV filename and update month |
| `content/publications.json` | One entry per paper with a unique, stable ID, authors, title, year, venue, type and DOI or validated link |
| `content/selected.json` | Short homepage descriptions and links keyed to publication IDs |
| `content/courses.json` | Teaching record and number of sections |
| `build/build.mjs` | Profile, research narratives, news, teaching text and shared page templates |
| `assets/academic.css` | Layout, type, colors and responsive rules |
| `assets/academic.js` | Search, filters, navigation and theme |
| `assets/social.png` | 1200 × 630 preview for shared links |
| `MHM_Mubassir_CV.pdf` | Public CV only |

Use the publication type `article` or `preprint`. To update a preprint after acceptance, keep its ID when replacing the record and review its research and news text. Include † on both authors and set `equal` to true for shared first authorship. The archive derives counts from the records. The 2014 seed-health article currently has a citation only.

The offline check validates local links and anchors, metadata, selected publications, record counts, filter and menu event handlers, and the format of external URLs. It does not check live server responses. When editing, check the menu and Escape key on a phone, both themes, keyboard focus, search and reset, PDF links, JavaScript disabled, and 200% zoom.

## Credits

The conference photograph, lab photograph and simplified Nextstrain tree are from the original website. The portrait is linked from the [UGA College of Veterinary Medicine feature](https://thescope.vet.uga.edu/flu-b-at-uga), with the [author’s GitHub profile](https://github.com/mhmmubassir) as a fallback. Replace those addresses with a local image if desired. The typefaces DM Sans and Lora are distributed with their SIL Open Font License notices in `assets/fonts/`. Scientific records, the Nextstrain tree and the RCSB viewer open on their original sites.
