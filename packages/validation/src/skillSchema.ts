import type { CopilotSkill, SkillCategory } from '@chatmode/types';
import { z } from 'zod';

const skillCategories: [SkillCategory, ...SkillCategory[]] = [
  'development-workflow',
  'testing',
  'collaboration',
  'git-workflow',
  'meta',
  'general',
];

const nonEmptyString = z.string().trim().min(1);

const keywordArray = z.array(nonEmptyString).min(1, 'At least one keyword is required.');

const skillTriggerKeywordsSchema = z.object({
  strong: keywordArray,
  medium: z.array(nonEmptyString).default([]),
  weak: z.array(nonEmptyString).default([]),
});

const skillTriggersSchema = z.object({
  keywords: skillTriggerKeywordsSchema,
  guardrails: z.array(nonEmptyString).optional(),
  conversationStarters: z.array(nonEmptyString).optional(),
});

const skillPromptSchema = z.object({
  overview: nonEmptyString,
  instructions: nonEmptyString,
  triggers: skillTriggersSchema,
  reminders: z.array(nonEmptyString).optional(),
});

const skillMetadataLinksSchema = z.object({
  source: nonEmptyString,
  documentation: nonEmptyString.optional(),
  repository: nonEmptyString.optional(),
});

const semverPattern = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-.]+)?$/u;

const skillMetadataSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u, 'Skill id must be kebab-case.'),
  name: nonEmptyString,
  shortName: z.string().trim().min(2).max(6),
  version: z.string().trim().regex(semverPattern, 'Version must follow semver.'),
  description: nonEmptyString,
  category: z.enum(skillCategories),
  tags: z.array(nonEmptyString).default([]),
  license: nonEmptyString,
  author: nonEmptyString,
  links: skillMetadataLinksSchema,
});

const skillExampleSchema = z.object({
  id: z.string().trim().min(1),
  title: nonEmptyString,
  description: nonEmptyString.optional(),
  language: nonEmptyString,
  prompt: nonEmptyString,
  response: nonEmptyString.optional(),
});

const skillTemplateSchema = z.object({
  id: z.string().trim().min(1),
  title: nonEmptyString,
  language: nonEmptyString,
  content: nonEmptyString,
});

const skillResourceSchema = z.object({
  title: nonEmptyString,
  url: nonEmptyString.url('Resource URL must be valid.'),
  description: nonEmptyString.optional(),
});

export const skillDocumentSchema = z.object({
  metadata: skillMetadataSchema,
  prompt: skillPromptSchema,
  examples: z.array(skillExampleSchema).optional(),
  templates: z.array(skillTemplateSchema).optional(),
  resources: z.array(skillResourceSchema).optional(),
});

type SkillDocument = z.infer<typeof skillDocumentSchema>;

function ensureCopilotSkill(document: SkillDocument): CopilotSkill {
  return document;
}

export function parseSkillDocument(input: unknown): CopilotSkill {
  const parsed = skillDocumentSchema.parse(input);
  return ensureCopilotSkill(parsed);
}

export function isSkillDocument(input: unknown): input is CopilotSkill {
  return skillDocumentSchema.safeParse(input).success;
}
