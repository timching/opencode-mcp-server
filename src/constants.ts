export const LOG_PREFIX = '[OPENCODE-MCP]';

export const ERROR_MESSAGES = {
  TOOL_NOT_FOUND: 'not found in registry',
  NO_PROMPT_PROVIDED: 'Please provide a prompt. Use @ syntax to include files.',
  OPENCODE_NOT_FOUND: "OpenCode CLI not found - install with 'npm install -g opencode'",
  TIMEOUT: 'Operation timed out',
} as const;

export const STATUS_MESSAGES = {
  OPENCODE_EXECUTING: 'Executing OpenCode CLI command...',
  OPENCODE_RESPONSE: 'OpenCode response:',
  PROCESSING_START: 'Starting OpenCode task...',
  PROCESSING_COMPLETE: 'OpenCode task completed successfully',
} as const;

export const PROTOCOL = {
  ROLES: {
    USER: 'user',
    ASSISTANT: 'assistant',
  },
  CONTENT_TYPES: {
    TEXT: 'text',
  },
  STATUS: {
    SUCCESS: 'success',
    ERROR: 'error',
    FAILED: 'failed',
    REPORT: 'report',
  },
  NOTIFICATIONS: {
    PROGRESS: 'notifications/progress',
  },
  KEEPALIVE_INTERVAL: 25000,
} as const;

export const CLI = {
  COMMANDS: {
    OPENCODE: 'opencode',
    OPENCODE_RUN: 'run',
  },
  FLAGS: {
    MODEL: '--model',
    LOG_LEVEL: '--log-level',
    VERSION: '--version',
    HELP: '--help',
    SESSION: '--session',
    AGENT: '--agent',
    CONTINUE: '--continue',
    DIR: '--dir',
  },
  ENV_VARS: {
    OPENCODE_MCP_CWD: 'OPENCODE_MCP_CWD',
    PWD: 'PWD',
    INIT_CWD: 'INIT_CWD',
  },
} as const;

export interface ToolArguments {
  prompt?: string;
  model?: string;
  logLevel?: string;
  session?: string;
  agent?: string;
  continueSession?: boolean | string;
  workingDir?: string;
  timeout?: number;
  message?: string;

  [key: string]: string | boolean | number | string[] | Record<string, any> | undefined;
}
