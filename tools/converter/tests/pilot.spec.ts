import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { ChatmodeMetadata } from '@chatmode/types';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

import { convertPilotSkill } from '../src/pilot.js';

const repositoryRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '../../..');
const pilotSkillPath = join(
  repositoryRoot,
  'skills/pilot/obra-superpowers/test-driven-development/SKILL.md'
);

describe('pilot converter', () => {
  let workingDirectory: string;

  beforeAll(async () => {
    workingDirectory = await mkdtemp(join(tmpdir(), 'pilot-converter-'));
  });

  afterAll(async () => {
    await rm(workingDirectory, { recursive: true, force: true });
  });

  test('converts the obra test-driven-development skill bundle', async () => {
    const result = await convertPilotSkill({
      inputPath: pilotSkillPath,
      outputDirectory: workingDirectory
    });

    const expectedOutputDir = join(workingDirectory, 'test-driven-development');
    expect(result.outputDirectory).toBe(expectedOutputDir);
    expect(await pathExists(result.chatmodePath)).toBe(true);
    expect(await pathExists(result.metadataPath)).toBe(true);

    const metadataRaw = await readFile(result.metadataPath, { encoding: 'utf8' });
    const metadataUnknown: unknown = JSON.parse(metadataRaw);

    if (!isChatmodeMetadata(metadataUnknown)) {
      throw new Error('Converted metadata is not in the expected shape.');
    }
    const metadata = metadataUnknown;

    expect(metadata.id).toBe('test-driven-development');
    expect(metadata.name).toBe('Test-Driven Development');
    expect(metadata.license).toBe('MIT');
    expect(metadata.author).toBe('Adapted from obra/superpowers');
    expect(metadata.tools).toContain('codebase');
    expect(metadata.tools).toContain('terminal');
    expect(metadata.model).toBe('gpt-4o');
    expect(metadata.source.url).toContain('github.com/obra/superpowers');

    const chatmode = await readFile(result.chatmodePath, { encoding: 'utf8' });
    expect(chatmode.startsWith('---')).toBe(true);
    expect(chatmode).toContain(
      'description: "When implementing features or writing code, always follow test-driven development. Write tests fi..."'
    );
    expect(chatmode).toContain('tools:\n  - codebase\n  - editFiles\n  - terminal\n  - search');
    expect(chatmode).toContain('# Test-Driven Development');
    expect(chatmode).toContain('You are a specialized assistant for Test-Driven Development.');
  });
});

async function pathExists(pathToCheck: string): Promise<boolean> {
  try {
    await stat(pathToCheck);
    return true;
  } catch (error) {
    if (isErrnoWithCode(error) && error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}

function isChatmodeMetadata(value: unknown): value is ChatmodeMetadata {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const id: unknown = Reflect.get(value, 'id');
  const name: unknown = Reflect.get(value, 'name');
  const license: unknown = Reflect.get(value, 'license');
  const author: unknown = Reflect.get(value, 'author');
  const tools: unknown = Reflect.get(value, 'tools');
  const model: unknown = Reflect.get(value, 'model');
  const source: unknown = Reflect.get(value, 'source');

  if (
    typeof id !== 'string' ||
    typeof name !== 'string' ||
    typeof license !== 'string' ||
    typeof author !== 'string' ||
    typeof model !== 'string'
  ) {
    return false;
  }

  if (!Array.isArray(tools) || tools.some((tool) => typeof tool !== 'string')) {
    return false;
  }

  if (typeof source !== 'object' || source === null) {
    return false;
  }

  const sourceUrl: unknown = Reflect.get(source, 'url');
  return typeof sourceUrl === 'string';
}

function isErrnoWithCode(value: unknown): value is NodeJS.ErrnoException {
  if (!(value instanceof Error)) {
    return false;
  }
  const code: unknown = Reflect.get(value, 'code');
  return typeof code === 'string';
}

