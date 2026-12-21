# Jiarui Hu

Personal website at [jiaruihub.github.io](https://jiaruihub.github.io/). The site uses HTML, CSS and browser JavaScript. No build step is required.

## Preview

Open `index.html` in a browser or start a local server to test the directory redirects.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local site](http://127.0.0.1:8000/) and refresh after edits.

## Editing

- Edit the biography and the two selected lists in `index.html`. Each list displays up to two rows before enabling independent scrolling and up/down buttons. The headings stay outside the scroll areas. Keep the list IDs and heading references intact.
- To publish a project, replace the empty message in `project/index.html` with a project entry that has a unique ID. To feature it on About, copy a research list item into the second `.highlights-list` and change the link to `project/#your-id`, the venue to a year or category, and the title to the project name. The empty message disappears automatically.
- The About footer opens on Geometric. Add matching 3:2 prints to `.landscapes` in `index.html` with dimensions, alt text, a unique `data-style` label and `aria-hidden="true"` on each additional view. `site.js` builds the selector, starts rotation when the art enters view and respects reduced motion. Choosing a style or swiping pauses rotation. Click the art or the playback button to toggle it.
- [Art](https://jiaruihub.github.io/personal/#art) groups the four Flatirons studies above the other AI illustrations. Each linked thumbnail in `.illustrations` in `personal/index.html` opens the full WebP in a new tab.
- The CV request in the first paragraph opens an email draft. Keep its `cv` ID for bookmarks and the `/cv/` redirect.
- Add citations to the “All papers” list in `research/index.html`. Only selected papers need a summary above the list. Keep the ID on each `details` element stable so shared links open the right paper. The figure and example styles live in `research/research.css`.
- About, Research and Project use the typography, colors and navigation styles in `styles.css`. Personal has its own layout and styles in `personal/`. When adding a page, update the four headers, `NAV_PAGES` in `tests/check.py` and the published paths in `publish.sh`.
- To add a print, add an item in `.prints`, link it to a matching section in `.notes`, and give its art a background in `personal/personal.css`. Keep the existing IDs for bookmarks. No scripts are needed to read the notes or visit the poetry links.
- `personal/playground.js` adds the print viewer, drawing, shuffling and drag controls. Sketches live in the page and disappear on reload. The `formerLinks` map keeps older bookmarks working after a category changes.
- All four pages share the blue home button and the Playground star in `assets/home.css`. Hover and focus effects respect reduced motion.
- `site.js` handles theme preference, offline paths and old homepage bookmarks. `bandits.js` is loaded only on the research page.
- The Project page is at `/project/`. The older `/projects/` and `/projects/poetry/` bookmarks still lead to Personal and Writing. The CV and publication redirects also remain in place.

## Search and privacy

Keep the profile data in the homepage head consistent with the public biography. Include only canonical URLs in `sitemap.xml` and link to that file from `robots.txt`. Keep redirects out of the sitemap.

Use `data-contact="email"` or `data-contact="cv"` on links to the homepage’s `#contact` instructions. The shared script assembles the address on activation and opens a draft. This discourages simple address harvesters. Anyone can still reconstruct the address from the public source or find it in earlier versions. Keep CV files and sensitive data out of the repository. Publishing stops if a file covered by the project’s ignore list is tracked.

The browser policy allows scripts, styles, images and fonts from this site. Keep JavaScript and CSS in local files. The saved theme is applied by `assets/theme.js` before styles load.

## Checks

```sh
python3 tests/check.py
node --check assets/theme.js
node --check site.js
node --check personal/playground.js
node --test tests/bandits.test.js tests/contact.test.js
```

## Credits

The Flatirons views, Art collection and Playground covers were created with OpenAI image generation. The print *Folds* combines the indigo curves of a landscape with the shape of the Code cover. Writing uses the tangerine from `personal/prints-v2.webp`. The three other prints each have a separate WebP file. The Art and Code covers draw on imagery from [long March](https://allpoetry.com/poem/18953969-long-March-by-Aminoak) and [Kernels](https://allpoetry.com/poem/18909879-Kernels-by-Aminoak). Newsreader and Inter are bundled with their licenses in `assets/fonts/`.

## Publishing

GitHub Pages serves the root of `gh-pages`. Review the changes, commit them on `main` and run `./publish.sh`. This checks the site and updates both branches together. A plain push to `main` updates the source only.

For each local CSS and JavaScript file, the published HTML includes a version based on the file contents. Returning visitors get fresh styles and scripts when they change. The source and local preview keep their original paths. Use a new filename when replacing an image in a stylesheet.
