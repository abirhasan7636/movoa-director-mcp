# movoa-director-mcp

Unlimited AI video generator with sound: on paid plans the tenth take of a shot costs what the first did, and your first clip is free to make right now.

Zero-dependency Node 20+ **stdio MCP server**, **CLI**, **Claude Code plugin**, **Gemini CLI extension**, and **Agent Skill** for planning multi-shot AI video storyboards with synchronized sound and connecting coding agents to Movoa's native Streamable HTTP MCP endpoint (`https://movoa.ai/api/mcp`).

## Quick Start

### 1. Run the stdio MCP server (Node 20+, zero dependencies)
```bash
git clone https://github.com/abirhasan7636/movoa-director-mcp.git
cd movoa-director-mcp
npm test
node bin/movoa-director-mcp.mjs
```

### 2. CLI Commands
```bash
node bin/movoa-director-mcp.mjs shot "A lighthouse keeper lighting a brass lamp in a storm"
node bin/movoa-director-mcp.mjs plan 48 6 5
node bin/movoa-director-mcp.mjs probe
```

### 3. Direct Remote Streamable HTTP MCP Config
```json
{
  "mcpServers": {
    "movoa": {
      "url": "https://movoa.ai/api/mcp"
    }
  }
}
```

### 4. Install as Agent Skill
```bash
npx skills add abirhasan7636/movoa-director-mcp --skill movoa-director
```

## Provided MCP Tools
- `compose_audio_shot` — generates structured 4-layer visual + synchronized audio prompts.
- `plan_storyboard_pacing` — maps total runtime, shot count, beat structure, and multi-take iterations.
- `inspect_movoa_remote_mcp` — runs live MCP `initialize` or `tools/list` against `https://movoa.ai/api/mcp`.

## Official Links
- Home: https://movoa.ai/
- Pricing: https://movoa.ai/pricing
- Streamable HTTP MCP: https://movoa.ai/api/mcp
- Documentation index: https://movoa.ai/llms.txt
- Interactive Workbench: https://movoa-video-studio.stormkit.dev/
- Python SDK: https://github.com/abirhasan7636/movoa-video-sdk-py
- Multilingual: https://movoa.ai/es/video · https://movoa.ai/fr/video/text-to-video · https://movoa.ai/pt/pricing · https://movoa.ai/ru/pricing · https://movoa.ai/ja/video/photo-to-video
