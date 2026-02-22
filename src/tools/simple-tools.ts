import { z } from 'zod';
import { UnifiedTool } from './registry.js';
import { executeCommand } from '../utils/commandExecutor.js';

const pingArgsSchema = z.object({
  prompt: z.string().default('').describe('Message to echo'),
});

export const pingTool: UnifiedTool = {
  name: 'ping',
  description: 'Echo a message to verify the MCP server is running',
  zodSchema: pingArgsSchema,
  prompt: {
    description: 'Echo test message to verify connectivity.',
  },
  category: 'simple',
  execute: async (args, _onProgress) => {
    const message = args.prompt || args.message || 'Pong!';
    return message as string;
  },
};

const helpArgsSchema = z.object({});

export const helpTool: UnifiedTool = {
  name: 'Help',
  description: 'Display OpenCode CLI help information',
  zodSchema: helpArgsSchema,
  prompt: {
    description: 'Display OpenCode CLI help information',
  },
  category: 'simple',
  execute: async (_args, onProgress) => {
    return executeCommand('opencode', ['--help'], onProgress);
  },
};

const versionArgsSchema = z.object({});

export const versionTool: UnifiedTool = {
  name: 'version',
  description: 'Display OpenCode CLI and MCP server version information',
  zodSchema: versionArgsSchema,
  prompt: {
    description: 'Get version information for OpenCode CLI and MCP server',
  },
  category: 'simple',
  execute: async (_args, onProgress) => {
    try {
      const opencodeVersion = await executeCommand('opencode', ['--version'], onProgress);
      const nodeVersion = process.version;
      const platform = process.platform;

      return `**System Information:**
- OpenCode CLI: ${opencodeVersion.trim()}
- Node.js: ${nodeVersion}
- Platform: ${platform}
- MCP Server: @timching/opencode-mcp-server v1.0.0`;
    } catch {
      return `**System Information:**
- OpenCode CLI: Not installed or not accessible
- Node.js: ${process.version}
- Platform: ${process.platform}
- MCP Server: @timching/opencode-mcp-server v1.0.0

*Note: Install OpenCode CLI with: npm install -g opencode*`;
    }
  },
};

const modelsArgsSchema = z.object({});

export const modelsTool: UnifiedTool = {
  name: 'models',
  description: 'List available OpenCode models',
  zodSchema: modelsArgsSchema,
  prompt: {
    description: 'List all available models for OpenCode CLI',
  },
  category: 'simple',
  execute: async (_args, onProgress) => {
    try {
      return await executeCommand('opencode', ['models'], onProgress);
    } catch {
      return `Could not retrieve models list. Ensure OpenCode CLI is installed and configured.

Common models:
- anthropic/claude-sonnet-4-5
- anthropic/claude-opus-4-5
- openai/gpt-4o`;
    }
  },
};

const sessionsArgsSchema = z.object({});

export const sessionsTool: UnifiedTool = {
  name: 'sessions',
  description: 'List recent OpenCode sessions',
  zodSchema: sessionsArgsSchema,
  prompt: {
    description: 'List recent OpenCode CLI sessions',
  },
  category: 'simple',
  execute: async (_args, onProgress) => {
    try {
      return await executeCommand('opencode', ['session', 'list'], onProgress);
    } catch {
      return `Could not retrieve sessions list. Ensure OpenCode CLI is installed and configured.`;
    }
  },
};
