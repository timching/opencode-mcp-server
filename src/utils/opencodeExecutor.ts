import { executeCommandDetailed, RetryOptions } from './commandExecutor.js';
import { Logger } from './logger.js';
import { CLI } from '../constants.js';
import { resolveWorkingDirectory } from './workingDirResolver.js';

export interface OpenCodeExecOptions {
  readonly model?: string;
  readonly logLevel?: string;
  readonly session?: string;
  readonly agent?: string;
  readonly continueSession?: boolean;
  readonly workingDir?: string;
  readonly timeoutMs?: number;
  readonly maxOutputBytes?: number;
  readonly retry?: RetryOptions;
}

/**
 * Build args for 'opencode run'. All flags go AFTER the 'run' subcommand.
 * Working directory uses --dir flag (not cwd).
 */
function buildRunArgs(prompt: string, options?: OpenCodeExecOptions): string[] {
  const args: string[] = [CLI.COMMANDS.OPENCODE_RUN];

  if (options?.model) {
    args.push(CLI.FLAGS.MODEL, options.model);
  }

  if (options?.logLevel) {
    args.push(CLI.FLAGS.LOG_LEVEL, options.logLevel);
  }

  if (options?.session) {
    args.push(CLI.FLAGS.SESSION, options.session);
  }

  if (options?.agent) {
    args.push(CLI.FLAGS.AGENT, options.agent);
  }

  if (options?.continueSession) {
    args.push(CLI.FLAGS.CONTINUE);
  }

  const resolvedWorkingDir = resolveWorkingDirectory({
    workingDir: options?.workingDir,
    prompt,
  });

  if (resolvedWorkingDir) {
    args.push(CLI.FLAGS.DIR, resolvedWorkingDir);
    Logger.debug(`Resolved working directory: ${resolvedWorkingDir}`);
  }

  // Prompt goes last as positional argument
  args.push(prompt);

  return args;
}

/**
 * Execute OpenCode CLI in non-interactive mode using 'opencode run "prompt"'
 */
export async function executeOpencodeCLI(
  prompt: string,
  options?: OpenCodeExecOptions,
  onProgress?: (newOutput: string) => void
): Promise<string> {
  const args = buildRunArgs(prompt, options);

  try {
    const result = await executeCommandDetailed(CLI.COMMANDS.OPENCODE, args, {
      onProgress,
      timeoutMs: options?.timeoutMs,
      maxOutputBytes: options?.maxOutputBytes,
      retry: options?.retry,
    });

    if (!result.ok) {
      if (result.partialStdout && result.partialStdout.length > 1000) {
        Logger.warn('Command failed but partial output available, attempting to use it');
        return result.partialStdout;
      }

      const errorMessage = result.stderr || 'Unknown error';
      throw new Error(
        result.timedOut
          ? `OpenCode CLI timed out after ${options?.timeoutMs || 600000}ms`
          : `OpenCode CLI failed with exit code ${result.code}: ${errorMessage}`
      );
    }

    return result.stdout;
  } catch (error) {
    Logger.error('OpenCode CLI execution failed:', error);
    throw error;
  }
}

/**
 * High-level executeOpencode function with comprehensive options support
 */
export async function executeOpencode(
  prompt: string,
  options?: OpenCodeExecOptions,
  onProgress?: (newOutput: string) => void
): Promise<string> {
  const args = buildRunArgs(prompt, options);

  try {
    const timeoutMs = options?.timeoutMs || 600000;

    const result = await executeCommandDetailed(CLI.COMMANDS.OPENCODE, args, {
      onProgress,
      timeoutMs,
      maxOutputBytes: options?.maxOutputBytes,
      retry: options?.retry,
    });

    if (!result.ok) {
      const errorMessage = result.stderr || 'Unknown error';

      if (errorMessage.includes('command not found') || errorMessage.includes('not found')) {
        throw new Error("OpenCode CLI not found. Install with: npm install -g opencode");
      }

      if (errorMessage.includes('authentication') || errorMessage.includes('unauthorized')) {
        throw new Error('Authentication failed. Check your API key configuration');
      }

      if (errorMessage.includes('quota') || errorMessage.includes('rate limit')) {
        throw new Error('Rate limit exceeded. Please wait and try again');
      }

      throw new Error(`OpenCode CLI failed: ${errorMessage}`);
    }

    Logger.opencodeResponse(result.stdout);
    return result.stdout;
  } catch (error) {
    Logger.error('OpenCode execution failed:', error);
    throw error;
  }
}
