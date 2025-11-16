#!/usr/bin/env node

import { exit, stderr, stdout } from 'node:process';

import { generateChatmodeIndex } from './index.js';

interface CliOptions {
  readonly input: string;
  readonly output: string;
}

async function main(): Promise<void> {
  try {
    const options = parseOptions(process.argv.slice(2));
    const document = await generateChatmodeIndex(options);
    stdout.write(
      `Indexed ${document.chatmodes.length.toString()} chatmode(s) into ${options.output}.\n`,
    );
  } catch (error: unknown) {
    reportError(error);
    exit(1);
  }
}

function parseOptions(argv: readonly string[]): CliOptions {
  let input: string | null = null;
  let output: string | null = null;

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === undefined) {
      break;
    }
    switch (argument) {
      case '--input':
        input = argv[index + 1] ?? null;
        index += 1;
        break;
      case '--output':
        output = argv[index + 1] ?? null;
        index += 1;
        break;
      case '--help':
      case '-h':
        printHelp();
        exit(0);
        break;
      default:
        if (argument.startsWith('-')) {
          throw new Error(`Unknown option: ${argument}`);
        }
    }
  }

  if (input === null || output === null) {
    printHelp();
    throw new Error('Both --input and --output are required.');
  }

  return { input, output };
}

function printHelp(): void {
  stdout.write(`Chatmode Indexer\n\n`);
  stdout.write(
    `Usage: pnpm --filter @chatmode/indexer exec node ./dist/cli.js --input <dir> --output <file>\n`,
  );
  stdout.write(`Options:\n`);
  stdout.write(`  --input <dir>   Directory containing converted chatmode bundles\n`);
  stdout.write(`  --output <file> Path to write the aggregated chatmode JSON\n`);
  stdout.write(`  --help, -h      Show this message\n`);
}

function reportError(error: unknown): void {
  if (error instanceof Error) {
    stderr.write(`${error.message}\n`);
    return;
  }
  stderr.write('Unknown error encountered.\n');
}

main().catch((error: unknown) => {
  reportError(error);
  exit(1);
});
