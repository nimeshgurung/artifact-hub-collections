import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { generateChatmodeIndex } from '../src/index.js';

const SAMPLE_METADATA = {
  id: 'sample-chatmode',
  name: 'Sample Chatmode',
  summary: 'Assist with sample workflows.',
  description: 'Ensure code follows a sample flow.',
  category: 'testing',
  tags: ['sample'],
  difficulty: 'intermediate',
  tools: ['codebase', 'editFiles'],
  model: 'gpt-4o',
  author: 'Indexer Test',
  license: 'MIT',
  version: '1.0.0',
  source: {
    url: 'https://github.com/example/repo/tree/main/skills/sample',
    owner: 'example',
    repository: 'repo',
    path: 'skills/sample',
  },
  updatedAt: new Date().toISOString(),
};

const SAMPLE_CHATMODE = `---
description: Ensure code follows a sample flow.
tools:
  - codebase
  - editFiles
model: gpt-4o
---

# Sample Chatmode

You are a specialized assistant for the sample workflow.
`;

describe('generateChatmodeIndex', () => {
  test('aggregates converted chatmodes into an index', async () => {
    const workingDirectory = await mkdtemp(join(tmpdir(), 'chatmode-indexer-'));
    try {
      const chatmodesRoot = join(workingDirectory, 'chatmodes', 'examples', 'sample');
      await mkdir(chatmodesRoot, { recursive: true });

      const metadataPath = join(chatmodesRoot, 'metadata.json');
      const chatmodePath = join(chatmodesRoot, `${SAMPLE_METADATA.id}.chatmode.md`);

      await writeFile(metadataPath, `${JSON.stringify(SAMPLE_METADATA, null, 2)}\n`, {
        encoding: 'utf8',
      });
      await writeFile(chatmodePath, SAMPLE_CHATMODE, { encoding: 'utf8' });

      const outputFile = join(workingDirectory, 'index.json');
      const document = await generateChatmodeIndex({
        input: join(workingDirectory, 'chatmodes'),
        output: outputFile,
      });

      expect(document.chatmodes.length).toBeGreaterThanOrEqual(1);

      const [firstChatmode] = document.chatmodes;
      if (!firstChatmode) {
        throw new Error('Expected at least one chatmode in the index.');
      }

      expect(firstChatmode.id).toBe('sample-chatmode');
      expect(firstChatmode.source.url).toContain('github.com/example/repo');
      expect(firstChatmode.paths.chatmode).toContain('sample-chatmode.chatmode.md');
      expect(firstChatmode.tools).toContain('codebase');

      const raw = await readFile(outputFile, { encoding: 'utf8' });
      expect(raw).toBe(`${JSON.stringify(document, null, 2)}\n`);
    } finally {
      await rm(workingDirectory, { recursive: true, force: true });
    }
  });
});
