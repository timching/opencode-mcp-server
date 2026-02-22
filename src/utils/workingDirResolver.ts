import { existsSync, statSync } from 'fs';
import { dirname, resolve, isAbsolute } from 'path';
import { Logger } from './logger.js';

const PROJECT_MARKERS = [
  'package.json',
  '.git',
  'pyproject.toml',
  'Cargo.toml',
  'go.mod',
  'pom.xml',
  'build.gradle',
  'composer.json',
] as const;

const MAX_WALK_UP_LEVELS = 10;

export function findProjectRoot(startPath: string): string {
  try {
    let currentDir = ensureDirectory(startPath);
    if (!currentDir) {
      Logger.debug(`findProjectRoot: Invalid start path: ${startPath}`);
      return startPath;
    }

    let levelsWalked = 0;
    while (levelsWalked < MAX_WALK_UP_LEVELS) {
      Logger.debug(`Checking for project markers in: ${currentDir}`);

      for (const marker of PROJECT_MARKERS) {
        const markerPath = resolve(currentDir, marker);
        if (existsSync(markerPath)) {
          Logger.debug(`Found project root at: ${currentDir} (marker: ${marker})`);
          return currentDir;
        }
      }

      const parentDir = dirname(currentDir);
      if (parentDir === currentDir) {
        Logger.debug(`Reached filesystem root, using: ${currentDir}`);
        break;
      }

      currentDir = parentDir;
      levelsWalked++;
    }

    Logger.debug(`No project markers found, using start directory: ${currentDir}`);
    return ensureDirectory(startPath) || startPath;
  } catch (error) {
    Logger.debug(`Error in findProjectRoot: ${error}`);
    return startPath;
  }
}

export function ensureDirectory(path?: string): string | undefined {
  if (!path) return undefined;

  try {
    if (!existsSync(path)) {
      Logger.debug(`Path does not exist: ${path}`);
      return undefined;
    }

    const stats = statSync(path);

    if (stats.isDirectory()) return path;

    if (stats.isFile()) {
      const parentDir = dirname(path);
      Logger.debug(`Path is a file, using parent directory: ${parentDir}`);
      return parentDir;
    }

    Logger.debug(`Path is neither file nor directory: ${path}`);
    return undefined;
  } catch (error) {
    Logger.debug(`Error in ensureDirectory: ${error}`);
    return undefined;
  }
}

export function extractPathFromAtSyntax(prompt: string): string[] {
  const paths: string[] = [];

  const quotedPathRegex = /@["']([^"']+)["']/g;
  let match;

  while ((match = quotedPathRegex.exec(prompt)) !== null) {
    const path = match[1];
    if (isAbsolute(path)) paths.push(path);
  }

  const unquotedPathRegex = /@(\/[^\s"']+)/g;

  while ((match = unquotedPathRegex.exec(prompt)) !== null) {
    const path = match[1];
    if (isAbsolute(path)) paths.push(path);
  }

  Logger.debug(`Extracted ${paths.length} paths from @syntax: ${paths.join(', ')}`);
  return paths;
}

export function resolveWorkingDirectory(options?: {
  workingDir?: string;
  prompt?: string;
}): string | undefined {
  const { workingDir, prompt } = options || {};

  if (workingDir) {
    const validDir = ensureDirectory(workingDir);
    if (validDir) {
      Logger.debug(`Using explicit working directory: ${validDir}`);
      return validDir;
    } else {
      Logger.warn(`Explicit workingDir is invalid: ${workingDir}`);
    }
  }

  const envVars = ['OPENCODE_MCP_CWD', 'PWD', 'INIT_CWD'] as const;
  for (const envVar of envVars) {
    const envValue = process.env[envVar];
    if (envValue) {
      const validDir = ensureDirectory(envValue);
      if (validDir) {
        Logger.debug(`Using environment variable ${envVar}: ${validDir}`);
        return validDir;
      } else {
        Logger.debug(`Environment variable ${envVar} is invalid: ${envValue}`);
      }
    }
  }

  if (prompt) {
    const paths = extractPathFromAtSyntax(prompt);
    for (const path of paths) {
      if (existsSync(path)) {
        const projectRoot = findProjectRoot(path);
        if (projectRoot) {
          Logger.debug(`Inferred working directory from @path syntax: ${projectRoot}`);
          return projectRoot;
        }
      }
    }
  }

  const cwd = process.cwd();
  Logger.debug(`Using process.cwd() as working directory: ${cwd}`);
  return cwd;
}
