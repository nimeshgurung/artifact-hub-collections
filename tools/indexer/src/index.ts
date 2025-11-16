import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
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
  readonly supportingFiles?: readonly string[];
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

  const chatmodeDir = dirname(metadataPath);
  const chatmodePath = join(chatmodeDir, `${metadata.id}.chatmode.md`);
  const chatmodeContent = await readFile(chatmodePath, { encoding: 'utf8' });
  parseChatmodeDocument(chatmodeContent);

  // Discover supporting files (scripts, references, etc.)
  const supportingFiles = await discoverSupportingFiles(chatmodeDir, root);

  const slug = toPosix(relative(root, chatmodeDir));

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
    ...(supportingFiles.length > 0 && { supportingFiles }),
    slug
  };
}

async function discoverSupportingFiles(chatmodeDir: string, root: string): Promise<string[]> {
  const files: string[] = [];
  const supportingDirs = ['scripts', 'reference', 'references', 'resources', 'examples', 'assets'];

  try {
    const entries = await readdir(chatmodeDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(chatmodeDir, entry.name);

      // Skip metadata.json and .chatmode.md files (already tracked)
      if (entry.name === 'metadata.json' || entry.name.endsWith('.chatmode.md')) {
        continue;
      }

      if (entry.isDirectory()) {
        // Only include known supporting directories
        if (supportingDirs.includes(entry.name.toLowerCase())) {
          const dirFiles = await collectFilesRecursively(fullPath, root);
          files.push(...dirFiles);
        }
      } else if (entry.isFile()) {
        // Include standalone supporting files (like code-reviewer.md)
        const ext = entry.name.split('.').pop()?.toLowerCase();
        if (ext && ['md', 'py', 'js', 'ts', 'yaml', 'yml', 'json', 'xml', 'txt'].includes(ext)) {
          files.push(toPosix(relative(root, fullPath)));
        }
      }
    }
  } catch (error) {
    // If we can't read the directory, return empty array
  }

  return files.sort();
}

async function collectFilesRecursively(dir: string, root: string): Promise<string[]> {
  const files: string[] = [];

  try {
    const entries = await readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(dir, entry.name);

      if (entry.isDirectory()) {
        const subFiles = await collectFilesRecursively(fullPath, root);
        files.push(...subFiles);
      } else if (entry.isFile()) {
        files.push(toPosix(relative(root, fullPath)));
      }
    }
  } catch (error) {
    // Ignore errors
  }

  return files;
}

function toPosix(path: string): string {
  return path.replace(/\\/gu, '/');
}

