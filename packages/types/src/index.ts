export type SkillCategory =
  | 'CI CD Pipeline'
  | 'Testing'
  | 'Code Quality'
  | 'Product'
  | 'AI Engineering'
  // Legacy categories (deprecated, kept for backward compatibility)
  | 'development-workflow'
  | 'testing'
  | 'collaboration'
  | 'git-workflow'
  | 'meta'
  | 'general';

export interface SkillMetadataLinks {
  readonly source: string;
  readonly documentation?: string | undefined;
  readonly repository?: string | undefined;
}

export interface SkillMetadata {
  readonly id: string;
  readonly name: string;
  readonly shortName: string;
  readonly version: string;
  readonly description: string;
  readonly category: SkillCategory;
  readonly tags: string[];
  readonly license: string;
  readonly author: string;
  readonly links: SkillMetadataLinks;
}

export interface SkillTriggerKeywords {
  readonly strong: string[];
  readonly medium: string[];
  readonly weak: string[];
}

export interface SkillTriggers {
  readonly keywords: SkillTriggerKeywords;
  readonly guardrails?: string[] | undefined;
  readonly conversationStarters?: string[] | undefined;
}

export interface SkillPrompt {
  readonly overview: string;
  readonly instructions: string;
  readonly triggers: SkillTriggers;
  readonly reminders?: string[] | undefined;
}

export interface SkillExample {
  readonly id: string;
  readonly title: string;
  readonly description?: string | undefined;
  readonly language: string;
  readonly prompt: string;
  readonly response?: string | undefined;
}

export interface SkillTemplate {
  readonly id: string;
  readonly title: string;
  readonly language: string;
  readonly content: string;
}

export interface SkillResource {
  readonly title: string;
  readonly url: string;
  readonly description?: string | undefined;
}

export interface CopilotSkill {
  readonly metadata: SkillMetadata;
  readonly prompt: SkillPrompt;
  readonly examples?: SkillExample[] | undefined;
  readonly templates?: SkillTemplate[] | undefined;
  readonly resources?: SkillResource[] | undefined;
}

export type ChatmodeDifficulty = 'introductory' | 'intermediate' | 'advanced';

export interface ChatmodeHandoff {
  readonly label: string;
  readonly agent: string;
  readonly prompt?: string | undefined;
  readonly send?: boolean | undefined;
}

export interface ChatmodeMetadataSource {
  readonly url: string;
  readonly owner?: string | undefined;
  readonly repository?: string | undefined;
  readonly path?: string | undefined;
}

export interface ChatmodeMetadata {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly description: string;
  readonly category: SkillCategory;
  readonly tags: string[];
  readonly difficulty: ChatmodeDifficulty;
  readonly tools: string[];
  readonly model: string;
  readonly author: string;
  readonly license: string;
  readonly version: string;
  readonly source: ChatmodeMetadataSource;
  readonly updatedAt: string;
  readonly handoffs?: ChatmodeHandoff[] | undefined;
}

