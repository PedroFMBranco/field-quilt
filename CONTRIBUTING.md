# Contributing

Thanks for helping. This is a small project with one maintainer, so focused changes are the easiest to review.

## Reporting a bug

Open an issue with your browser, your device and what you expected to see. If it is about a place, press **Copy link** and paste the link: it reopens the same square. A link to your own street shows where you live, so pick another place if you can.

If an outline is missing, merged or wrong, that is the model, not this page. The predictions are made by [Fields of The World](https://fieldsofthe.world/), and problems with them belong in [their catalog repository](https://github.com/fieldsoftheworld/ftw-global-data-catalog).

## Pull requests

1. For anything bigger than a small fix, open an issue first so we can agree on the approach.
2. Run the app with `python3 -m http.server -d docs`. There is nothing to install or build.
3. Keep the pull request to one change. Try it on a wide window and on a phone-sized one.
4. If you change `docs/fields.js` or `docs/utm.js`, try `#41.4,-8.65,5,size` (1,036 fields), `#51.05,6,5,size` (a square over two UTM zones, 1,162 fields) and `#0,-30,5,size` (nothing there). `scripts/places_test.mjs` runs a list of places in a headless browser.
5. If you change the rows, try the Kansas example (a few very large shapes).
6. The movement is written twice: `between()` in `docs/shapes.js` and the shader in `docs/draw.js`. Keep them the same.
7. Write each commit subject as `type(scope): summary`, for example `fix: keep the count after a resize`.

By contributing, you agree that your work is released under this repository's license (MIT, see [LICENSE](LICENSE)).
