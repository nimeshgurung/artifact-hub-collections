import { describe, expect, test } from 'vitest';

import {
  extractChatmodeFrontmatter,
  isChatmodeMetadata,
  parseChatmodeDocument,
  parseChatmodeFrontmatter,
  parseChatmodeMetadata,
} from '../src/index.js';

const SAMPLE_CHATMODE = `---
description: Enforce RED-GREEN-REFACTOR for every feature.
tools:
  - codebase
  - editFiles
model: gpt-4o
---

# Sample Chatmode

You are a specialized assistant.
`;

const SAMPLE_METADATA = {
  id: 'sample-chatmode',
  name: 'Sample Chatmode',
  summary: 'Assist with sample workflows.',
  description: 'Enforce RED-GREEN-REFACTOR for every feature.',
  category: 'testing',
  tags: ['sample'],
  difficulty: 'intermediate',
  tools: ['codebase', 'editFiles'],
  model: 'gpt-4o',
  author: 'Example Author',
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

describe('chatmode schema', () => {
  test('parses chatmode frontmatter and body', () => {
    const document = parseChatmodeDocument(SAMPLE_CHATMODE);
    expect(document.frontmatter.description).toBe('Enforce RED-GREEN-REFACTOR for every feature.');
    expect(document.body).toContain('# Sample Chatmode');

    const frontmatter = parseChatmodeFrontmatter({
      description: 'Run a workflow',
      tools: ['codebase'],
      model: 'gpt-4o',
    });
    expect(frontmatter.tools).toContain('codebase');

    const extracted = extractChatmodeFrontmatter(SAMPLE_CHATMODE);
    expect(extracted.model).toBe('gpt-4o');
  });

  test('validates metadata structure', () => {
    const metadata = parseChatmodeMetadata(SAMPLE_METADATA);
    expect(metadata.id).toBe('sample-chatmode');
    expect(metadata.source.url).toContain('github.com/example/repo');
    expect(isChatmodeMetadata(metadata)).toBe(true);
  });
});
