# Algarve Surf Schools

[Open the English site in WordPress Playground](https://playground.wordpress.net/?blueprint-url=https%3A%2F%2Fraw.githubusercontent.com%2Ffellyph%2Falgarve-surf-schools%2Fmain%2Fdist%2Falgarve-surf-schools.zip)

[Άνοιγμα στα ελληνικά στο WordPress Playground](https://playground.wordpress.net/?blueprint-url=https%3A%2F%2Fraw.githubusercontent.com%2Ffellyph%2Falgarve-surf-schools%2Fmain%2Fdist%2Falgarve-surf-schools-el.zip)

Explore six surf schools across the Algarve. Filter by area and surf level, then book a class directly with the school. Each link opens a fresh WordPress site in the selected language.

## Edit the directory

- Edit the listings, lesson descriptions, and booking links in the [English homepage](content/home.html) and the [Greek homepage](content/home-el.html).
- Edit the layout, filters, fonts, and photos in [the WordPress theme](theme/). Photo credits appear in the site footer. Font licenses are included alongside the font files.
- The [English Blueprint](blueprint.json) and the [Greek Blueprint](blueprint-el.json) install the shared theme and create the homepage. You can also edit the page in the block editor in your own Playground session.

## Update theme translations

Use WP-CLI 2.12 or later from the repository root. After you change theme strings, refresh the translation template and merge it into the Greek catalog.

```sh
wp i18n make-pot theme theme/languages/algarve-surf-schools.pot \
  --headers='{"POT-Creation-Date":"","Report-Msgid-Bugs-To":"https://github.com/fellyph/algarve-surf-schools/issues"}' \
  --file-comment='Translation template for Algarve Surf Schools.'
wp i18n update-po theme/languages/algarve-surf-schools.pot theme/languages/el.po
```

Translate the strings in the [Greek catalog](theme/languages/el.po). Keep the format placeholders in each translation. The Greek homepage and filter use the original Portuguese place names.

Generate the files WordPress loads, then rebuild both Playground bundles.

```sh
wp i18n make-php theme/languages/el.po
wp i18n make-mo theme/languages/el.po
wp i18n make-json theme/languages/el.po --domain=algarve-surf-schools --no-purge --pretty-print
python3 scripts/build.py
```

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

## Verify the directory

With Node.js 22, Python 3, PHP 8.3 or later, and Composer installed, run these commands from the repository root.

```sh
npm ci
composer install
npx playwright install chromium
npm run verify
```

GitHub Actions runs the same command in the required `e2e` check on pull requests and pushes to `main`.

### Check the filter rules

Run `npm run verify:filters` to check just the [JavaScript rules](theme/directory-rules.js). The [verifier](scripts/verify-directory-rules.mjs) translates the actual rules to SMT-LIB and asks Z3 for a counterexample to each requirement. It checks which schools qualify and how each supported action updates the area and level. The proof covers arbitrary area and level slugs and assumes the page supplies the correct school membership flags. The browser tests check that connection for the published catalog. See [Anthropic's article on turning tests into proofs](https://www.anthropic.com/research/formal-verification).

### Test the filter shortcode

Run `npm run test:php` to run PHPUnit inside Playground. The [PHP tests](tests/php/FilterShortcodeTest.php) load WordPress from a fresh bundle and check the labels, option values, default level, and live status region rendered by the shortcode. See the [Playground guide to running PHPUnit](https://developer.wordpress.org/playground/handbook/guides/phpunit-testing/).

### Check the browser behavior

Run `npm run test:e2e` to build fresh bundles and start disposable Playground servers on port 9410 for English and port 9411 for Greek. Chromium checks navigation, filters, and booking links in both languages. The tests intercept external pages so they can check the destinations without submitting a booking or contacting a school.

To run just the [filter specification](tests/e2e/directory-verification.spec.mjs), use the same setup as the end-to-end tests.

```sh
npm run test:e2e -- directory-verification
```

Playwright checks the initial page and all 28 filter states for the current catalog. It tries every area selection, level button, and level guide link from each state. It also checks the reset button from each empty state. Update the specification when you intentionally change the catalog or the available filters. See the [WordPress guide to testing with Playground](https://developer.wordpress.org/playground/handbook/guides/e2e-testing-with-playwright/).

### Compare the directory screenshots

Run `npm run test:e2e -- directory-visual` to compare the populated and empty English directory at desktop and mobile widths. The reference screenshots are stored separately for Linux and macOS. GitHub Actions uses Ubuntu 24.04 for the Linux comparisons. When the design changes intentionally, regenerate the references in the matching environment and review the image diffs before committing them.

```sh
npm run test:e2e -- directory-visual --update-snapshots
```

## Scheduled verification and draft repairs

GitHub checks `main` daily at 07:17 Europe/Lisbon, on pushes, and through **Actions → End-to-end tests → Run workflow**. The first job resolves the stable WordPress release once. Retries and candidate checks use that version in their disposable test bundles. Preview bundles use the WordPress version in the published Blueprint.

If a Z3 counterexample, PHPUnit assertion, or Playwright assertion repeats on a fresh runner, the workflow gives Codex the diagnostic log and asks for a source change. The agent can propose edits to the directory rules, browser interactions, shortcode PHP, and stylesheet. A separate runner validates the filenames, repeats the failing check, runs `npm run verify`, and rebuilds both language bundles. The publisher reconstructs the verified Git tree and opens a draft PR against the tested revision of `main`. The PR links to the original run and the failing and passing evidence. For an area-transition failure, look for the Sagres directory screenshots. Ordinary PRs run verification only.

To enable repairs, add an `OPENAI_API_KEY` repository Actions secret and enable **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**. Use the read-only default workflow token. Only the publisher job needs write permissions. A maintainer reviews the draft and can approve its PR checks in the merge box. The schedule starts when the workflow reaches the default branch.

### Rehearse the area-filter repair

Install the verification dependencies above. The presenter command uses the committed revision and a temporary copy of the site. Select Advanced to see Good Feeling’s coaching session, then choose Sagres. The seeded bug clears Advanced and reveals a beginner lesson. The fixed directory keeps Advanced selected and shows zero matches.

```sh
npm run demo:repair -- --rehearsed
```

For a live agent proposal, run `npm run demo:repair` with an authenticated Codex CLI. Both modes use the same focused Playwright assertions and full verification suite. Each run writes its own logs, diff, and before/after screenshots under `repair-results/demo-*/`. Open the printed `preview.md` for the local PR preview. The rehearsal defaults to WordPress 7.2. Set `DIRECTORY_TEST_WP_VERSION` to reproduce a particular CI run.
