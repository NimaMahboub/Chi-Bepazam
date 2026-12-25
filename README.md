# چی بپزم؟

Extract the ZIP. Open index.html to try the app on a computer. For reliable saved data and offline mode, use localhost or HTTPS.

## GitHub Pages
Place the contents of this folder at the root of your Pages repository, with index.html and sw.js at the top. All links are relative so project subfolders work. The compiled files are included. No server, database, AI or API key is needed.

## Development
The four main folders are images, index, style and script. The root index.html opens index/home.html. Keep sw.js at the root to cover the whole app. Run npm install and npm run build with Node 22.14+ to rebuild after changing the JSX, CSS, images or data. The build bundles React and generates script/manifest.js with a new cache version and a 20,000,000-byte limit. For a local server run python -m http.server 8000 in this directory and visit http://localhost:8000/.

- script/App.jsx contains the interface and matching logic. script/app.js is the compiled bundle.
- script/data.js is the compact catalog. Each row contains ID, title, category, image, preparation minutes, cooking minutes, servings, ingredients and a main dish flag. Each ingredient has a key index, specific display name or empty string, quantity and a tag. The tags are 0 required, 1 pantry and 2 optional.
- Select one or more ingredients, or type a list such as برنج و مرغ. The search requires every selected ingredient. Main dishes come first, then fewer missing ingredients and shorter total times. Generic keys combine some ingredient variants. Review the precise names and quantities on each card. Source servings and times are estimates. There are no cooking instructions.
- The category browser includes all 37 groups. The shuffle button draws from the main dishes. Some food photos represent a family of dishes or a category.
- Favorites and selected ingredients stay in localStorage on the same browser, device and site path. Clearing site data removes them. There is no account or sync.
- The service worker saves the app, font, catalog and main illustration on the first successful online visit. Photos load on demand. If an unseen image is unavailable offline, a pot icon appears. Browser storage limits, automatic eviction, normal HTTP caching and temporary overlaps between releases can affect actual disk use. The build limit covers the app-managed files for one version.
- See script/CREDITS.md and script/licenses.txt for credits. The images/types folder uses selections supplied in options.zip. Confirm usage rights and attribution before making the site public. Other photos include generated illustrations. The public source data may contain incorrect quantities, categories or times.
