#!/usr/bin/env node

import { mkdir, readdir, stat } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { exit, stderr, stdout } from 'node:process';

import {
  convertSkillDocument,
  type ConvertSkillOptions,
  type ConvertedSkillResult,
} from './pilot.js';

interface CliOptions {
  readonly input: string;
  readonly output: string;
  readonly recursive: boolean;
  readonly repoFilters: readonly string[];
  readonly author?: string;
  readonly version?: string;
}

interface DiscoveredSkill {
  readonly inputPath: string;
  readonly repositorySlug: string | null;
}

async function main(): Promise<void> {
  try {
    const options = parseCliOptions(process.argv.slice(2));
    const inputStats = await stat(options.input);

    const discoveries = inputStats.isDirectory()
      ? await discoverSkillDocuments(options.input, options.recursive)
      : [{ inputPath: options.input, repositorySlug: null }];

    const filteredSkills = filterDiscoveries(discoveries, options.repoFilters);

    if (filteredSkills.length === 0) {
      stdout.write('No skills matched the provided criteria.\n');
      return;
    }

    await mkdir(options.output, { recursive: true });

    const results: ConvertedSkillResult[] = [];
    const failures: Array<{ readonly skill: DiscoveredSkill; readonly error: unknown }> = [];

    for (const skill of filteredSkills) {
      const targetDirectory = buildTargetDirectory(options.output, skill.repositorySlug);

      const conversionOptions: ConvertSkillOptions = {
        inputPath: skill.inputPath,
        outputDirectory: targetDirectory,
        ...(options.author !== undefined ? { author: options.author } : {}),
        ...(options.version !== undefined ? { version: options.version } : {}),
      };

      try {
        const result = await convertSkillDocument(conversionOptions);
        results.push(result);
        stdout.write(`Converted ${basename(skill.inputPath)} → ${result.outputDirectory}\n`);
      } catch (error: unknown) {
        failures.push({ skill, error });
        reportConversionError(skill, error);
      }
    }

    if (failures.length > 0) {
      stdout.write(
        `Converted ${results.length.toString()} skill(s) with ${failures.length.toString()} failure(s).\n`,
      );
      exit(1);
    }

    stdout.write(`Converted ${results.length.toString()} skill(s).\n`);
  } catch (error: unknown) {
    reportError(error);
    exit(1);
  }
}

function parseCliOptions(argv: readonly string[]): CliOptions {
  let input: string | null = null;
  let output: string | null = null;
  let author: string | undefined;
  let version: string | undefined;
  let recursive = true;
  const repoFilters: string[] = [];

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === undefined) {
      break;
    }
    switch (argument) {
      case '--input': {
        input = argv[index + 1] ?? null;
        index += 1;
        break;
      }
      case '--output': {
        output = argv[index + 1] ?? null;
        index += 1;
        break;
      }
      case '--author': {
        author = argv[index + 1] ?? undefined;
        index += 1;
        break;
      }
      case '--version': {
        version = argv[index + 1] ?? undefined;
        index += 1;
        break;
      }
      case '--repo': {
        const value = argv[index + 1];
        if (typeof value === 'string') {
          repoFilters.push(value);
        }
        index += 1;
        break;
      }
      case '--recursive':
      case '-r': {
        recursive = true;
        break;
      }
      case '--no-recursive': {
        recursive = false;
        break;
      }
      case '--help':
      case '-h': {
        printHelp();
        exit(0);
        break;
      }
      default: {
        if (argument.startsWith('-')) {
          throw new Error(`Unknown option: ${argument}`);
        }
      }
    }
  }

  if (input === null || output === null) {
    printHelp();
    throw new Error('Both --input and --output are required.');
  }

  const resolved: CliOptions = {
    input: resolve(input),
    output: resolve(output),
    recursive,
    repoFilters,
    ...(author !== undefined ? { author } : {}),
    ...(version !== undefined ? { version } : {}),
  };

  return resolved;
}

function printHelp(): void {
  stdout.write(`Chatmode Skill Converter\n\n`);
  stdout.write(
    `Usage: pnpm --filter tools/converter exec node ./dist/cli.js --input <path> --output <path>\n`,
  );
  stdout.write(`Options:\n`);
  stdout.write(`  --input <path>      File or directory containing SKILL.md documents\n`);
  stdout.write(`  --output <path>     Directory where converted skill bundles will be written\n`);
  stdout.write(
    `  --repo <slug>       Only convert skills whose path includes the slug (repeatable)\n`,
  );
  stdout.write(`  --recursive, -r     Recurse into subdirectories (default)\n`);
  stdout.write(`  --no-recursive      Disable recursion when scanning directories\n`);
  stdout.write(`  --author <name>     Override default author metadata\n`);
  stdout.write(`  --version <semver>  Override default version metadata\n`);
  stdout.write(`  --help, -h          Show this message\n`);
}

async function discoverSkillDocuments(
  root: string,
  recursive: boolean,
): Promise<DiscoveredSkill[]> {
  const entries = await readdir(root, { withFileTypes: true });
  const discoveries: DiscoveredSkill[] = [];

  for (const entry of entries) {
    const fullPath = join(root, entry.name);
    if (entry.isDirectory()) {
      if (recursive) {
        const nested = await discoverSkillDocuments(fullPath, recursive);
        discoveries.push(...nested);
      }
      continue;
    }

    if (entry.isFile() && entry.name.toLowerCase() === 'skill.md') {
      const repositorySlug = deriveRepositorySlug(root, fullPath);
      discoveries.push({ inputPath: fullPath, repositorySlug });
    }
  }

  return discoveries;
}

function deriveRepositorySlug(root: string, filePath: string): string | null {
  const directory = relative(root, dirname(filePath));
  if (directory === '') {
    return null;
  }
  const segments = directory.split(/\\|\//u).filter((segment) => segment.length > 0);
  return segments[0] ?? null;
}

function filterDiscoveries(
  discoveries: readonly DiscoveredSkill[],
  repoFilters: readonly string[],
): DiscoveredSkill[] {
  if (repoFilters.length === 0) {
    return [...discoveries];
  }

  return discoveries.filter((item) => {
    if (!item.repositorySlug) {
      return false;
    }

    return repoFilters.some((filter) => item.repositorySlug?.includes(filter));
  });
}

function buildTargetDirectory(outputRoot: string, repositorySlug: string | null): string {
  if (repositorySlug) {
    return join(outputRoot, repositorySlug);
  }

  return outputRoot;
}

function reportError(error: unknown): void {
  if (error instanceof Error) {
    stderr.write(`${error.message}\n`);
    return;
  }
  stderr.write('Unknown error encountered.\n');
}

function reportConversionError(skill: DiscoveredSkill, error: unknown): void {
  const skillName = basename(skill.inputPath);
  if (error instanceof Error) {
    stderr.write(`Failed to convert ${skillName}: ${error.message}\n`);
    return;
  }
  stderr.write(`Failed to convert ${skillName}: Unknown error encountered.\n`);
}

main().catch((error: unknown) => {
  reportError(error);
  exit(1);
});
