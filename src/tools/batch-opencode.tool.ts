import { z } from 'zod';
import { UnifiedTool } from './registry.js';
import { executeOpencode } from '../utils/opencodeExecutor.js';

const batchTaskSchema = z.object({
  task: z.string().describe('Atomic task description'),
  target: z.string().optional().describe('Target files/directories (use @ syntax)'),
  priority: z.enum(['high', 'normal', 'low']).default('normal').describe('Task priority'),
});

const batchOpencodeArgsSchema = z.object({
  tasks: z.array(batchTaskSchema).min(1).describe('Array of atomic tasks to delegate to OpenCode'),
  model: z.string().optional().describe('Model to use (e.g., anthropic/claude-sonnet-4-5)'),
  parallel: z.boolean().default(false).describe('Execute tasks in parallel (experimental)'),
  stopOnError: z.boolean().default(true).describe('Stop execution if any task fails'),
  timeout: z.number().optional().describe('Maximum execution time per task in milliseconds'),
  workingDir: z.string().optional().describe('Working directory for execution'),
  session: z.string().optional().describe('Session ID to use or resume'),
  agent: z.string().optional().describe('Agent to use for all tasks'),
});

export const batchOpencodeTool: UnifiedTool = {
  name: 'batch-opencode',
  description:
    'Delegate multiple atomic tasks to OpenCode for batch processing. Ideal for repetitive operations, mass refactoring, and automated code transformations.',
  zodSchema: batchOpencodeArgsSchema,
  prompt: {
    description: 'Execute multiple atomic OpenCode tasks in batch mode for efficient automation',
  },
  category: 'opencode',
  execute: async (args, onProgress) => {
    const { tasks, model, parallel: _parallel, stopOnError, timeout, workingDir, session, agent } =
      args;
    const taskList = tasks as Array<{
      task: string;
      target?: string;
      priority: string;
    }>;

    if (!taskList || taskList.length === 0) {
      throw new Error('No tasks provided for batch execution');
    }

    const results: Array<{
      task: string;
      status: 'success' | 'failed' | 'skipped';
      output?: string;
      error?: string;
    }> = [];
    let failedCount = 0;
    let successCount = 0;

    // Sort tasks by priority
    const sortedTasks = [...taskList].sort((a, b) => {
      const priorityOrder = { high: 0, normal: 1, low: 2 };
      return (
        priorityOrder[a.priority as keyof typeof priorityOrder] -
        priorityOrder[b.priority as keyof typeof priorityOrder]
      );
    });

    onProgress?.(`🚀 Starting batch execution of ${sortedTasks.length} tasks...`);

    for (let i = 0; i < sortedTasks.length; i++) {
      const task = sortedTasks[i];
      const taskPrompt = task.target ? `${task.task} in ${task.target}` : task.task;

      onProgress?.(`\n[${i + 1}/${sortedTasks.length}] Executing: ${taskPrompt}`);

      if (stopOnError && failedCount > 0) {
        results.push({
          task: taskPrompt,
          status: 'skipped',
          error: 'Skipped due to previous failure',
        });
        continue;
      }

      try {
        const result = await executeOpencode(
          taskPrompt,
          {
            model: model as string | undefined,
            workingDir: workingDir as string | undefined,
            timeoutMs: timeout as number | undefined,
            session: session as string | undefined,
            agent: agent as string | undefined,
          },
          undefined
        );

        results.push({
          task: taskPrompt,
          status: 'success',
          output: result.substring(0, 500),
        });
        successCount++;

        onProgress?.(`✅ Completed: ${task.task}`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        results.push({
          task: taskPrompt,
          status: 'failed',
          error: errorMessage,
        });
        failedCount++;

        onProgress?.(`❌ Failed: ${task.task} - ${errorMessage}`);
      }
    }

    let report = `\n📊 **Batch Execution Summary**\n`;
    report += `\n- Total tasks: ${sortedTasks.length}`;
    report += `\n- Successful: ${successCount} ✅`;
    report += `\n- Failed: ${failedCount} ❌`;
    report += `\n- Skipped: ${sortedTasks.length - successCount - failedCount} ⏭️`;

    report += `\n\n**Task Results:**\n`;
    for (const result of results) {
      const icon = result.status === 'success' ? '✅' : result.status === 'failed' ? '❌' : '⏭️';
      report += `\n${icon} **${result.task}**`;
      if (result.status === 'success' && result.output) {
        report += `\n   Output: ${result.output.substring(0, 100)}...`;
      } else if (result.error) {
        report += `\n   Error: ${result.error}`;
      }
    }

    if (failedCount === sortedTasks.length) {
      throw new Error(`All ${failedCount} tasks failed. See report above for details.`);
    }

    return report;
  },
};
