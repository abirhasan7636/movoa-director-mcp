import test from "node:test";
import assert from "node:assert/strict";
import { composeAudioShot, planStoryboardPacing, handleJsonRpc, callRemoteMcp } from "../src/server.mjs";

test("composeAudioShot builds 4-layer prompt with continuity", () => {
  const r = composeAudioShot({ subject: "A jazz pianist playing in a rainy alley", camera: "35mm slow push-in", audio: "warm acoustic piano and rain on cobblestones", durationSec: 8 });
  assert.match(r.prompt, /\[SUBJECT\] A jazz pianist/);
  assert.match(r.prompt, /\[AUDIO\] warm acoustic piano/);
  assert.equal(r.durationSec, 8);
});

test("planStoryboardPacing computes shots and multi-take counts", () => {
  const p = planStoryboardPacing({ totalDurationSec: 48, shotDurationSec: 6, takesPerShot: 5 });
  assert.equal(p.shotCount, 8);
  assert.equal(p.totalTakes, 40);
  assert.equal(p.extraCostOnTenthTakePaidPlan, 0);
});

test("handleJsonRpc serves initialize, tools/list, and tools/call", async () => {
  const init = await handleJsonRpc({ id: 1, method: "initialize" });
  assert.equal(init.result.serverInfo.name, "movoa-director-mcp");
  const list = await handleJsonRpc({ id: 2, method: "tools/list" });
  assert.equal(list.result.tools.length, 3);
  const call = await handleJsonRpc({ id: 3, method: "tools/call", params: { name: "plan_storyboard_pacing", arguments: { totalDurationSec: 30, shotDurationSec: 5, takesPerShot: 4 } } });
  const parsed = JSON.parse(call.result.content[0].text);
  assert.equal(parsed.shotCount, 6);
});

test("live Streamable HTTP MCP handshake against https://movoa.ai/api/mcp", async () => {
  const res = await callRemoteMcp("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "movoa-director-test", version: "1.0.0" } });
  assert.equal(res.status, 200);
  assert.ok(res.ok);
});
