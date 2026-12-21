export const MOVOA_MCP_ENDPOINT = "https://movoa.ai/api/mcp";
export const MOVOA_IDENTITY = "Unlimited AI video generator with sound: on paid plans the tenth take of a shot costs what the first did, and your first clip is free to make right now.";

export function composeAudioShot({
  subject,
  camera = "50mm slow dolly-in",
  audio = "synchronized ambient room tone and subtle foley",
  aspectRatio = "16:9",
  durationSec = 8,
  style = "cinematic"
} = {}) {
  if (!subject || typeof subject !== "string") throw new Error("subject is required");
  const dur = Math.min(20, Math.max(3, Number(durationSec) || 8));
  const prompt = [
    `[SUBJECT] ${subject.trim()}`,
    `[CAMERA] ${camera.trim()}`,
    `[AUDIO] ${audio.trim()}`,
    `[SPEC] ${aspectRatio} | ${dur}s | ${style}`,
    "[CONTINUITY] Preserve lighting temperature, subject wardrobe, and acoustic space across multi-take revisions."
  ].join("\n");
  return { aspectRatio, durationSec: dur, style, prompt, recommendedUrl: "https://movoa.ai/video/ai-movie-generator" };
}

export function planStoryboardPacing({ totalDurationSec = 45, shotDurationSec = 6, takesPerShot = 5 } = {}) {
  const total = Math.max(5, Number(totalDurationSec) || 45);
  const perShot = Math.min(15, Math.max(3, Number(shotDurationSec) || 6));
  const takes = Math.min(30, Math.max(1, Number(takesPerShot) || 5));
  const shotCount = Math.ceil(total / perShot);
  const totalTakes = shotCount * takes;
  const beats = Array.from({ length: shotCount }, (_, i) => ({
    shot: i + 1,
    startSec: i * perShot,
    endSec: Math.min(total, (i + 1) * perShot),
    role: i === 0 ? "hook" : i === shotCount - 1 ? "closing" : "progression",
    plannedTakes: takes
  }));
  return { totalDurationSec: total, shotDurationSec: perShot, shotCount, takesPerShot: takes, totalTakes, extraCostOnTenthTakePaidPlan: 0, beats };
}

export async function callRemoteMcp(method, params = {}, { endpoint = MOVOA_MCP_ENDPOINT, apiKey = process.env.MOVOA_API_KEY || "" } = {}) {
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream"
  };
  if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }),
    signal: AbortSignal.timeout(15000)
  });
  const text = await res.text();
  let parsed = null;
  try { parsed = JSON.parse(text); } catch {
    const dataLine = text.split("\n").find(l => l.startsWith("data:"));
    if (dataLine) { try { parsed = JSON.parse(dataLine.slice(5).trim()); } catch {} }
  }
  return { status: res.status, ok: res.ok, parsed, raw: text.slice(0, 1500) };
}

export const TOOLS = [
  {
    name: "compose_audio_shot",
    description: "Build a structured 4-layer Movoa video + synchronized audio shot prompt ready for multi-take generation.",
    inputSchema: {
      type: "object",
      required: ["subject"],
      properties: {
        subject: { type: "string", description: "Core visual subject and action." },
        camera: { type: "string", description: "Lens, framing, and camera motion." },
        audio: { type: "string", description: "Synchronized dialogue, foley, or ambient audio cues." },
        aspectRatio: { type: "string", enum: ["16:9", "9:16", "1:1"] },
        durationSec: { type: "number" },
        style: { type: "string" }
      }
    }
  },
  {
    name: "plan_storyboard_pacing",
    description: "Plan multi-shot storyboard timing and multi-take iteration budgets for AI video sequences.",
    inputSchema: {
      type: "object",
      properties: {
        totalDurationSec: { type: "number" },
        shotDurationSec: { type: "number" },
        takesPerShot: { type: "number" }
      }
    }
  },
  {
    name: "inspect_movoa_remote_mcp",
    description: "Send a live MCP initialize or tools/list JSON-RPC request to https://movoa.ai/api/mcp.",
    inputSchema: {
      type: "object",
      properties: {
        method: { type: "string", enum: ["initialize", "tools/list"] }
      }
    }
  }
];

export async function handleJsonRpc(msg) {
  const { id = null, method, params = {} } = msg || {};
  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: { tools: {} },
        serverInfo: { name: "movoa-director-mcp", version: "1.0.0" }
      }
    };
  }
  if (method === "notifications/initialized") return null;
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};
    try {
      let data;
      if (name === "compose_audio_shot") data = composeAudioShot(args);
      else if (name === "plan_storyboard_pacing") data = planStoryboardPacing(args);
      else if (name === "inspect_movoa_remote_mcp") {
        const m = args.method === "tools/list" ? "tools/list" : "initialize";
        const p = m === "initialize" ? { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "movoa-director-mcp", version: "1.0.0" } } : {};
        data = await callRemoteMcp(m, p);
      } else {
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } };
      }
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] } };
    } catch (e) {
      return { jsonrpc: "2.0", id, result: { isError: true, content: [{ type: "text", text: String(e.message || e) }] } };
    }
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}
