import assert from "node:assert/strict";
import { test } from "node:test";
import { liveStats } from "../src/lib/live.ts";

test("GATE_SMOKE returns fallback figures without any request, even with keys set", async (t) => {
  const saved = { ...process.env };
  t.after(() => { process.env = saved; });
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json({ total_count: 7 }));
  Object.assign(process.env, { CLERK_SECRET_KEY_VGC: "x", CLERK_SECRET_KEY_DRAFT: "x", GATE_SMOKE: "1" });
  const live = await liveStats();
  assert.equal(fetchMock.mock.callCount(), 0);
  assert.ok(live.vgcUsers > 7 && live.draftUsers > 7);

  delete process.env.GATE_SMOKE;
  assert.equal((await liveStats()).draftUsers, 7);
  assert.ok(fetchMock.mock.callCount() > 0);
});
