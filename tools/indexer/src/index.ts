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
  readonly supportingFiles?: readonly string[];
  readonly updatedAt: string;
  readonly slug: string;
}

export interface ChatmodeIndexDocument {
  readonly chatmodes: readonly IndexedChatmode[];
}

const SUPPORTING_DIRECTORY_NAMES = [
  'scripts',
  'reference',
  'references',
  'resources',
  'examples',
  'assets',
];

export async function generateChatmodeIndex(
  options: GenerateChatmodeIndexOptions,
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
    chatmodes: entries.sort((left, right) => left.name.localeCompare(right.name)),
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
  const supportingFiles = await discoverSupportingFiles(metadata.id, chatmodeDir, root);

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
      chatmode: toPosix(relative(root, chatmodePath)),
    },
    ...(supportingFiles.length > 0 && { supportingFiles }),
    slug,
  };
}

async function discoverSupportingFiles(
  chatmodeId: string,
  chatmodeDir: string,
  root: string,
): Promise<string[]> {
  const collected = new Set<string>();
  const siblingHiddenDir = join(dirname(chatmodeDir), `.${chatmodeId}`);

  const addFiles = (filePaths: readonly string[]): void => {
    for (const file of filePaths) {
      collected.add(file);
    }
  };

  interface DirectoryScanTarget {
    readonly path: string;
    readonly mode: 'inline' | 'hidden';
  }

  const directoriesToScan: readonly DirectoryScanTarget[] = [
    { path: chatmodeDir, mode: 'inline' },
    { path: siblingHiddenDir, mode: 'hidden' },
  ];

  for (const directory of directoriesToScan) {
    if (directory.mode === 'hidden') {
      const hiddenFiles = await collectFilesRecursively(directory.path, root);
      addFiles(hiddenFiles);
      continue;
    }

    try {
      const entries = await readdir(directory.path, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = join(directory.path, entry.name);

        if (entry.name === 'metadata.json' || entry.name.endsWith('.chatmode.md')) {
          continue;
        }

        if (entry.isDirectory()) {
          const normalized = entry.name.toLowerCase();
          const isSupported = SUPPORTING_DIRECTORY_NAMES.includes(normalized);

          if (isSupported) {
            const dirFiles = await collectFilesRecursively(fullPath, root);
            addFiles(dirFiles);
          }
        } else if (entry.isFile()) {
          const ext = entry.name.split('.').pop()?.toLowerCase();
          if (ext && ['md', 'py', 'js', 'ts', 'yaml', 'yml', 'json', 'xml', 'txt'].includes(ext)) {
            addFiles([toPosix(relative(root, fullPath))]);
          }
        }
      }
    } catch {
      // Ignore errors when the inline directory can't be read
    }
  }

  return Array.from(collected).sort();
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
  } catch {
    // Ignore errors
  }

  return files;
}

function toPosix(path: string): string {
  return path.replace(/\\/gu, '/');
}
