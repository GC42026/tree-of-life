# Tree of Life Study Libraries

A standalone static GitHub Pages site with ten sefirah libraries, cross-linked studies, Hebrew labels, and source citations. Open `index.html` in a browser to preview it locally. No build step or external libraries are required.

## Publishing

Create a standalone repository named `tree-of-life`. Push this directory to its `main` branch. Under **Settings → Pages**, set **Source** to **Deploy from a branch**, select **main** and **/ (root)**, and save. The expected project URL is `https://<owner>.github.io/tree-of-life/`. The `.nojekyll` file allows GitHub Pages to serve the directory as-is.

[GitHub Pages publishing source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Adding a study

Edit `assets/studies.js`. Add concise lines to a sphere’s `blocks`, or add a new entry with a unique lowercase, hyphenated `slug`, a `title`, the home sphere’s slug in `parent`, and an array of `blocks`. For a new entry, add a link such as `[Read the study](#example)` to its home and any related library where it adds a distinct question. Use one heading, paragraph, or list item per block.

The site supports headings, bullets, emphasis, HTTPS sources, fragment links and links to files in `assets/`. Include the date, evidence, symbolic interpretation, and an application or question. Use relative paths for public media and keep draft requests and private source links outside the public repository.
