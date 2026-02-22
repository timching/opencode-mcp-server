import { z } from 'zod';
import { UnifiedTool } from './registry.js';
import { executeOpencode } from '../utils/opencodeExecutor.js';
import { formatOpenCodeResponseForMCP } from '../utils/outputParser.js';
import { ERROR_MESSAGES } from '../constants.js';

const askOpencodeArgsSchema = z.object({
  prompt: z
    .string()
    .min(1)
    .describe("Task or question. Use @ to include files (e.g., '@src/app.ts explain')."),
  model: z.string().optional().describe('Model to use (e.g., anthropic/claude-sonnet-4-5)'),
  logLevel: z
    .enum(['debug', 'info', 'warn', 'error'])
    .optional()
    .describe('Log level: debug, info, warn, error'),
  session: z.string().optional().describe('Session ID to use or resume'),
  agent: z.string().optional().describe('Agent to use for this task'),
  continueSession: z
    .boolean()
    .optional()
    .describe('Continue the most recent session'),
  workingDir: z.string().optional().describe('Working directory for execution'),
  timeout: z.number().optional().describe('Maximum execution time in milliseconds'),
});

export const askOpencodeTool: UnifiedTool = {
  name: 'ask-opencode',
  description:
    'Execute OpenCode CLI with a prompt. Supports model selection, session management, and working directory control.',
  zodSchema: askOpencodeArgsSchema,
  prompt: {
    description: 'Execute OpenCode CLI with a task or question',
  },
  category: 'opencode',
  execute: async (args, onProgress) => {
    const { prompt, model, logLevel, session, agent, continueSession, workingDir, timeout } = args;

    if (!prompt?.trim()) {
      throw new Error(ERROR_MESSAGES.NO_PROMPT_PROVIDED);
    }

    try {
      const result = await executeOpencode(
        prompt as string,
        {
          model: model as string | undefined,
          logLevel: logLevel as string | undefined,
          session: session as string | undefined,
          agent: agent as string | undefined,
          continueSession: Boolean(continueSession),
          workingDir: workingDir as string | undefined,
          timeoutMs: timeout as number | undefined,
        },
        onProgress
      );

      return formatOpenCodeResponseForMCP(result);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);

      if (errorMessage.includes('not found') || errorMessage.includes('command not found')) {
        return `❌ **OpenCode CLI Not Found**: ${ERROR_MESSAGES.OPENCODE_NOT_FOUND}

**Quick Fix:**
\`\`\`bash
npm install -g opencode
\`\`\`

**Verification:** Run \`opencode --version\` to confirm installation.`;
      }

      if (errorMessage.includes('authentication') || errorMessage.includes('unauthorized')) {
        return `❌ **Authentication Failed**: Check your API key configuration.

**Setup:**
\`\`\`bash
export ANTHROPIC_API_KEY=your-key
\`\`\``;
      }

      if (errorMessage.includes('quota') || errorMessage.includes('rate limit')) {
        return `❌ **Usage Limit Reached**: Rate limit exceeded. Please wait and try again.`;
      }

      if (errorMessage.includes('timeout')) {
        return `❌ **Request Timeout**: Operation took longer than expected.

**Solutions:**
1. Increase timeout: Add \`timeout: 300000\` (5 minutes)
2. Simplify request: Break complex queries into smaller parts`;
      }

      return `❌ **OpenCode Execution Error**: ${errorMessage}

**Debug Steps:**
1. Verify OpenCode CLI: \`opencode --version\`
2. Check authentication configuration
3. Try a simpler query first`;
    }
  },
};
