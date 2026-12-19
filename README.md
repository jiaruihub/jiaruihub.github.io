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
- Add paper summaries to `research/index.html`. Keep the ID on each `details` element stable so shared links open the right paper. The figure and example styles live in `research/research.css`.
- Personal work lives in `personal/` with its own page, illustration and stylesheet. New creative projects can go alongside the poetry section.
- All three pages use the shared typography, colors and navigation styles in `styles.css`. Change the header on all three pages when adding a new navigation entry.
- `site.js` handles theme preference, offline paths and old homepage bookmarks. `bandits.js` is loaded only on the research page.
- Old CV, publication, project and poetry links redirect to their current destinations.

## Checks

```sh
python3 tests/check.py
node --check site.js
node --test tests/bandits.test.js
```

## Credits

The Flatirons and swallow illustrations were created with OpenAI image generation. Newsreader, Inter and the Ma Shan Zheng name subset are bundled with their licenses in `assets/fonts/`.

## Publishing

GitHub Pages serves the root of `gh-pages`. Review the changes, commit them on `main` and run `./publish.sh`. This checks the site and updates both branches together. A plain push to `main` updates the source only.
