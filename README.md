# Jiarui Hu

Personal website at [jiaruihub.github.io](https://jiaruihub.github.io/). The site uses HTML, CSS and browser JavaScript. No build step is required.

## Preview

Open `index.html` in a browser or start a local server to test the directory redirects.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local site](http://127.0.0.1:8000/) and refresh after edits.

## Editing

- Edit the biography and two short research highlights in `index.html`. Each title links directly to its paper on the research page.
- The About footer shows complete 3:2 illustrations of the Flatirons. Add matching prints to `.landscapes` in `index.html` with dimensions, alt text and `aria-hidden="true"` on each additional view. `site.js` starts the slideshow when it comes into view and respects reduced motion. Click the art to pause or resume.
- [Art](https://jiaruihub.github.io/personal/#art) keeps the original ink wash alongside the other AI illustrations. Each linked thumbnail in `.illustrations` in `personal/index.html` opens the full WebP in a new tab.
- The CV request in the first paragraph opens an email draft. Keep its `cv` ID for bookmarks and the `/cv/` redirect.
- Add citations to the “All papers” list in `research/index.html`. Only selected papers need a summary above the list. Keep the ID on each `details` element stable so shared links open the right paper. The figure and example styles live in `research/research.css`.
- About and Research use the typography, colors and navigation styles in `styles.css`. Personal has its own layout and styles in `personal/`. Change the header on all three pages when adding a new navigation entry.
- To add a print, add an item in `.prints`, link it to a matching section in `.notes`, and give its art a background in `personal/personal.css`. Keep the existing IDs for bookmarks. No scripts are needed to read the notes or visit the poetry links.
- `personal/playground.js` adds the print viewer, drawing, shuffling and drag controls. Sketches live in the page and disappear on reload. The `formerLinks` map keeps older bookmarks working after a category changes.
- All three pages share the blue home button and the Playground star in `assets/home.css`. Hover and focus effects respect reduced motion.
- `site.js` handles theme preference, offline paths and old homepage bookmarks. `bandits.js` is loaded only on the research page.
- Old CV, publication, project and poetry links redirect to their current destinations.

## Checks

```sh
python3 tests/check.py
node --check site.js
node --check personal/playground.js
node --test tests/bandits.test.js
```

## Credits

The Flatirons views, Art collection and Playground covers were created with OpenAI image generation. The print *Folds* combines the indigo curves of a landscape with the shape of the Code cover. Writing uses the tangerine from `personal/prints-v2.webp`. The three other prints each have a separate WebP file. The Art and Code covers draw on imagery from [long March](https://allpoetry.com/poem/18953969-long-March-by-Aminoak) and [Kernels](https://allpoetry.com/poem/18909879-Kernels-by-Aminoak). Newsreader and Inter are bundled with their licenses in `assets/fonts/`.

## Publishing

GitHub Pages serves the root of `gh-pages`. Review the changes, commit them on `main` and run `./publish.sh`. This checks the site and updates both branches together. A plain push to `main` updates the source only.

For each local CSS and JavaScript file, the published HTML includes a version based on the file contents. Returning visitors get fresh styles and scripts when they change. The source and local preview keep their original paths. Use a new filename when replacing an image in a stylesheet.
