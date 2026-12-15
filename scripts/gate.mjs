// `npm run check`: ci:local then the browser smoke, all in gate mode.
// GATE_SMOKE makes src/lib/live.ts use its fallback figures, so neither the build nor the server calls Clerk.
import { execSync } from "node:child_process";

process.env.GATE_SMOKE = "1";
try {
  execSync("npm run ci:local", { stdio: "inherit" });
} catch {
  process.exit(1); // the failing step has already printed its error
}
await import("./smoke.mjs");
