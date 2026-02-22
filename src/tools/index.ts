// Tool Registry Index - Registers all tools
import { toolRegistry } from './registry.js';
import { askOpencodeTool } from './ask-opencode.tool.js';
import { batchOpencodeTool } from './batch-opencode.tool.js';
import { pingTool, helpTool, versionTool, modelsTool, sessionsTool } from './simple-tools.js';
import { brainstormTool } from './brainstorm.tool.js';

toolRegistry.push(
  askOpencodeTool,
  batchOpencodeTool,
  pingTool,
  helpTool,
  versionTool,
  modelsTool,
  sessionsTool,
  brainstormTool
);

export * from './registry.js';
