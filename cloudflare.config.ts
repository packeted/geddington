import { defineConfig } from "cf/config";

// A plain static site: `npm run build` fills dist/, `npm run deploy` uploads it.
// Cloudflare looks after the DNS record and certificate for the name in `domains`.
// northamptonshire.org and www redirect there by a rule kept in Cloudflare.
export default defineConfig({
  worker: {
    name: "northamptonshire",
    compatibilityDate: "2026-12-26",
    domains: ["geddington.northamptonshire.org"],
    // Only that name serves the site; the spare workers.dev address is switched off.
    workersDev: false,
  },
});
