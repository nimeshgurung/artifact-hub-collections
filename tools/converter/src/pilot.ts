import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { exit, stderr, stdout } from 'node:process';
import { fileURLToPath } from 'node:url';

import type {
  ChatmodeMetadata,
  ChatmodeMetadataSource,
  ChatmodeDifficulty,
  SkillCategory,
} from '@chatmode/types';
import { ensureChatmodeMetadata, parseChatmodeDocument } from '@chatmode/validation';

interface RawFrontMatter {
  readonly name: string;
  readonly description: string;
  license?: string;
  category?: string;
  tags?: string[];
  source?: string;
}

interface ParsedSkillDocument {
  readonly metadata: RawFrontMatter;
  readonly title: string;
  readonly body: string;
}

export interface ConvertSkillOptions {
  readonly inputPath: string;
  readonly outputDirectory: string;
  readonly author?: string;
  readonly version?: string;
  readonly model?: string;
  readonly tools?: readonly string[];
}

export interface ConvertedSkillResult {
  readonly outputDirectory: string;
  readonly chatmodePath: string;
  readonly metadataPath: string;
  readonly metadata: ChatmodeMetadata;
}

const DEFAULT_AUTHOR = 'Adapted from obra/superpowers';
const DEFAULT_VERSION = '1.0.0';
const DEFAULT_MODEL = 'GPT-4o';
const DEFAULT_TOOLS = ['edit/editFile', 'search', 'runCommands'];
const DEFAULT_LICENSE = 'Unknown';

export async function convertSkillDocument(
  options: ConvertSkillOptions,
): Promise<ConvertedSkillResult> {
  const { inputPath, outputDirectory } = options;
  const absoluteInput = resolve(inputPath);
  const absoluteOutput = resolve(outputDirectory);

  const raw = await readFile(absoluteInput, { encoding: 'utf8' });
  const parsed = parsePilotDocument(raw);
  const fallbackSourceLink = parsed.metadata.source ?? buildFallbackSourceLink(absoluteInput);
  const metadata = ensureChatmodeMetadata(
    buildChatmodeMetadata(parsed, options, fallbackSourceLink),
  );
  const chatmodeContent = renderChatmodeFile(metadata, parsed.body);

  parseChatmodeDocument(chatmodeContent);

  const targetDir = join(absoluteOutput, metadata.id);
  await mkdir(targetDir, { recursive: true });

  const chatmodePath = join(targetDir, `${metadata.id}.chatmode.md`);
  const metadataPath = join(targetDir, 'metadata.json');

  await writeFile(chatmodePath, ensureTrailingNewline(chatmodeContent), { encoding: 'utf8' });
  await writeFile(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`, { encoding: 'utf8' });

  // Copy supporting files (scripts, reference, resources, etc.)
  const sourceDir = dirname(absoluteInput);
  await copySupportingFiles(sourceDir, targetDir);

  return { outputDirectory: targetDir, chatmodePath, metadataPath, metadata };
}

async function copySupportingFiles(sourceDir: string, targetDir: string): Promise<void> {
  const supportingDirs = ['scripts', 'reference', 'references', 'resources', 'examples', 'assets'];
  const excludeFiles = [
    'SKILL.md',
    'skill.md',
    'README.md',
    'readme.md',
    'LICENSE',
    'LICENSE.txt',
    'license.txt',
  ];
  const excludePatterns = [
    /^example[._-]/i, // example.py, example_asset.txt, etc.
    /[._-]example\./i, // file_example.txt, test_example.py
    /placeholder/i, // any file with 'placeholder' in name
    /^template[._-]/i, // template.py, template_file.txt
  ];

  try {
    const entries = await readdir(sourceDir, { withFileTypes: true });

    for (const entry of entries) {
      // Copy supporting directories (with filtering inside)
      if (entry.isDirectory()) {
        const dirName = entry.name.toLowerCase();
        if (supportingDirs.includes(dirName)) {
          const sourcePath = join(sourceDir, entry.name);
          const targetPath = join(targetDir, entry.name);

          try {
            await copyDirectoryWithFiltering(sourcePath, targetPath);
          } catch (error: unknown) {
            if (error instanceof Error) {
              stderr.write(`Warning: Failed to copy ${entry.name}: ${error.message}\n`);
            }
          }
        }
      }
      // Copy supporting files (markdown, yaml, json, xml, etc.)
      else if (entry.isFile()) {
        const fileName = entry.name;
        const lowerName = fileName.toLowerCase();

        // Skip excluded files
        if (excludeFiles.includes(fileName) || excludeFiles.includes(lowerName)) {
          continue;
        }

        // Skip placeholder/example files
        if (excludePatterns.some((pattern) => pattern.test(fileName))) {
          continue;
        }

        // Copy markdown, config, and data files
        const ext = fileName.split('.').pop()?.toLowerCase();
        if (
          ext &&
          ['md', 'yaml', 'yml', 'json', 'xml', 'txt', 'toml', 'ini', 'conf'].includes(ext)
        ) {
          const sourcePath = join(sourceDir, fileName);

          // Check if file is a placeholder by reading its content
          if (await isPlaceholderFile(sourcePath)) {
            continue;
          }

          const targetPath = join(targetDir, fileName);
          try {
            await cp(sourcePath, targetPath);
          } catch (error: unknown) {
            if (error instanceof Error) {
              stderr.write(`Warning: Failed to copy ${fileName}: ${error.message}\n`);
            }
          }
        }
      }
    }
  } catch {
    // If we can't read the directory, just continue
    // (e.g., skill might not have any supporting files)
  }
}

async function copyDirectoryWithFiltering(sourceDir: string, targetDir: string): Promise<void> {
  const excludePatterns = [/^example[._-]/i, /[._-]example\./i, /placeholder/i, /^template[._-]/i];

  await mkdir(targetDir, { recursive: true });
  const entries = await readdir(sourceDir, { withFileTypes: true });
  let copiedAny = false;

  for (const entry of entries) {
    const sourcePath = join(sourceDir, entry.name);
    const targetPath = join(targetDir, entry.name);

    if (entry.isDirectory()) {
      await copyDirectoryWithFiltering(sourcePath, targetPath);
      continue;
    }

    // Skip placeholder/example files by name
    if (excludePatterns.some((pattern) => pattern.test(entry.name))) {
      continue;
    }

    // For text files, check content for placeholder indicators
    const ext = entry.name.split('.').pop()?.toLowerCase();
    if (ext && ['md', 'py', 'js', 'ts', 'txt', 'yaml', 'yml'].includes(ext)) {
      if (await isPlaceholderFile(sourcePath)) {
        continue;
      }
    }

    await cp(sourcePath, targetPath);
    copiedAny = true;
  }

  // If directory ended up empty, remove it
  if (!copiedAny) {
    try {
      await stat(targetDir);
      const targetEntries = await readdir(targetDir);
      if (targetEntries.length === 0) {
        await rm(targetDir, { recursive: true });
      }
    } catch {
      // Directory doesn't exist or can't be read, ignore
    }
  }
}

async function isPlaceholderFile(filePath: string): Promise<boolean> {
  try {
    const content = await readFile(filePath, { encoding: 'utf8' });
    const lowerContent = content.toLowerCase();

    // Check for common placeholder indicators
    const placeholderIndicators = [
      'this is a placeholder',
      'replace with actual',
      'example real reference',
      'example real scripts',
      'todo: add actual',
      'placeholder represents',
      'delete if not needed',
    ];

    return placeholderIndicators.some((indicator) => lowerContent.includes(indicator));
  } catch {
    // If we can't read the file, assume it's not a placeholder
    return false;
  }
}

function parsePilotDocument(raw: string): ParsedSkillDocument {
  const lines = raw.split(/\r?\n/);
  if (lines.length === 0 || lines[0]?.trim() !== '---') {
    throw new Error('Pilot skill is missing opening front matter delimiter.');
  }

  const frontMatterLines: string[] = [];
  let bodyStartIndex = -1;
  for (let index = 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (line === undefined) {
      continue;
    }
    if (line.trim() === '---') {
      bodyStartIndex = index + 1;
      break;
    }
    frontMatterLines.push(line);
  }

  if (bodyStartIndex === -1) {
    throw new Error('Pilot skill front matter does not terminate.');
  }

  const metadata = parseFrontMatter(frontMatterLines);
  const bodyRaw = lines.slice(bodyStartIndex).join('\n');
  const { title, content } = extractTitleAndContent(bodyRaw);

  return { metadata, title, body: content };
}

function parseFrontMatter(lines: readonly string[]): RawFrontMatter {
  const accumulator = new Map<string, string | string[]>();
  let currentListKey: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) {
      continue;
    }

    if (trimmed.startsWith('- ')) {
      if (currentListKey === null) {
        throw new Error(`Found list item without active key: ${trimmed}`);
      }
      const list = accumulator.get(currentListKey);
      if (!Array.isArray(list)) {
        throw new Error(`Expected list for key ${currentListKey}`);
      }
      list.push(trimmed.slice(2).trim());
      continue;
    }

    const separatorIndex = trimmed.indexOf(':');
    if (separatorIndex === -1) {
      throw new Error(`Invalid front matter line: ${trimmed}`);
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const rawValue = trimmed.slice(separatorIndex + 1).trim();

    if (rawValue === '') {
      accumulator.set(key, []);
      currentListKey = key;
    } else {
      accumulator.set(key, rawValue);
      currentListKey = null;
    }
  }

  const name = readScalar(accumulator, 'name');
  const description = readScalar(accumulator, 'description');
  const license = readOptionalScalar(accumulator, 'license');
  const category = readOptionalScalar(accumulator, 'category');
  const source = readOptionalScalar(accumulator, 'source');
  const tags = readOptionalList(accumulator, 'tags');

  const result: RawFrontMatter = {
    name,
    description,
  };

  if (license !== undefined) {
    result.license = license;
  }
  if (category !== undefined) {
    result.category = category;
  }
  if (tags !== undefined) {
    result.tags = tags;
  }
  if (source !== undefined) {
    result.source = source;
  }

  return result;
}

function readScalar(map: Map<string, string | string[]>, key: string): string {
  const value = map.get(key);
  if (typeof value === 'string' && value.trim() !== '') {
    return value.trim();
  }
  throw new Error(`Missing or invalid front matter value for "${key}".`);
}

function readOptionalScalar(map: Map<string, string | string[]>, key: string): string | undefined {
  const value = map.get(key);
  if (typeof value === 'string' && value.trim() !== '') {
    return value.trim();
  }
  return undefined;
}

function readOptionalList(map: Map<string, string | string[]>, key: string): string[] | undefined {
  const value = map.get(key);
  if (Array.isArray(value) && value.every((item) => item.trim() !== '')) {
    return value.map((item) => item.trim());
  }
  return undefined;
}

function extractTitleAndContent(body: string): { title: string; content: string } {
  const trimmed = body.trim();
  if (trimmed === '') {
    return { title: 'Chatmode Skill', content: '' };
  }

  const lines = trimmed.split(/\r?\n/);
  const firstLine = lines[0]?.trim() ?? '';
  const headingMatch = firstLine.match(/^#\s+(.*)$/u);

  if (headingMatch) {
    const title = headingMatch[1]?.trim() ?? 'Chatmode Skill';
    const remainder = lines.slice(1).join('\n').trimStart();
    return { title, content: remainder };
  }

  return {
    title: 'Chatmode Skill',
    content: trimmed,
  };
}

function buildChatmodeMetadata(
  parsed: ParsedSkillDocument,
  options: ConvertSkillOptions,
  fallbackSource: string | null,
): ChatmodeMetadata {
  const id = normaliseIdentifier(parsed.metadata.name);
  const name = parsed.title !== '' ? parsed.title : titleCase(parsed.metadata.name);
  const author = options.author ?? DEFAULT_AUTHOR;
  const version = options.version ?? DEFAULT_VERSION;
  const model = options.model ?? DEFAULT_MODEL;
  const tools = options.tools ? [...options.tools] : [...DEFAULT_TOOLS];
  const description = normaliseDescription(parsed.metadata.description);
  const summary = buildOverview(parsed.metadata.description);
  // Infer category from name and description if not provided
  const inferenceText = `${name} ${parsed.metadata.description}`.toLowerCase();
  const category = mapCategory(parsed.metadata.category ?? inferenceText);
  const tags = ensureTags(parsed.metadata.tags ?? [], id, category);
  const difficulty = mapDifficulty(category, tags);
  const sourceLink = parsed.metadata.source ?? fallbackSource ?? '';
  const source = deriveSource(sourceLink, fallbackSource);
  const license = parsed.metadata.license ?? DEFAULT_LICENSE;
  const updatedAt = new Date().toISOString();

  return {
    id,
    name,
    summary,
    description,
    category,
    tags,
    difficulty,
    tools,
    model,
    author,
    license,
    version,
    source,
    updatedAt,
  };
}

function ensureTags(rawTags: readonly string[], id: string, category: SkillCategory): string[] {
  // New 5-tag taxonomy - always use a single category-aligned tag
  const validTags = ['CI CD Pipeline', 'Testing', 'Code Quality', 'Product', 'AI Engineering'];

  // If tags are provided, check if they match the new taxonomy
  const sanitized = rawTags.map((tag) => tag.trim()).filter((tag) => tag.length > 0);
  const matchingTag = sanitized.find((tag) => validTags.includes(tag));

  if (matchingTag) {
    return [matchingTag];
  }

  // Fall back to category if it's one of the valid tags
  if (validTags.includes(category)) {
    return [category];
  }

  // Default fallback to Product
  return ['Product'];
}

function buildOverview(description: string): string {
  const singleLine = description.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= 160) {
    return singleLine;
  }
  return smartTruncate(singleLine, 160);
}

function normaliseDescription(description: string): string {
  const singleLine = description.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= 100) {
    return singleLine;
  }
  return smartTruncate(singleLine, 100);
}

function smartTruncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }

  const ellipsis = '...';
  const targetLength = maxLength - ellipsis.length;

  // Try to truncate at sentence boundary (. ! ?)
  const sentenceEndRegex = /[.!?]\s/g;
  let bestSentenceMatch: RegExpExecArray | null = null;
  let match: RegExpExecArray | null;

  while ((match = sentenceEndRegex.exec(text)) !== null) {
    if (match.index + 1 <= targetLength) {
      bestSentenceMatch = match;
    } else {
      break;
    }
  }

  if (bestSentenceMatch && bestSentenceMatch.index > targetLength * 0.5) {
    return text.slice(0, bestSentenceMatch.index + 1).trim();
  }

  // Try to truncate at word boundary
  const wordBoundary = text.lastIndexOf(' ', targetLength);
  if (wordBoundary > targetLength * 0.7) {
    return text.slice(0, wordBoundary).trim() + ellipsis;
  }

  // Last resort: hard truncate
  return text.slice(0, targetLength).trim() + ellipsis;
}

function renderChatmodeFile(metadata: ChatmodeMetadata, body: string): string {
  const frontmatter = renderFrontmatter(metadata);
  const persona = buildPersonaSentence(metadata);
  const sections = body.trim();
  const content = sections === '' ? '' : `${sections}\n`;

  return `${frontmatter}# ${metadata.name}\n\n${persona}\n\n${content}`;
}

function renderFrontmatter(metadata: ChatmodeMetadata): string {
  const lines: string[] = ['---'];
  lines.push(`description: ${formatYamlString(metadata.description)}`);
  lines.push(formatYamlArray('tools', metadata.tools));
  lines.push(`model: ${formatYamlString(metadata.model)}`);

  if (metadata.handoffs && metadata.handoffs.length > 0) {
    lines.push('handoffs:');
    for (const handoff of metadata.handoffs) {
      lines.push(`  - label: ${formatYamlString(handoff.label)}`);
      lines.push(`    agent: ${formatYamlString(handoff.agent)}`);
      if (handoff.prompt) {
        lines.push(`    prompt: ${formatYamlString(handoff.prompt)}`);
      }
      if (handoff.send !== undefined) {
        lines.push(`    send: ${handoff.send ? 'true' : 'false'}`);
      }
    }
  }

  lines.push('---');
  lines.push('');
  return lines.join('\n');
}

function buildPersonaSentence(metadata: ChatmodeMetadata): string {
  const baseSummary = metadata.summary.trim();
  const summarySentence = baseSummary.endsWith('.') ? baseSummary : `${baseSummary}.`;
  return `You are a specialized assistant for ${metadata.name}. ${summarySentence}`;
}

function formatYamlArray(key: string, values: readonly string[]): string {
  if (values.length === 0) {
    return `${key}: []`;
  }
  const formattedValues = values.map((value) => `"${value}"`).join(', ');
  return `${key}: [${formattedValues}]`;
}

function formatYamlString(value: string): string {
  const safe = value.replace(/\s+/g, ' ').trim();
  if (safe === '') {
    return '""';
  }
  if (/^[A-Za-z0-9 _-]+$/u.test(safe) && !safe.includes(':')) {
    return safe;
  }
  const escaped = safe.replace(/"/gu, '\\"');
  return `"${escaped}"`;
}

function normaliseIdentifier(rawName: string): string {
  return rawName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function titleCase(rawName: string): string {
  return rawName
    .split(/[-_\s]+/)
    .filter((segment) => segment.trim() !== '')
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ');
}

function mapCategory(rawCategory: string): SkillCategory {
  const normalised = rawCategory.trim().toLowerCase();

  // Map to new 5-tag taxonomy for software engineering
  // Check AI Engineering first since it's more specific
  if (
    normalised.includes('ai') ||
    normalised.includes('ml') ||
    normalised.includes('prompt') ||
    normalised.includes('mcp') ||
    normalised.includes('llm')
  ) {
    return 'AI Engineering';
  }
  if (normalised.includes('test') || normalised.includes('qa')) {
    return 'Testing';
  }
  if (
    normalised.includes('ci') ||
    normalised.includes('cd') ||
    normalised.includes('pipeline') ||
    normalised.includes('deploy') ||
    normalised.includes('devops')
  ) {
    return 'CI CD Pipeline';
  }
  if (
    normalised.includes('code') ||
    normalised.includes('quality') ||
    normalised.includes('review') ||
    normalised.includes('architect') ||
    normalised.includes('debug') ||
    normalised.includes('security')
  ) {
    return 'Code Quality';
  }
  if (
    normalised.includes('product') ||
    normalised.includes('ux') ||
    normalised.includes('design') ||
    normalised.includes('plan') ||
    normalised.includes('agile')
  ) {
    return 'Product';
  }

  // Default to Product for general/unknown categories
  return 'Product';
}

function mapDifficulty(category: SkillCategory, tags: readonly string[]): ChatmodeDifficulty {
  if (tags.some((tag) => tag.toLowerCase().includes('advanced'))) {
    return 'advanced';
  }

  switch (category) {
    case 'development-workflow':
    case 'git-workflow':
      return 'advanced';
    case 'testing':
      return 'intermediate';
    case 'collaboration':
    case 'meta':
      return 'introductory';
    case 'general':
    default:
      return 'introductory';
  }
}

function deriveSource(sourceLink: string, fallback?: string | null): ChatmodeMetadataSource {
  const candidates: string[] = [];
  if (sourceLink.trim() !== '') {
    candidates.push(sourceLink.trim());
  }
  if (fallback && fallback.trim() !== '') {
    candidates.push(fallback.trim());
  }
  candidates.push('https://github.com/');

  for (const candidate of candidates) {
    try {
      const url = new URL(candidate);
      const segments = url.pathname.split('/').filter(Boolean);
      if (segments.length < 2) {
        return { url: url.toString() };
      }

      const owner = segments[0];
      const repository = segments[1];
      let path = '';

      const treeIndex = segments.findIndex((segment) => segment === 'tree');
      if (treeIndex !== -1) {
        path = segments.slice(treeIndex + 2).join('/');
      }

      return {
        url: url.toString(),
        owner,
        repository,
        ...(path !== '' ? { path } : {}),
      };
    } catch {
      // try next candidate
    }
  }

  return { url: candidates[candidates.length - 1] ?? '' };
}

function ensureTrailingNewline(value: string): string {
  return value.endsWith('\n') ? value : `${value}\n`;
}

function buildFallbackSourceLink(inputPath: string): string | null {
  const segments = inputPath.split(/[\\/]/u).filter((segment) => segment.length > 0);
  const skillsIndex = segments.findIndex((segment) => segment === 'skills');
  if (skillsIndex === -1) {
    return null;
  }

  const rawIndex = skillsIndex + 1;
  if (segments[rawIndex] !== 'raw') {
    return null;
  }

  const ownerValue = segments[rawIndex + 1];
  const repositoryValue = segments[rawIndex + 2];
  if (!ownerValue || !repositoryValue) {
    return null;
  }

  const owner: string = ownerValue;
  const repository: string = repositoryValue;

  const relativeSegments = segments.slice(rawIndex + 3, segments.length - 1);
  const relativePath = relativeSegments.join('/');

  if (relativePath === '') {
    return `https://github.com/${owner}/${repository}`;
  }

  return `https://github.com/${owner}/${repository}/tree/main/${relativePath}`;
}

interface CliArguments {
  readonly input: string;
  readonly output: string;
}

function parseCliArguments(argv: readonly string[]): CliArguments {
  let input: string | null = null;
  let output: string | null = null;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--input') {
      input = argv[index + 1] ?? null;
      index += 1;
    } else if (arg === '--output') {
      output = argv[index + 1] ?? null;
      index += 1;
    }
  }

  if (input === null || output === null) {
    throw new Error('Usage: --input <path-to-skill> --output <directory>');
  }

  return { input, output };
}

async function runFromCli(): Promise<void> {
  try {
    const [, , ...rest] = process.argv;
    const args = parseCliArguments(rest);
    const result = await convertSkillDocument({
      inputPath: args.input,
      outputDirectory: args.output,
    });
    stdout.write(`Converted pilot skill to ${result.outputDirectory}\n`);
  } catch (error: unknown) {
    if (error instanceof Error) {
      stderr.write(`${error.message}\n`);
    }
    exit(1);
  }
}

const entryPath = fileURLToPath(import.meta.url);
const executedPath = process.argv[1] ?? '';

if (entryPath === executedPath) {
  runFromCli().catch((error: unknown) => {
    if (error instanceof Error) {
      stderr.write(`${error.message}\n`);
    }
    exit(1);
  });
}

export { convertSkillDocument as convertPilotSkill };
