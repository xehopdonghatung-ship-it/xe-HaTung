// Builds and CI provide credentials. No account identifiers are committed.
import { readFileSync } from "node:fs";
const {
  CLOUDFLARE_API_TOKEN: token,
  CLOUDFLARE_ACCOUNT_ID: account,
  D1_DATABASE_ID: db,
} = process.env;
if (!token || !/^[a-f0-9]{32}$/.test(account) || !/^[a-f0-9-]{36}$/.test(db))
  throw Error("Missing Cloudflare deployment configuration");
const body = new FormData();
body.set(
  "metadata",
  JSON.stringify({
    main_module: "worker.mjs",
    compatibility_date: "2026-12-12",
    compatibility_flags: ["global_fetch_strictly_public"],
    bindings: [{ type: "d1", name: "DB", id: db }],
    keep_bindings: ["secret_text"],
    observability: {
      enabled: true,
      head_sampling_rate: 0.1,
      traces: { enabled: false },
    },
  }),
);
body.set(
  "worker.mjs",
  new Blob([readFileSync("dist/worker.mjs")], {
    type: "application/javascript+module",
  }),
  "worker.mjs",
);
const r = await fetch(
  "https://api.cloudflare.com/client/v4/accounts/" +
    account +
    "/workers/scripts/xe-hatung",
  { method: "PUT", headers: { Authorization: "Bearer " + token }, body },
);
if (!r.ok || !(await r.json()).success)
  throw Error("Worker upload failed (" + r.status + ")");
console.log("Worker xe-hatung deployed");
