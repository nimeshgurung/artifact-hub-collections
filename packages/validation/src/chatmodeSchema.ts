import type { ChatmodeMetadata } from '@chatmode/types';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';

const nonEmptyString = z.string().trim().min(1);

const chatmodeHandoffSchema = z.object({
  label: nonEmptyString,
  agent: nonEmptyString,
  prompt: nonEmptyString.optional(),
  send: z.boolean().optional(),
});

const chatmodeFrontmatterSchema = z.object({
  description: nonEmptyString.max(100, 'Chatmode description must be at most 100 characters.'),
  tools: z.array(nonEmptyString).default([]),
  model: nonEmptyString.optional(),
  handoffs: z.array(chatmodeHandoffSchema).optional(),
});

const chatmodeMetadataSourceSchema = z.object({
  url: nonEmptyString.url('Source URL must be valid.'),
  owner: nonEmptyString.optional(),
  repository: nonEmptyString.optional(),
  path: nonEmptyString.optional(),
});

const chatmodeMetadataSchemaInternal = z.object({
  id: nonEmptyString,
  name: nonEmptyString,
  summary: nonEmptyString,
  description: nonEmptyString.max(100),
  category: z.enum([
    'CI CD Pipeline',
    'Testing',
    'Code Quality',
    'Product',
    'AI Engineering',
    // Legacy (deprecated)
    'development-workflow',
    'testing',
    'collaboration',
    'git-workflow',
    'meta',
    'general',
  ]),
  tags: z.array(nonEmptyString).default([]),
  difficulty: z.enum(['introductory', 'intermediate', 'advanced']),
  tools: z.array(nonEmptyString).default([]),
  model: nonEmptyString,
  author: nonEmptyString,
  license: nonEmptyString,
  version: nonEmptyString,
  source: chatmodeMetadataSourceSchema,
  updatedAt: z.string().datetime({ offset: true }),
  handoffs: z.array(chatmodeHandoffSchema).optional(),
});

export type ChatmodeFrontmatter = z.infer<typeof chatmodeFrontmatterSchema>;

export interface ChatmodeDocument {
  readonly frontmatter: ChatmodeFrontmatter;
  readonly body: string;
}

export function parseChatmodeFrontmatter(raw: unknown): ChatmodeFrontmatter {
  return chatmodeFrontmatterSchema.parse(raw);
}

export function parseChatmodeMetadata(input: unknown): ChatmodeMetadata {
  const parsed = chatmodeMetadataSchemaInternal.parse(input);
  return parsed;
}

export function isChatmodeMetadata(input: unknown): input is ChatmodeMetadata {
  return chatmodeMetadataSchemaInternal.safeParse(input).success;
}

export function parseChatmodeDocument(raw: string): ChatmodeDocument {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('---')) {
    throw new Error('Chatmode document must begin with front matter delineated by ---');
  }

  const frontmatterMatch = trimmed.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/u);
  if (frontmatterMatch === null) {
    throw new Error('Chatmode document front matter is not terminated.');
  }

  const [, frontmatterRaw] = frontmatterMatch;
  if (frontmatterRaw === undefined) {
    throw new Error('Chatmode document front matter is empty.');
  }

  const bodyStartIndex = frontmatterMatch[0].length;
  const body = trimmed.slice(bodyStartIndex).trim();
  if (body === '') {
    throw new Error('Chatmode document must include body content.');
  }

  const frontmatterValue = parseYamlSafe(frontmatterRaw);
  const parsedFrontmatter = parseChatmodeFrontmatter(frontmatterValue);

  return {
    frontmatter: parsedFrontmatter,
    body,
  };
}

export function extractChatmodeFrontmatter(raw: string): ChatmodeFrontmatter {
  const document = parseChatmodeDocument(raw);
  return document.frontmatter;
}

export function ensureChatmodeMetadata(metadata: ChatmodeMetadata): ChatmodeMetadata {
  return parseChatmodeMetadata(metadata);
}

function isYamlParser(value: unknown): value is (input: string) => unknown {
  return typeof value === 'function';
}

function parseYamlSafe(input: string): unknown {
  const parser: unknown = parseYaml;
  if (!isYamlParser(parser)) {
    throw new TypeError('YAML parser is not available.');
  }
  return parser(input);
}
