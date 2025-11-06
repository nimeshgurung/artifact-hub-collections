import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, test } from 'vitest';

import { isSkillDocument, parseSkillDocument, skillDocumentSchema } from '../src/index.js';

const repositoryRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '../../..');
const fixtureDir = join(
  repositoryRoot,
  'skills/examples/obra-superpowers/test-driven-development'
);
const fixturePath = join(fixtureDir, 'skill.json');

describe('skillDocumentSchema', () => {
  test('parses the test-driven-development fixture', async () => {
    const raw = await readFile(fixturePath, { encoding: 'utf8' });
    const data: unknown = JSON.parse(raw);

    expect(isSkillDocument(data)).toBe(true);

    const parsed = parseSkillDocument(data);

    expect(parsed.metadata.id).toBe('test-driven-development');
    expect(parsed.metadata.category).toBe('testing');
    expect(parsed.prompt.triggers.keywords.strong).toContain('test driven development');
    expect(parsed.prompt.instructions.startsWith('# Test-Driven Development')).toBe(true);
  });

  test('rejects documents with invalid semver', () => {
    const invalid = {
      metadata: {
        id: 'test-driven-development',
        name: 'Test-Driven Development',
        shortName: 'TDD',
        version: 'v1',
        description: 'Invalid semver version field.',
        category: 'testing',
        tags: ['tdd'],
        license: 'MIT',
        author: 'Example',
        links: {
          source: 'https://example.com'
        }
      },
      prompt: {
        overview: 'Overview',
        instructions: '# Heading',
        triggers: {
          keywords: {
            strong: ['keyword'],
            medium: [],
            weak: []
          }
        }
      }
    };

    const result = skillDocumentSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });
});

