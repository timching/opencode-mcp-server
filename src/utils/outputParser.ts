import { Logger } from './logger.js';

export interface OpenCodeOutput {
  response: string;
  rawOutput: string;
}

export function parseOpenCodeOutput(rawOutput: string): OpenCodeOutput {
  // OpenCode output is typically plain text - return as-is
  const response = rawOutput.trim() || rawOutput;

  const output: OpenCodeOutput = {
    response,
    rawOutput,
  };

  Logger.opencodeResponse(response);
  return output;
}

export function formatOpenCodeResponse(output: OpenCodeOutput): string {
  return output.response;
}

export function formatOpenCodeResponseForMCP(result: string): string {
  try {
    const parsed = parseOpenCodeOutput(result);
    return formatOpenCodeResponse(parsed);
  } catch {
    return result;
  }
}

export function extractCodeBlocks(text: string): string[] {
  const codeBlockRegex = /```[\s\S]*?```/g;
  const matches = text.match(codeBlockRegex);
  return matches || [];
}

export function isErrorResponse(output: OpenCodeOutput | string): boolean {
  const errorKeywords = [
    'error',
    'failed',
    'unable',
    'cannot',
    'authentication',
    'permission denied',
    'rate limit',
    'quota exceeded',
  ];

  const responseText =
    typeof output === 'string' ? output.toLowerCase() : output.response.toLowerCase();

  return errorKeywords.some(keyword => responseText.includes(keyword));
}
