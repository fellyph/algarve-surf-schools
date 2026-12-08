# Algarve Surf Schools

[Open the English site in WordPress Playground](https://playground.wordpress.net/?blueprint-url=https%3A%2F%2Fraw.githubusercontent.com%2Ffellyph%2Falgarve-surf-schools%2Fmain%2Fdist%2Falgarve-surf-schools.zip)

[Άνοιγμα στα ελληνικά στο WordPress Playground](https://playground.wordpress.net/?blueprint-url=https%3A%2F%2Fraw.githubusercontent.com%2Ffellyph%2Falgarve-surf-schools%2Fmain%2Fdist%2Falgarve-surf-schools-el.zip)

Explore six surf schools across the Algarve. Filter by area and surf level, then book a class directly with the school. Each link opens a fresh WordPress site in the selected language.

## Edit the directory

- Edit the listings, lesson descriptions, and booking links in the [English homepage](content/home.html) and the [Greek homepage](content/home-el.html).
- Edit the layout, filters, fonts, and photos in [the WordPress theme](theme/). Photo credits appear in the site footer. Font licenses are included alongside the font files.
- Edit the Greek navigation, filter, and footer strings in the [theme translations](theme/languages/el.l10n.php).
- The [English Blueprint](blueprint.json) and the [Greek Blueprint](blueprint-el.json) install the shared theme and create the homepage. You can also edit the page in the block editor in your own Playground session.

## Rebuild the preview

From the repository root, run the following command using Python 3.

```sh
python3 scripts/build.py
```

Commit the updated source and the rebuilt ZIP files in [`dist/`](dist/). The preview links load the bundles from the `main` branch.

To open the Greek bundle locally from the repository root, run the following command.

```sh
npx @wp-playground/cli@latest server --blueprint=dist/algarve-surf-schools-el.zip
```

For English, use `dist/algarve-surf-schools.zip` in the same command.

## Run the end-to-end tests

With Node.js 22 and Python 3 installed, run these commands from the repository root.

```sh
npm ci
npx playwright install chromium
npm run test:e2e
```

The suite builds both bundles and starts disposable WordPress Playground servers on port 9410 for English and port 9411 for Greek. Chromium checks directory navigation, filters, and booking links in both languages. The tests intercept external pages so they can check the destinations without submitting a booking or contacting a school.

GitHub Actions runs the suite on every pull request and on pushes to `main`. GitHub requires the `e2e` check to pass before a pull request can merge into `main`.
