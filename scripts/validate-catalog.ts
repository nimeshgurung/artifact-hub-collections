#!/usr/bin/env tsx
/**
 * Catalog Validation Tool
 *
 * Usage:
 *   tsx scripts/validate-catalog.ts /path/to/catalog.json
 *   tsx scripts/validate-catalog.ts https://example.com/catalog.json
 */

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

interface ValidationError {
  path: string;
  message: string;
  severity: 'error' | 'warning';
}

interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  summary: {
    totalArtifacts: number;
    artifactsWithSupportingFiles: number;
    totalSupportingFiles: number;
  };
}

interface CatalogAuthor {
  name: string;
  url?: string;
}

interface CatalogRepository {
  type: string;
  url: string;
}

interface CatalogMetadata {
  id: string;
  name: string;
  description: string;
  author: CatalogAuthor;
  repository: CatalogRepository;
  license: string;
}

interface ArtifactMetadata {
  tools?: string[];
  model?: string;
  [key: string]: unknown;
}

interface Artifact {
  id: string;
  type: string;
  name: string;
  description: string;
  path: string;
  version: string;
  category: string;
  tags: string[];
  dependencies: string[];
  supportingFiles?: string[];
  metadata?: ArtifactMetadata;
}

interface ProfileArtifactRef {
  catalogId: string;
  artifactId: string;
}

interface Profile {
  id: string;
  name: string;
  version: string;
  artifacts: ProfileArtifactRef[];
}

interface CatalogRoot {
  version: string;
  catalog: CatalogMetadata;
  artifacts: Artifact[];
  profiles?: Profile[];
}

async function validateCatalog(catalogPath: string): Promise<ValidationResult> {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  try {
    // Load catalog
    let catalogContent: string;
    if (catalogPath.startsWith('http://') || catalogPath.startsWith('https://')) {
      const response = await fetch(catalogPath);
      if (!response.ok) {
        throw new Error(
          `Failed to fetch catalog: ${response.status.toString()} ${response.statusText}`,
        );
      }
      catalogContent = await response.text();
    } else {
      catalogContent = await readFile(resolve(catalogPath), 'utf-8');
    }

    // Parse JSON
    const parsedCatalog: unknown = JSON.parse(catalogContent);
    const catalog: Partial<CatalogRoot> =
      typeof parsedCatalog === 'object' && parsedCatalog !== null ? parsedCatalog : {};

    // Validate root structure
    if (!catalog.version) {
      errors.push({ path: '$.version', message: 'Missing required field', severity: 'error' });
    } else if (!/^\d+\.\d+\.\d+$/.test(catalog.version)) {
      errors.push({
        path: '$.version',
        message: 'Must be semver format (X.Y.Z)',
        severity: 'error',
      });
    }

    if (!catalog.catalog) {
      errors.push({ path: '$.catalog', message: 'Missing required field', severity: 'error' });
      return {
        valid: false,
        errors,
        warnings,
        summary: { totalArtifacts: 0, artifactsWithSupportingFiles: 0, totalSupportingFiles: 0 },
      };
    }

    // Validate catalog metadata
    validateCatalogMetadata(catalog.catalog, errors);

    // Validate artifacts
    if (!Array.isArray(catalog.artifacts)) {
      errors.push({ path: '$.artifacts', message: 'Must be an array', severity: 'error' });
    } else if (catalog.artifacts.length === 0) {
      errors.push({
        path: '$.artifacts',
        message: 'Must have at least one artifact',
        severity: 'error',
      });
    } else {
      validateArtifacts(catalog.artifacts, errors, warnings);
    }

    // Validate profiles if present
    if (catalog.profiles && Array.isArray(catalog.profiles)) {
      validateProfiles(catalog.profiles, errors, warnings);
    }

    // Calculate summary
    const totalArtifacts = Array.isArray(catalog.artifacts) ? catalog.artifacts.length : 0;
    const artifactsWithSupportingFiles = Array.isArray(catalog.artifacts)
      ? catalog.artifacts.filter((a) => a.supportingFiles && a.supportingFiles.length > 0).length
      : 0;
    const totalSupportingFiles = Array.isArray(catalog.artifacts)
      ? catalog.artifacts.reduce((sum, a) => sum + (a.supportingFiles?.length ?? 0), 0)
      : 0;

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      summary: {
        totalArtifacts,
        artifactsWithSupportingFiles,
        totalSupportingFiles,
      },
    };
  } catch (err) {
    errors.push({
      path: '$',
      message: `Failed to load catalog: ${err instanceof Error ? err.message : 'Unknown error'}`,
      severity: 'error',
    });
    return {
      valid: false,
      errors,
      warnings,
      summary: { totalArtifacts: 0, artifactsWithSupportingFiles: 0, totalSupportingFiles: 0 },
    };
  }
}

function validateCatalogMetadata(
  catalog: Partial<CatalogMetadata>,
  errors: ValidationError[],
): void {
  const required: (keyof CatalogMetadata)[] = [
    'id',
    'name',
    'description',
    'author',
    'repository',
    'license',
  ];

  for (const field of required) {
    if (!catalog[field]) {
      errors.push({
        path: `$.catalog.${field}`,
        message: 'Missing required field',
        severity: 'error',
      });
    }
  }

  // Validate ID format
  if (catalog.id && !/^[a-z0-9-]+$/.test(catalog.id)) {
    errors.push({
      path: '$.catalog.id',
      message: 'Must contain only lowercase letters, numbers, and hyphens',
      severity: 'error',
    });
  }

  // Validate name length
  if (catalog.name && catalog.name.length > 100) {
    errors.push({
      path: '$.catalog.name',
      message: 'Must be 100 characters or less',
      severity: 'error',
    });
  }

  // Validate description length
  if (catalog.description && catalog.description.length > 500) {
    errors.push({
      path: '$.catalog.description',
      message: 'Must be 500 characters or less',
      severity: 'error',
    });
  }

  // Validate author
  if (catalog.author && !catalog.author.name) {
    errors.push({
      path: '$.catalog.author.name',
      message: 'Missing required field',
      severity: 'error',
    });
  }

  // Validate repository
  if (catalog.repository) {
    if (!catalog.repository.type) {
      errors.push({
        path: '$.catalog.repository.type',
        message: 'Missing required field',
        severity: 'error',
      });
    } else if (!['gitlab', 'github', 'generic'].includes(catalog.repository.type)) {
      errors.push({
        path: '$.catalog.repository.type',
        message: 'Must be "gitlab", "github", or "generic"',
        severity: 'error',
      });
    }

    if (!catalog.repository.url) {
      errors.push({
        path: '$.catalog.repository.url',
        message: 'Missing required field',
        severity: 'error',
      });
    } else {
      try {
        new URL(catalog.repository.url);
      } catch {
        errors.push({
          path: '$.catalog.repository.url',
          message: 'Must be a valid URL',
          severity: 'error',
        });
      }
    }
  }
}

function validateArtifacts(
  artifacts: Partial<Artifact>[],
  errors: ValidationError[],
  warnings: ValidationError[],
): void {
  const seenIds = new Set<string>();

  artifacts.forEach((artifact, index) => {
    const basePath = `$.artifacts[${index.toString()}]`;

    // Required fields
    const required: (keyof Artifact)[] = [
      'id',
      'type',
      'name',
      'description',
      'path',
      'version',
      'category',
      'tags',
      'dependencies',
    ];
    for (const field of required) {
      if (!artifact[field]) {
        errors.push({
          path: `${basePath}.${field}`,
          message: 'Missing required field',
          severity: 'error',
        });
      }
    }

    // Validate ID
    if (artifact.id) {
      if (!/^[a-z0-9-]+$/.test(artifact.id)) {
        errors.push({
          path: `${basePath}.id`,
          message: 'Must contain only lowercase letters, numbers, and hyphens',
          severity: 'error',
        });
      }
      if (seenIds.has(artifact.id)) {
        errors.push({
          path: `${basePath}.id`,
          message: `Duplicate artifact ID: ${artifact.id}`,
          severity: 'error',
        });
      }
      seenIds.add(artifact.id);
    }

    // Validate type
    if (
      artifact.type &&
      !['chatmode', 'instructions', 'prompt', 'task', 'profile'].includes(artifact.type)
    ) {
      errors.push({
        path: `${basePath}.type`,
        message: 'Must be one of: chatmode, instructions, prompt, task, profile',
        severity: 'error',
      });
    }

    // Validate name length
    if (artifact.name && (artifact.name.length < 1 || artifact.name.length > 100)) {
      errors.push({
        path: `${basePath}.name`,
        message: 'Must be 1-100 characters',
        severity: 'error',
      });
    }

    // Validate description length
    if (
      artifact.description &&
      (artifact.description.length < 1 || artifact.description.length > 500)
    ) {
      errors.push({
        path: `${basePath}.description`,
        message: 'Must be 1-500 characters',
        severity: 'error',
      });
    }

    // Validate version
    if (artifact.version && !/^\d+\.\d+\.\d+$/.test(artifact.version)) {
      errors.push({
        path: `${basePath}.version`,
        message: 'Must be semver format (X.Y.Z)',
        severity: 'error',
      });
    }

    // Validate tags
    if (artifact.tags) {
      if (!Array.isArray(artifact.tags)) {
        errors.push({ path: `${basePath}.tags`, message: 'Must be an array', severity: 'error' });
      } else if (artifact.tags.length < 1) {
        errors.push({
          path: `${basePath}.tags`,
          message: 'Must have at least one tag',
          severity: 'error',
        });
      } else if (artifact.tags.length > 20) {
        errors.push({
          path: `${basePath}.tags`,
          message: 'Must have at most 20 tags',
          severity: 'error',
        });
      }
    }

    // Validate dependencies
    if (artifact.dependencies && !Array.isArray(artifact.dependencies)) {
      errors.push({
        path: `${basePath}.dependencies`,
        message: 'Must be an array',
        severity: 'error',
      });
    }

    // Validate supportingFiles
    if (artifact.supportingFiles) {
      if (!Array.isArray(artifact.supportingFiles)) {
        errors.push({
          path: `${basePath}.supportingFiles`,
          message: 'Must be an array',
          severity: 'error',
        });
      } else {
        artifact.supportingFiles.forEach((file, fileIndex) => {
          if (typeof file !== 'string') {
            errors.push({
              path: `${basePath}.supportingFiles[${fileIndex.toString()}]`,
              message: 'Must be a string path',
              severity: 'error',
            });
          } else if (
            file.includes('example') ||
            file.includes('placeholder') ||
            file.includes('template')
          ) {
            warnings.push({
              path: `${basePath}.supportingFiles[${fileIndex.toString()}]`,
              message: `Suspicious filename: ${file} (contains 'example', 'placeholder', or 'template')`,
              severity: 'warning',
            });
          }
        });
      }
    }

    // Validate metadata.tools if present (chatmode-specific)
    if (artifact.type === 'chatmode' && artifact.metadata?.tools) {
      const validTools = ['edit/editFile', 'search', 'runCommands'];
      const tools = artifact.metadata.tools;

      if (!Array.isArray(tools)) {
        warnings.push({
          path: `${basePath}.metadata.tools`,
          message: 'Should be an array',
          severity: 'warning',
        });
      } else {
        tools.forEach((tool, toolIndex) => {
          if (typeof tool !== 'string') return;
          // Check for old format
          if (tool === 'codebase') {
            errors.push({
              path: `${basePath}.metadata.tools[${toolIndex.toString()}]`,
              message: 'Use "search" instead of "codebase"',
              severity: 'error',
            });
          } else if (tool === 'editFiles') {
            errors.push({
              path: `${basePath}.metadata.tools[${toolIndex.toString()}]`,
              message: 'Use "edit/editFile" (singular) instead of "editFiles"',
              severity: 'error',
            });
          } else if (tool === 'terminal') {
            errors.push({
              path: `${basePath}.metadata.tools[${toolIndex.toString()}]`,
              message: 'Use "runCommands" instead of "terminal"',
              severity: 'error',
            });
          } else if (!validTools.includes(tool)) {
            warnings.push({
              path: `${basePath}.metadata.tools[${toolIndex.toString()}]`,
              message: `Unknown tool: ${tool}. Valid tools: ${validTools.join(', ')}`,
              severity: 'warning',
            });
          }
        });
      }
    }

    // Validate metadata.model if present (chatmode-specific)
    if (artifact.type === 'chatmode' && artifact.metadata?.model) {
      const model = artifact.metadata.model;
      if (model === 'gpt-4o') {
        warnings.push({
          path: `${basePath}.metadata.model`,
          message: 'Use "GPT-4o" (uppercase) instead of "gpt-4o" for consistency',
          severity: 'warning',
        });
      }
    }
  });
}

function validateProfiles(
  profiles: Partial<Profile>[],
  errors: ValidationError[],
  warnings: ValidationError[],
): void {
  const seenIds = new Set<string>();

  profiles.forEach((profile, index) => {
    const basePath = `$.profiles[${index.toString()}]`;

    // Required fields
    const required: (keyof Profile)[] = ['id', 'name', 'version', 'artifacts'];
    for (const field of required) {
      if (!profile[field]) {
        errors.push({
          path: `${basePath}.${field}`,
          message: 'Missing required field',
          severity: 'error',
        });
      }
    }

    // Validate ID
    if (profile.id) {
      if (!/^[a-z0-9-]+$/.test(profile.id)) {
        errors.push({
          path: `${basePath}.id`,
          message: 'Must contain only lowercase letters, numbers, and hyphens',
          severity: 'error',
        });
      }
      if (seenIds.has(profile.id)) {
        errors.push({
          path: `${basePath}.id`,
          message: `Duplicate profile ID: ${profile.id}`,
          severity: 'error',
        });
      }
      seenIds.add(profile.id);
    }

    // Validate version
    if (profile.version && !/^\d+\.\d+\.\d+$/.test(profile.version)) {
      errors.push({
        path: `${basePath}.version`,
        message: 'Must be semver format (X.Y.Z)',
        severity: 'error',
      });
    }

    // Validate artifacts array
    if (profile.artifacts) {
      if (!Array.isArray(profile.artifacts)) {
        errors.push({
          path: `${basePath}.artifacts`,
          message: 'Must be an array',
          severity: 'error',
        });
      } else if (profile.artifacts.length === 0) {
        warnings.push({
          path: `${basePath}.artifacts`,
          message: 'Profile has no artifacts',
          severity: 'warning',
        });
      } else {
        profile.artifacts.forEach((ref, refIndex) => {
          if (!ref.catalogId) {
            errors.push({
              path: `${basePath}.artifacts[${refIndex.toString()}].catalogId`,
              message: 'Missing required field',
              severity: 'error',
            });
          }
          if (!ref.artifactId) {
            errors.push({
              path: `${basePath}.artifacts[${refIndex.toString()}].artifactId`,
              message: 'Missing required field',
              severity: 'error',
            });
          }
        });
      }
    }
  });
}

function printResults(result: ValidationResult): void {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║         CATALOG VALIDATION REPORT                          ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  // Summary
  console.log('📊 Summary:');
  console.log(`   Total artifacts: ${result.summary.totalArtifacts.toString()}`);
  console.log(
    `   Artifacts with supporting files: ${result.summary.artifactsWithSupportingFiles.toString()}`,
  );
  console.log(`   Total supporting files: ${result.summary.totalSupportingFiles.toString()}`);
  console.log('');

  // Errors
  if (result.errors.length > 0) {
    console.log(`❌ Errors: ${result.errors.length.toString()}\n`);
    result.errors.forEach((error) => {
      console.log(`   ${error.path}`);
      console.log(`   └─ ${error.message}\n`);
    });
  }

  // Warnings
  if (result.warnings.length > 0) {
    console.log(`⚠️  Warnings: ${result.warnings.length.toString()}\n`);
    result.warnings.forEach((warning) => {
      console.log(`   ${warning.path}`);
      console.log(`   └─ ${warning.message}\n`);
    });
  }

  // Overall result
  console.log('═══════════════════════════════════════════════════════════════\n');
  if (result.valid) {
    console.log('✅ VALID - Catalog passes all validation checks!\n');
    if (result.warnings.length > 0) {
      console.log(
        `⚠️  Note: ${result.warnings.length.toString()} warning(s) - review recommended but not required\n`,
      );
    }
  } else {
    console.log(`❌ INVALID - ${result.errors.length.toString()} error(s) must be fixed\n`);
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error('Usage: tsx scripts/validate-catalog.ts <path-to-catalog.json>');
    console.error('       tsx scripts/validate-catalog.ts https://example.com/catalog.json');
    process.exit(1);
  }

  const catalogPath = args[0];
  if (!catalogPath) {
    console.error('Error: catalog path is required');
    process.exit(1);
  }
  console.log(`\n🔍 Validating catalog: ${catalogPath}\n`);

  const result = await validateCatalog(catalogPath);
  printResults(result);

  process.exit(result.valid ? 0 : 1);
}

main().catch((error: unknown) => {
  console.error('❌ Validation failed:', error);
  process.exit(1);
});
