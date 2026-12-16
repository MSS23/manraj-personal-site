// Serves the finished production build on 127.0.0.1 in gate mode (no live figures).
// Shared by the gate smoke and the verify-manraj-site skill.
import { spawn } from "node:child_process";
import { createServer } from "node:net";

export async function freePort() {
  return new Promise((resolve, reject) => {
    const s = createServer().once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

export function startServer(port, options) {
  return spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
    ...options,
    env: { ...process.env, GATE_SMOKE: "1" },
  });
}

export const isRunning = (server) => server.exitCode === null && server.signalCode === null;

/** Wait up to 30s for the home page to answer 200. */
export async function waitUntilUp(base, server) {
  const deadline = Date.now() + 30_000;
  while (!(await fetch(base).then((r) => r.ok, () => false))) {
    if (!isRunning(server) || Date.now() > deadline) throw new Error("next start did not come up");
    await new Promise((r) => setTimeout(r, 250));
  }
}
