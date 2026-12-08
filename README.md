# Algarve Surf Schools

[**Open in WordPress Playground →**](https://playground.wordpress.net/?blueprint-url=https%3A%2F%2Fraw.githubusercontent.com%2Ffellyph%2Falgarve-surf-schools%2Fmain%2Fdist%2Falgarve-surf-schools.zip)

Explore six surf schools across the Algarve. Filter by area and surf level, then book a class directly with the school. The link opens a fresh WordPress site in your browser with the directory set as its homepage.

## Edit the directory

- Edit the listings, lesson descriptions, and booking links in [the homepage blocks](content/home.html).
- Edit the layout, filters, fonts, and photos in [the WordPress theme](theme/). Photo credits appear in the site footer. Font licenses are included alongside the font files.
- The [Blueprint](blueprint.json) installs the theme and creates the homepage. You can also edit the page in the block editor in your own Playground session.

## Rebuild the preview

From the repository root, run the following command using Python 3.

```sh
python3 scripts/build.py
```

Commit the updated source and [Playground bundle](dist/algarve-surf-schools.zip) together. The preview link reads the bundle from the `main` branch.

To open the same bundle locally with the Playground CLI, run the following command from the repository root.

```sh
npx @wp-playground/cli@latest server --blueprint=dist/algarve-surf-schools.zip
```
