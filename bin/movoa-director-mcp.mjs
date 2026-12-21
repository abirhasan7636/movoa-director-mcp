#!/usr/bin/env node
import readline from "node:readline";
import { composeAudioShot, planStoryboardPacing, callRemoteMcp, handleJsonRpc } from "../src/server.mjs";

const args = process.argv.slice(2);
if (args[0] === "probe") {
  const res = await callRemoteMcp("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "movoa-director-cli", version: "1.0.0" } });
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.ok ? 0 : 1);
}
if (args[0] === "shot") {
  console.log(JSON.stringify(composeAudioShot({ subject: args.slice(1).join(" ") || "A cinematographer adjusting a 50mm lens at dusk" }), null, 2));
  process.exit(0);
}
if (args[0] === "plan") {
  console.log(JSON.stringify(planStoryboardPacing({ totalDurationSec: Number(args[1] || 45), shotDurationSec: Number(args[2] || 6), takesPerShot: Number(args[3] || 5) }), null, 2));
  process.exit(0);
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const req = JSON.parse(trimmed);
    const resp = await handleJsonRpc(req);
    if (resp) process.stdout.write(JSON.stringify(resp) + "\n");
  } catch (e) {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: String(e.message || e) } }) + "\n");
  }
});
