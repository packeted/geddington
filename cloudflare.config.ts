import { defineConfig, triggers } from "cf/config";

// A plain static site: `npm run build` fills dist/, `npm run deploy` uploads it.
// Routes answer before the DNS records' own addresses are ever contacted, so the
// records for these two names only need to exist and be proxied.
export default defineConfig({
  worker: {
    name: "northamptonshire",
    compatibilityDate: "2026-12-26",
    triggers: [
      triggers.fetch({ pattern: "northamptonshire.org/*", zone: "northamptonshire.org" }),
      triggers.fetch({ pattern: "www.northamptonshire.org/*", zone: "northamptonshire.org" }),
    ],
    // Only the domain serves the site; the spare workers.dev address is switched off.
    workersDev: false,
  },
});
