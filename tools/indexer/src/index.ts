import { readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';

import type { ChatmodeMetadata, ChatmodeDifficulty, SkillCategory } from '@chatmode/types';
import { parseChatmodeDocument, parseChatmodeMetadata } from '@chatmode/validation';

export interface GenerateChatmodeIndexOptions {
  readonly input: string;
  readonly output: string;
}

export interface IndexedChatmode {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly description: string;
  readonly category: SkillCategory;
  readonly difficulty: ChatmodeDifficulty;
  readonly tags: readonly string[];
  readonly tools: readonly string[];
  readonly model: string;
  readonly author: string;
  readonly license: string;
  readonly version: string;
  readonly source: ChatmodeMetadata['source'];
  readonly paths: {
    readonly metadata: string;
    readonly chatmode: string;
  };
    readonly updatedAt: string;
  readonly slug: string;
}

export interface ChatmodeIndexDocument {
  readonly chatmodes: readonly IndexedChatmode[];
}

export async function generateChatmodeIndex(
  options: GenerateChatmodeIndexOptions
): Promise<ChatmodeIndexDocument> {
  const inputRoot = resolve(options.input);
  const outputPath = resolve(options.output);

  const metadataFiles = await collectMetadataFiles(inputRoot);
  const entries: IndexedChatmode[] = [];

  for (const metadataPath of metadataFiles) {
    const entry = await buildIndexEntry(metadataPath, inputRoot);
    entries.push(entry);
  }

  const document: ChatmodeIndexDocument = {
    chatmodes: entries.sort((left, right) => left.name.localeCompare(right.name))
  };

  await writeFile(outputPath, `${JSON.stringify(document, null, 2)}\n`, { encoding: 'utf8' });

  return document;
}

async function collectMetadataFiles(root: string): Promise<string[]> {
  const files: string[] = [];

  async function walk(current: string): Promise<void> {
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const resolved = join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(resolved);
        continue;
      }

      if (entry.isFile() && entry.name === 'metadata.json') {
        files.push(resolved);
      }
    }
  }

  await walk(root);
  return files;
}

async function buildIndexEntry(metadataPath: string, root: string): Promise<IndexedChatmode> {
  const metadataRaw = await readFile(metadataPath, { encoding: 'utf8' });
  const metadataUnknown: unknown = JSON.parse(metadataRaw);
  const metadata = parseChatmodeMetadata(metadataUnknown);

  const chatmodePath = join(dirname(metadataPath), `${metadata.id}.chatmode.md`);
  const chatmodeContent = await readFile(chatmodePath, { encoding: 'utf8' });
  parseChatmodeDocument(chatmodeContent);

  const slug = toPosix(relative(root, dirname(metadataPath)));

  return {
    id: metadata.id,
    name: metadata.name,
    summary: metadata.summary,
    description: metadata.description,
    category: metadata.category,
    difficulty: metadata.difficulty,
    tags: metadata.tags,
    tools: metadata.tools,
    model: metadata.model,
    author: metadata.author,
    license: metadata.license,
    version: metadata.version,
    source: metadata.source,
    updatedAt: metadata.updatedAt,
    paths: {
      metadata: toPosix(relative(root, metadataPath)),
      chatmode: toPosix(relative(root, chatmodePath))
    },
    slug
  };
}

function toPosix(path: string): string {
  return path.replace(/\\/gu, '/');
}

