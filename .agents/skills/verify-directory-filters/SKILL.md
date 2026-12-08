---
name: verify-directory-filters
description: Verify changes to the Algarve Surf Schools catalog, filter rules, shortcode, or layout with Z3, PHPUnit, and Playwright in WordPress Playground.
---

# Verify directory filters

Set up the test dependencies in `README.md`. Run `npm run verify` from the repository root. This is the command the required GitHub Actions check runs.

- Run `npm run verify:filters` for changes to `matchesSchool`, `nextArea`, or `nextLevel` in `theme/directory-rules.js`. A school qualifies exactly when both filters accept it. Area and level controls change their own selection, guide links clear the area, and reset clears both. These properties keep incompatible schools out and preserve the visitor's selections across actions.
- Run `npm run test:php` for the HTML rendered by the filter shortcode in `theme/functions.php` and `theme/filters.php`. The tests boot the Blueprint in Playground and check the labels, values, and accessibility attributes in `tests/php/FilterShortcodeTest.php`.
- Run `npm run test:e2e -- directory-verification` to check the WordPress page against the catalog and filter expectations in `tests/e2e/directory-verification.spec.mjs`. The test step identifies the starting filters and the action that failed.
- Run `npm run test:e2e -- directory-visual` for the desktop and mobile references in `tests/e2e/directory-visual.spec.mjs-snapshots/`. Open the expected, actual, and diff images in the test artifacts when the comparison fails. Regenerate references in the matching environment when the appearance changes intentionally.

Z3 checks the JavaScript rules for arbitrary string slugs, boolean school membership flags, and the four supported actions. `theme/directory.js` supplies those inputs from the page. A Z3 counterexample gives the inputs that break a rule. A translation error means the JavaScript expression is outside the subset supported by `scripts/verify-directory-rules.mjs`. If the behavior change is intentional, show the matching specification change in the pull request.

The correspondence between the proof and the theme was checked at `856f6767f9024117f60797dd48d718029d5229bc`. If `theme/directory-rules.js`, `theme/directory.js`, `theme/functions.php`, or `scripts/verify-directory-rules.mjs` changes, confirm the proof still describes the code the browser calls before updating this record.
