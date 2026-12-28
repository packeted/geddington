# Geddington through time

See it at https://northamptonshire.org/geddington/

> **Work has moved.** Since 28 December 2026 Geddington has been developed together with the other [historical and virtual worlds of Northamptonshire](https://northamptonshire.org/), in a repository of their own. This copy stays here so that anyone can read and reuse the code. Changes made here no longer reach the website by themselves. Corrections and suggestions are still welcome as issues.

A village in Northamptonshire to walk around in 1290, 1294, 1944 and 2026, with guided sequences showing how the Eleanor Cross and the bridge were built, and Boughton House and its park to the south as a fifth place, with rooms you can walk into and guided films: a flight over the grounds in a wartime B-17, the gardens as they were in 1712, how the house grew, and a tour of the rooms. Plain ES modules and three.js; no framework.

It was created using Anthropic's Opus 5.6. Suggestions and contributions are welcome: open an issue, or send a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) says how.

## Run it here

```sh
npm install
npm run build     # packs site/ into dist/ (also makes the compressed data files the page loads)
npm start         # http://localhost:8135/
```

## Publish

This repository no longer publishes the website. `cloudflare.config.ts` is kept as an example of the settings it used.

## What is where

- `site/` the page, its code (`js/`), surfaces (`tex/`) and packed models (`data/`)
- `tools/` scripts that made the data from the sources, and `pack.mjs`, which builds `dist/`
- `tools/art.mjs` puts together the pictures, carpets and painted stone for the rooms at Boughton (`tools/art/`). The old paintings are public domain files from Wikimedia Commons, listed on the About page; it looks for them in `ref/pd/`, which is not in the repository, and draws a simple stand-in for any it can’t find
- `tools/cover.mjs` takes the still pictures in `site/cover/` that stand behind the title until the village has loaded. Run it again after changing the middle of the village, the sky or the title's camera
- `tools/phone.mjs` opens the page as a phone would, with touches, and takes pictures. Please try a change on a small screen as well as a large one

Raw downloads, reference pictures and test output are not in the repository. Every source and its licence is listed on the page itself, under About (`site/js/about.js`).

## Licence

The code is under the [MIT licence](LICENSE). The map data, people, animals and surfaces came from others and keep their own licences: see [THIRD_PARTY.md](THIRD_PARTY.md).
