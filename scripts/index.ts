import { spawn } from 'node:child_process';
import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { generateChatmodeIndex } from '@chatmode/indexer/src/index.js';
import { convertSkillDocument } from '@chatmode/tools-converter/src/pilot.js';

type PriorityTier = 'P0' | 'P1';

interface RepositoryDefinition {
  readonly owner: string;
  readonly name: string;
  readonly ref?: string;
  readonly priority: PriorityTier;
  readonly skillRoots: readonly string[];
}

interface SkillDiscovery {
  readonly path: string;
  readonly repositorySlug: string | null;
}

interface ConversionStats {
  success: number;
  failure: number;
}

const CLAUDE_REPOSITORIES: readonly RepositoryDefinition[] = [
  {
    owner: 'obra',
    name: 'superpowers',
    ref: 'main',
    priority: 'P0',
    skillRoots: ['skills']
  },
  {
    owner: 'anthropics',
    name: 'skills',
    ref: 'main',
    priority: 'P0',
    skillRoots: [
      'algorithmic-art',
      'artifacts-builder',
      'brand-guidelines',
      'canvas-design',
      'document-skills',
      'internal-comms',
      'mcp-builder',
      'skill-creator',
      'slack-gif-creator',
      'template-skill',
      'theme-factory',
      'webapp-testing'
    ]
  },
  {
    owner: 'BehiSecc',
    name: 'awesome-claude-skills',
    ref: 'main',
    priority: 'P1',
    skillRoots: []
  },
  {
    owner: 'travisvn',
    name: 'awesome-claude-skills',
    ref: 'main',
    priority: 'P1',
    skillRoots: []
  },
  {
    owner: 'alirezarezvani',
    name: 'claude-skills',
    ref: 'main',
    priority: 'P1',
    skillRoots: [
      'c-level-advisor',
      'engineering-team',
      'marketing-skill',
      'product-team',
      'ra-qm-team'
    ]
  }
];

async function main(): Promise<void> {
  const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
  const pilotRoot = join(repositoryRoot, 'skills', 'pilot');
  const rawSkillRoot = join(repositoryRoot, 'skills', 'raw');
  const chatmodeRoot = join(repositoryRoot, 'chatmodes');
  const examplesRoot = join(chatmodeRoot, 'examples');
  const generatedRoot = join(chatmodeRoot, 'generated');
  const cloneRoot = join(repositoryRoot, '.cache', 'repos');

  await refreshDirectory(chatmodeRoot);
  await refreshDirectory(examplesRoot);
  await refreshDirectory(generatedRoot);

  const skipDownloadFlag = process.env['CHATMODE_SKIP_DOWNLOAD'];
  const shouldDownload = skipDownloadFlag !== '1';

  if (shouldDownload) {
    await refreshDirectory(rawSkillRoot);
    await refreshDirectory(cloneRoot);

    const priorities: PriorityTier[] = ['P0', 'P1'];
    await downloadAndExtractClaudeSkills({
      repositories: CLAUDE_REPOSITORIES,
      priorities,
      cloneRoot,
      outputRoot: rawSkillRoot
    });

    await rm(cloneRoot, { recursive: true, force: true });
  } else {
    await mkdir(rawSkillRoot, { recursive: true });
  }

  const pilotSkills = await discoverSkillDocuments(pilotRoot, 1);
  if (pilotSkills.length === 0) {
    throw new Error(`No pilot skills found under ${pilotRoot}`);
  }

  const rawSkills = await discoverSkillDocuments(rawSkillRoot, 2);

  const stats: ConversionStats = { success: 0, failure: 0 };

  await convertSkillGroup(pilotSkills, examplesRoot, stats);
  await convertSkillGroup(rawSkills, generatedRoot, stats);

  if (stats.failure > 0) {
    throw new Error(`Conversion failed for ${stats.failure.toString()} chatmode(s).`);
  }

  const indexOutputPath = join(chatmodeRoot, 'index.json');
  const document = await generateChatmodeIndex({ input: chatmodeRoot, output: indexOutputPath });
  process.stdout.write(
    `Indexed ${document.chatmodes.length.toString()} chatmode(s) into ${indexOutputPath}\n`
  );
}

async function downloadAndExtractClaudeSkills(options: {
  readonly repositories: readonly RepositoryDefinition[];
  readonly priorities: readonly PriorityTier[];
  readonly cloneRoot: string;
  readonly outputRoot: string;
}): Promise<void> {
  const filtered = options.repositories.filter((repo) => options.priorities.includes(repo.priority));

  for (const repository of filtered) {
    const cloneTarget = join(options.cloneRoot, repository.owner, repository.name);
    await cloneRepository(repository, cloneTarget);
    const extracted = await extractSkillDirectories(repository, cloneTarget, options.outputRoot);
    process.stdout.write(
      `Extracted ${extracted.toString()} skill(s) from ${repository.owner}/${repository.name}\n`
    );
    await rm(cloneTarget, { recursive: true, force: true });
  }
}

async function cloneRepository(repository: RepositoryDefinition, targetDirectory: string): Promise<void> {
  await rm(targetDirectory, { recursive: true, force: true });
  await mkdir(targetDirectory, { recursive: true });

  const ref = repository.ref ?? 'main';
  const url = `https://github.com/${repository.owner}/${repository.name}.git`;

  process.stdout.write(`Cloning ${repository.owner}/${repository.name} (${ref})...\n`);

  await runCommand('git', ['clone', '--depth', '1', '--branch', ref, url, targetDirectory]);
  }

async function extractSkillDirectories(
  repository: RepositoryDefinition,
  cloneRoot: string,
  outputRoot: string
): Promise<number> {
  let extractedCount = 0;

  for (const relativeRoot of repository.skillRoots) {
    const skillRoot = join(cloneRoot, relativeRoot);
    if (!(await pathExists(skillRoot))) {
      continue;
    }

    const skillDirectories = await collectSkillDirectories(skillRoot);

    for (const directory of skillDirectories) {
      const relativePath = relative(cloneRoot, directory);
      const target = join(outputRoot, repository.owner, repository.name, relativePath);
      await rm(target, { recursive: true, force: true });
      await mkdir(target, { recursive: true });
      await cp(directory, target, { recursive: true });
      extractedCount += 1;
    }
  }

  return extractedCount;
}

async function collectSkillDirectories(root: string): Promise<string[]> {
  const directories: string[] = [];

  async function walk(current: string): Promise<void> {
    const entries = await readdir(current, { withFileTypes: true });
    let hasSkill = false;

    for (const entry of entries) {
      if (entry.isFile() && entry.name.toLowerCase() === 'skill.md') {
        hasSkill = true;
        break;
      }
    }

    if (hasSkill) {
      directories.push(current);
      return;
    }

    for (const entry of entries) {
      if (entry.isDirectory()) {
        await walk(join(current, entry.name));
      }
    }
  }

  if (!(await pathExists(root))) {
    return directories;
  }

  await walk(root);
  return directories;
}

async function discoverSkillDocuments(root: string, slugDepth = 1): Promise<SkillDiscovery[]> {
  const discovered: SkillDiscovery[] = [];

  async function walk(current: string): Promise<void> {
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const resolved = join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(resolved);
        continue;
      }

      if (entry.isFile() && entry.name.toLowerCase() === 'skill.md') {
        const repositorySlug = deriveRepositorySlug(root, resolved, slugDepth);
        discovered.push({ path: resolved, repositorySlug });
      }
    }
  }

  if (!(await pathExists(root))) {
    return discovered;
  }

  await walk(root);
  return discovered;
}

async function refreshDirectory(directory: string): Promise<void> {
  await rm(directory, { recursive: true, force: true });
  await mkdir(directory, { recursive: true });
}

async function pathExists(target: string): Promise<boolean> {
  try {
    await stat(target);
    return true;
  } catch (error) {
    if (isErrnoWithCode(error) && error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}

function deriveRepositorySlug(root: string, filePath: string, depth: number): string | null {
  const fromRoot = relative(root, filePath);
  const segments = fromRoot.split(/[\\/]/u).filter((segment) => segment.length > 0);
  if (segments.length <= depth) {
    return null;
  }
  const slugSegments = segments.slice(0, depth);
  return slugSegments.join('/');
}

async function runCommand(command: string, args: readonly string[]): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit' });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        const exitCode = code ?? -1;
        reject(new Error(`${command} ${args.join(' ')} exited with code ${exitCode.toString()}`));
      }
    });
  });
}

function isErrnoWithCode(value: unknown): value is NodeJS.ErrnoException {
  if (!(value instanceof Error)) {
    return false;
  }
  const code: unknown = Reflect.get(value, 'code');
  return typeof code === 'string';
}

async function convertSkillGroup(
  skills: readonly SkillDiscovery[],
  outputRoot: string,
  stats: ConversionStats
): Promise<void> {
  for (const skill of skills) {
    const targetBase = resolveTargetBase(outputRoot, skill.repositorySlug);
    try {
      const result = await convertSkillDocument({ inputPath: skill.path, outputDirectory: targetBase });
      stats.success += 1;
      process.stdout.write(`Converted ${skill.path} → ${result.chatmodePath}\n`);
    } catch (error: unknown) {
      stats.failure += 1;
      reportConversionFailure(skill, error);
    }
  }
}

function resolveTargetBase(outputRoot: string, repositorySlug: string | null): string {
  if (!repositorySlug) {
    return outputRoot;
  }
  const segments = repositorySlug.split('/').filter((segment) => segment.length > 0);
  return join(outputRoot, ...segments);
}

function reportConversionFailure(skill: SkillDiscovery, error: unknown): void {
  const skillPath = skill.path;
  if (error instanceof Error) {
    process.stderr.write(`Failed to convert ${skillPath}: ${error.message}\n`);
    return;
  }
  process.stderr.write(`Failed to convert ${skillPath}: Unknown error encountered.\n`);
}

main().catch((error: unknown) => {
  if (error instanceof Error) {
    process.stderr.write(`${error.message}\n`);
  } else {
    process.stderr.write('Unknown error encountered while preparing chatmodes.\n');
  }
  process.exit(1);
});

