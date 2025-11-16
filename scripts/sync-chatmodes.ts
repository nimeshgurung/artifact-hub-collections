#!/usr/bin/env tsx
import { cp, mkdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Sync generated chatmodes from chatmodes/ to frontend/public/chatmodes/
 * This ensures the frontend can serve the latest generated chatmodes.
 */
async function syncChatmodes(): Promise<void> {
  const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
  const sourceRoot = join(repositoryRoot, 'chatmodes');
  const targetRoot = join(repositoryRoot, 'frontend', 'public', 'chatmodes');

  process.stdout.write('🔄 Syncing chatmodes to frontend/public/chatmodes/...\n');

  // Clean and recreate target directory
  await rm(targetRoot, { recursive: true, force: true });
  await mkdir(targetRoot, { recursive: true });

  // Copy everything from chatmodes/ to frontend/public/chatmodes/
  await cp(sourceRoot, targetRoot, { recursive: true });

  process.stdout.write('✅ Chatmodes synced successfully!\n');
}

syncChatmodes().catch((error: unknown) => {
  if (error instanceof Error) {
    process.stderr.write(`❌ ${error.message}\n`);
  } else {
    process.stderr.write('❌ Unknown error while syncing chatmodes.\n');
  }
  process.exit(1);
});




