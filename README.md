# opencode-mcp

An MCP (Model Context Protocol) server that lets Claude Code, Codex, and other MCP clients execute [OpenCode CLI](https://opencode.ai) commands.

## What it does

Exposes OpenCode CLI as MCP tools, enabling AI assistants to run OpenCode tasks, manage sessions, and perform batch operations directly through the MCP protocol.

## Installation

### Quick start (npx)
```bash
npx @timching/opencode-mcp-server
```

### Add to Claude Code
```bash
claude mcp add opencode-cli -- npx @timching/opencode-mcp-server
```

### Install globally
```bash
npm install -g @timching/opencode-mcp-server
opencode-mcp
```

## Prerequisites

- [OpenCode CLI](https://opencode.ai) installed: `npm install -g opencode`
- Node.js >= 18.0.0

## Available Tools

| Tool | Description |
|------|-------------|
| `ask-opencode` | Execute OpenCode CLI with a prompt. Supports model selection, session management, and working directory control. |
| `batch-opencode` | Delegate multiple atomic tasks to OpenCode for batch processing. |
| `brainstorm` | Generate creative ideas using structured frameworks (divergent, convergent, SCAMPER, design-thinking, lateral). |
| `ping` | Echo a message to verify the MCP server is running. |
| `Help` | Display OpenCode CLI help information. |
| `version` | Display OpenCode CLI and MCP server version information. |
| `models` | List available OpenCode models. |
| `sessions` | List recent OpenCode sessions. |

## Configuration

### Claude Code (`~/.claude/settings.json`)
```json
{
  "mcpServers": {
    "opencode-cli": {
      "command": "npx",
      "args": ["@timching/opencode-mcp-server"],
      "env": {
        "OPENCODE_MCP_CWD": "/path/to/your/project"
      }
    }
  }
}
```

### OpenCode (`~/.config/opencode/config.json`)
```json
{
  "mcp": {
    "servers": {
      "opencode-mcp": {
        "type": "stdio",
        "command": "npx",
        "args": ["@timching/opencode-mcp-server"]
      }
    }
  }
}
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `OPENCODE_MCP_CWD` | Working directory for OpenCode CLI execution (primary) |
| `PWD` | Standard Unix working directory (fallback) |
| `INIT_CWD` | Node.js initial directory (fallback) |

## Usage Examples

### Ask OpenCode a question
```json
{
  "tool": "ask-opencode",
  "arguments": {
    "prompt": "Explain the authentication flow in @src/auth.ts",
    "model": "anthropic/claude-sonnet-4-5"
  }
}
```

### Batch refactoring
```json
{
  "tool": "batch-opencode",
  "arguments": {
    "tasks": [
      { "task": "Add JSDoc comments", "target": "@src/utils.ts", "priority": "high" },
      { "task": "Add error handling", "target": "@src/api.ts", "priority": "normal" }
    ],
    "stopOnError": false
  }
}
```

### Brainstorm with methodology
```json
{
  "tool": "brainstorm",
  "arguments": {
    "prompt": "Ways to improve API performance",
    "methodology": "scamper",
    "domain": "software",
    "ideaCount": 8,
    "includeAnalysis": true
  }
}
```

## License

MIT
