#!/usr/bin/env tsx

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

interface ChatmodeIndexEntry {
  id: string;
  name: string;
  summary: string;
  description: string;
  category: string;
  difficulty: string;
  tags: string[];
  tools: string[];
  model: string;
  author: string;
  license: string;
  version: string;
  source: {
    url: string;
    owner: string;
    repository: string;
    path: string;
  };
  updatedAt: string;
  paths: {
    metadata: string;
    chatmode: string;
  };
  supportingFiles?: string[];
  slug: string;
}

interface ChatmodeIndex {
  chatmodes: ChatmodeIndexEntry[];
}

interface CatalogArtifact {
  id: string;
  type: 'chatmode';
  name: string;
  description: string;
  path: string;
  version: string;
  author?: {
    name: string;
    url?: string;
  };
  category: string;
  tags: string[];
  keywords?: string[];
  language?: string[];
  framework?: string[];
  dependencies: string[];
  supportingFiles?: string[];
  metadata?: {
    lastUpdated: string;
    tools?: string[];
    model?: string;
    sourceUrl?: string;
  };
}

interface CopilotCatalog {
  $schema?: string;
  version: string;
  catalog: {
    id: string;
    name: string;
    description: string;
    author: {
      name: string;
      email?: string;
      url?: string;
    };
    repository: {
      type: string;
      url: string;
      branch: string;
    };
    license: string;
    homepage?: string;
    tags?: string[];
    categories?: string[];
  };
  artifacts: CatalogArtifact[];
}

function isChatmodeIndex(obj: unknown): obj is ChatmodeIndex {
  if (typeof obj !== 'object' || obj === null) {
    return false;
  }
  if (!('chatmodes' in obj)) {
    return false;
  }
  const record: Record<string, unknown> = obj;
  return Array.isArray(record['chatmodes']);
}

function transformChatmodeToArtifact(chatmode: ChatmodeIndexEntry): CatalogArtifact {
  // Parse author info - handle "Adapted from {source}" format
  const authorName = chatmode.author || 'Unknown';
  const authorUrl = chatmode.source.url;

  // Include supporting files with proper chatmodes/ prefix
  const supportingFiles = chatmode.supportingFiles?.map((file) => `chatmodes/${file}`);

  return {
    id: chatmode.id,
    type: 'chatmode',
    name: chatmode.name,
    description: chatmode.description || chatmode.summary,
    path: `chatmodes/${chatmode.paths.chatmode}`,
    version: chatmode.version,
    author: {
      name: authorName,
      ...(authorUrl && { url: authorUrl }),
    },
    category: chatmode.category,
    tags: chatmode.tags,
    keywords: chatmode.tags,
    dependencies: [],
    ...(supportingFiles && supportingFiles.length > 0 && { supportingFiles }),
    metadata: {
      lastUpdated: chatmode.updatedAt,
      tools: chatmode.tools,
      model: chatmode.model,
      sourceUrl: chatmode.source.url,
    },
  };
}

function generateCatalog(): void {
  console.log('📖 Reading chatmodes/index.json...');

  const indexPath = resolve(projectRoot, 'chatmodes', 'index.json');
  const indexContent = readFileSync(indexPath, 'utf-8');
  const parsed: unknown = JSON.parse(indexContent);

  if (!isChatmodeIndex(parsed)) {
    throw new Error('Invalid chatmodes/index.json format');
  }

  const index = parsed;

  console.log(`✅ Found ${String(index.chatmodes.length)} chatmodes`);

  // Transform all chatmodes to catalog artifacts
  const artifacts = index.chatmodes.map(transformChatmodeToArtifact);

  // Extract unique categories and tags for catalog metadata
  const categories = [...new Set(index.chatmodes.map((c) => c.category))];
  const allTags = [...new Set(index.chatmodes.flatMap((c) => c.tags))];

  // Create the catalog
  const catalog: CopilotCatalog = {
    $schema: 'https://raw.githubusercontent.com/artifact-hub/schema/v1/catalog.schema.json',
    version: '1.0.0',
    catalog: {
      id: 'chatmode-collection',
      name: 'Chatmode Collection',
      description:
        'Comprehensive collection of GitHub Copilot chatmodes converted from high-quality Claude skills',
      author: {
        name: 'Chatmode Collection',
        url: 'https://gitlab.com/ai8994945/chatmode',
      },
      repository: {
        type: 'gitlab',
        url: 'https://gitlab.com/ai8994945/chatmode',
        branch: 'main',
      },
      license: 'MIT',
      homepage: 'https://gitlab.com/ai8994945/chatmode',
      tags: allTags.slice(0, 10), // Top 10 tags
      categories,
    },
    artifacts,
  };

  // Write the catalog
  const catalogPath = resolve(projectRoot, 'copilot-catalog.json');
  writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + '\n', 'utf-8');

  console.log(`✅ Generated copilot-catalog.json with ${String(artifacts.length)} artifacts`);
  console.log(`📊 Categories: ${categories.join(', ')}`);
  console.log(`🏷️  Top tags: ${allTags.slice(0, 10).join(', ')}`);
  console.log(`📝 File written to: ${catalogPath}`);
}

// Run the generator
try {
  generateCatalog();
  console.log('\n✨ Catalog generation complete!');
} catch (error) {
  console.error('❌ Error generating catalog:', error);
  process.exit(1);
}
