# Jiarui Hu

Personal website at [jiaruihub.github.io](https://jiaruihub.github.io/). The site uses HTML, CSS and browser JavaScript. No build step is required.

## Preview

Open `index.html` in a browser or start a local server to test the directory redirects.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local site](http://127.0.0.1:8000/) and refresh after edits.

## Editing

- Edit the biography, research and personal sections in `index.html`. Each paper uses a native `details` element with a permanent fragment ID.
- `styles.css` contains the layout and theme colors. `site.js` handles navigation, the theme preference and native dialogs.
- `bandits.js` runs an illustrative example of regret with two changing reward probabilities.
- The old CV, publications, projects and poetry paths redirect to the corresponding sections.

## Checks

```sh
python3 tests/check.py
node --check site.js
node --test tests/bandits.test.js
```

## Credits

The Flatirons illustration was created with OpenAI image generation. Newsreader, Inter and the Ma Shan Zheng name subset are bundled with their licenses in `assets/fonts/`.

## Publishing

GitHub Pages serves the root of `gh-pages`. Review the changes, commit them on `main` and run `./publish.sh`. This checks the site and updates both branches together. A plain push to `main` updates the source only.
