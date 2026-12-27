# Geddington through time

See it at [northamptonshire.org](https://northamptonshire.org).

A village in Northamptonshire to walk around in 1290, 1294, 1944 and 2026, with guided sequences showing how the Eleanor Cross and the bridge were built, and Boughton House and its park to the south as a fifth place. Plain ES modules and three.js; no framework.

It was created using Anthropic's Opus 5.6. Suggestions and contributions are welcome: open an issue, or send a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) says how.

## Run it here

```sh
npm install
npm run build     # packs site/ into dist/ (also makes the compressed data files the page loads)
npm start         # http://localhost:8135/
```

## Publish

Cloudflare Workers Builds watches this repository. Every change to `main` is built with `npm run build` and deployed with `npm run deploy`. Other branches and pull requests are not built there: preview builds are off, because anyone can send a pull request to a public repository. To see a change before it is merged, run it on your own computer as above.

northants.com, www.northants.com and northants.org redirect to northamptonshire.org. Those rules live in Cloudflare, under each domain's Redirect Rules.

The Worker's name and domain are in `cloudflare.config.ts`.

## What is where

- `site/` the page, its code (`js/`), surfaces (`tex/`) and packed models (`data/`)
- `tools/` scripts that made the data from the sources, and `pack.mjs`, which builds `dist/`

Raw downloads, reference pictures and test output are not in the repository. Every source and its licence is listed on the page itself, under About (`site/js/about.js`).

## Licence

The code is under the [MIT licence](LICENSE). The map data, people, animals and surfaces came from others and keep their own licences: see [THIRD_PARTY.md](THIRD_PARTY.md).
