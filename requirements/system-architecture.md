# System Architecture & Data Flow

**Visual guide to the Copilot Skills Library system architecture**

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      Source Repositories                         │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐     │
│  │ obra/        │  │ anthropics/  │  │ community/        │     │
│  │ superpowers  │  │ skills       │  │ contributions     │     │
│  └──────┬───────┘  └──────┬───────┘  └────────┬──────────┘     │
└─────────┼──────────────────┼───────────────────┼────────────────┘
          │                  │                   │
          └──────────────────┴───────────────────┘
                             │
                             │ Import
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Conversion Pipeline                           │
│                                                                  │
│  ┌────────────────┐   ┌────────────────┐   ┌────────────────┐ │
│  │  Claude Skill  │──▶│   Converter    │──▶│ Copilot Skill  │ │
│  │   Parser       │   │   Generator    │   │   Writer       │ │
│  └────────────────┘   └────────────────┘   └────────────────┘ │
│         │                     │                     │           │
│         │                     │                     │           │
│         ▼                     ▼                     ▼           │
│  ┌────────────────┐   ┌────────────────┐   ┌────────────────┐ │
│  │   Validator    │   │   Metadata     │   │     Output     │ │
│  │                │   │   Enricher     │   │   Formatter    │ │
│  └────────────────┘   └────────────────┘   └────────────────┘ │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               │ Write
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Skills Repository                             │
│                                                                  │
│  skills/                                                         │
│  ├── development-workflow/                                      │
│  │   ├── test-driven-development/                              │
│  │   │   ├── skill.json          ◀── Metadata                  │
│  │   │   ├── prompt.md           ◀── Chatmode prompt           │
│  │   │   ├── examples/           ◀── Code examples             │
│  │   │   └── templates/          ◀── Code templates            │
│  │   └── systematic-debugging/                                 │
│  ├── git-workflow/                                              │
│  └── testing/                                                   │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               │ Index
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Search Indexer                                │
│                                                                  │
│  ┌────────────────┐   ┌────────────────┐   ┌────────────────┐ │
│  │ Scan Skills    │──▶│ Build Index    │──▶│ Generate JSON  │ │
│  └────────────────┘   └────────────────┘   └────────────────┘ │
│         │                     │                     │           │
│         │                     │                     │           │
│         ▼                     ▼                     ▼           │
│  ┌────────────────┐   ┌────────────────┐   ┌────────────────┐ │
│  │ Extract        │   │ Categorize     │   │ Tag & Relate   │ │
│  │ Metadata       │   │ Skills         │   │ Skills         │ │
│  └────────────────┘   └────────────────┘   └────────────────┘ │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               │ Output
                               ▼
                          skills.json
                          categories.json
                          tags.json
                               │
                               │ Deploy
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    GitLab Pages Website                          │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                    Static Website                          │ │
│  │                                                            │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │ │
│  │  │  HTML    │  │   CSS    │  │    JS    │  │  Assets  │ │ │
│  │  │  Pages   │  │  Styles  │  │  App     │  │  Images  │ │ │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │ │
│  │       │              │              │             │       │ │
│  │       └──────────────┴──────────────┴─────────────┘       │ │
│  │                         │                                  │ │
│  │                         ▼                                  │ │
│  │              ┌─────────────────────┐                      │ │
│  │              │  User Interface     │                      │ │
│  │              │  - Search           │                      │ │
│  │              │  - Filter           │                      │ │
│  │              │  - Browse           │                      │ │
│  │              │  - View Details     │                      │ │
│  │              └─────────────────────┘                      │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │ Access
                               ▼
                          👤 Users
```

---

## Data Flow: Claude Skill → Copilot Skill

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. INPUT: Claude Skill                                           │
└──────────────┬──────────────────────────────────────────────────┘
               │
               │  SKILL.md contains:
               │  ---
               │  name: test-driven-development
               │  description: When implementing features...
               │  ---
               │  # TDD
               │  ## Process
               │  ...
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. PARSE: Extract Components                                     │
│                                                                  │
│  ┌──────────────┐         ┌──────────────┐                     │
│  │ Frontmatter  │         │   Body       │                     │
│  │              │         │              │                     │
│  │ - name       │         │ - Sections   │                     │
│  │ - description│         │ - Rules      │                     │
│  └──────┬───────┘         │ - Examples   │                     │
│         │                 └──────┬───────┘                     │
│         │                        │                              │
│         └────────────┬───────────┘                              │
│                      │                                          │
│         ┌────────────▼────────────┐                             │
│         │  Resources               │                             │
│         │  - scripts/              │                             │
│         │  - references/           │                             │
│         │  - assets/               │                             │
│         └─────────────────────────┘                             │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. ANALYZE: Extract Metadata                                     │
│                                                                  │
│  From description:                                               │
│  "When implementing features" → trigger: "implement"             │
│  "test-driven development"    → tag: "tdd", "testing"           │
│                                                                  │
│  From body structure:                                            │
│  ## Process → workflow steps                                     │
│  ## Rules → hard requirements                                    │
│  ## Examples → usage examples                                    │
│                                                                  │
│  Infer category:                                                 │
│  "testing", "features" → category: "development-workflow"       │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. GENERATE: Create Copilot Format                               │
│                                                                  │
│  Create skill.json:                                              │
│  {                                                               │
│    "id": "test-driven-development",                             │
│    "name": "Test-Driven Development",                           │
│    "category": "development-workflow",                          │
│    "tags": ["tdd", "testing", "workflow"],                      │
│    "description": {...},                                         │
│    "triggers": {                                                 │
│      "keywords": ["TDD", "test first", ...],                    │
│      "patterns": ["implement.*feature", ...]                    │
│    },                                                            │
│    "stats": {                                                    │
│      "portability": 100,                                         │
│      "complexity": "low"                                         │
│    }                                                             │
│  }                                                               │
│                                                                  │
│  Create prompt.md:                                               │
│  # Test-Driven Development                                       │
│  [Copilot-optimized instructions]                               │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. VALIDATE: Check Quality                                       │
│                                                                  │
│  Schema validation:                                              │
│  ✓ skill.json matches schema                                    │
│  ✓ Required fields present                                      │
│  ✓ Types correct                                                │
│                                                                  │
│  Content validation:                                             │
│  ✓ Prompt length < 10k chars                                    │
│  ✓ No TODO placeholders                                         │
│  ✓ Examples exist                                                │
│  ✓ Triggers defined                                             │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. OUTPUT: Write Files                                           │
│                                                                  │
│  skills/development-workflow/test-driven-development/           │
│  ├── skill.json                                                 │
│  ├── prompt.md                                                  │
│  ├── examples/                                                  │
│  │   ├── typescript.md                                         │
│  │   └── python.md                                             │
│  └── templates/                                                 │
│      └── test-template.md                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## Search Index Generation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. SCAN: Find All Skills                                         │
│                                                                  │
│  glob("skills/**/skill.json")                                   │
│  ↓                                                               │
│  [skill1.json, skill2.json, skill3.json, ...]                   │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. LOAD: Read Each Skill                                         │
│                                                                  │
│  For each skill.json:                                            │
│    - Read JSON                                                   │
│    - Read prompt.md                                              │
│    - Read examples                                               │
│    - Collect metadata                                            │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. EXTRACT: Build Search Text                                    │
│                                                                  │
│  Combine searchable content:                                     │
│  searchText = [                                                  │
│    skill.name,              // "Test-Driven Development"         │
│    skill.description.short, // "Enforces RED-GREEN..."          │
│    skill.description.long,  // Full description                 │
│    skill.tags.join(' '),    // "tdd testing workflow"           │
│    promptContent,           // Content from prompt.md           │
│    exampleContent           // Content from examples            │
│  ].join(' ').toLowerCase()                                      │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. CATEGORIZE: Build Indexes                                     │
│                                                                  │
│  Category Index:                                                 │
│  {                                                               │
│    "development-workflow": {                                     │
│      "skills": ["tdd", "debugging", ...],                       │
│      "count": 5                                                 │
│    },                                                            │
│    "git-workflow": {...}                                         │
│  }                                                               │
│                                                                  │
│  Tag Index:                                                      │
│  {                                                               │
│    "tdd": ["test-driven-development", ...],                     │
│    "testing": ["tdd", "test-fixing", ...],                      │
│    "debugging": ["systematic-debugging", ...]                   │
│  }                                                               │
│                                                                  │
│  Language Index:                                                 │
│  {                                                               │
│    "typescript": ["tdd", "debugging", ...],                     │
│    "python": ["tdd", "debugging", ...],                         │
│    "*": ["tdd", "brainstorming", ...]  // Language-agnostic    │
│  }                                                               │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. BUILD: Create Search Index                                    │
│                                                                  │
│  {                                                               │
│    "version": "1.0.0",                                          │
│    "buildDate": "2025-11-05T12:00:00Z",                        │
│    "totalSkills": 30,                                           │
│    "skills": [                                                  │
│      {                                                          │
│        "id": "test-driven-development",                        │
│        "name": "Test-Driven Development",                      │
│        "category": "development-workflow",                     │
│        "tags": ["tdd", "testing"],                             │
│        "description": "...",                                   │
│        "searchText": "test driven development...",             │
│        "path": "development-workflow/tdd",                     │
│        "portability": 100,                                      │
│        "complexity": "low"                                      │
│      },                                                         │
│      ...                                                        │
│    ],                                                           │
│    "categories": {...},                                         │
│    "tags": {...},                                               │
│    "languages": {...}                                           │
│  }                                                              │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. WRITE: Output JSON Files                                      │
│                                                                  │
│  website/src/data/                                               │
│  ├── skills.json      ← Main search index                       │
│  ├── categories.json  ← Category metadata                       │
│  └── tags.json        ← Tag relationships                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## Website User Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. USER LANDS ON PAGE                                            │
│                                                                  │
│  https://username.gitlab.io/copilot-skills-library/            │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ 🤖 Copilot Skills Library                              │    │
│  │ Professional skills for GitHub Copilot Chatmode        │    │
│  │                                                         │    │
│  │ [Search skills...]                          [🔍]       │    │
│  └────────────────────────────────────────────────────────┘    │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. LOAD DATA                                                     │
│                                                                  │
│  fetch('/data/skills.json')                                     │
│  ↓                                                               │
│  Initialize Fuse.js search                                      │
│  ↓                                                               │
│  Render all skills (default view)                               │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. BROWSE: User Clicks Tab                                       │
│                                                                  │
│  [All] [Development Workflow] [Git] [Testing]                   │
│           ↑ User clicks                                          │
│                                                                  │
│  Filter skills by category = "development-workflow"             │
│  ↓                                                               │
│  Show only matching skills                                      │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. SEARCH: User Types Query                                      │
│                                                                  │
│  Input: "test debug"                                            │
│  ↓                                                               │
│  fuse.search("test debug")                                      │
│  ↓                                                               │
│  Results: [                                                     │
│    {skill: "test-driven-development", score: 0.1},             │
│    {skill: "systematic-debugging", score: 0.2},                │
│    {skill: "test-fixing", score: 0.3}                          │
│  ]                                                              │
│  ↓                                                               │
│  Display results sorted by relevance                            │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. FILTER: User Applies Filters                                  │
│                                                                  │
│  ☑ TypeScript                                                   │
│  ☐ Python                                                       │
│  Portability: [=========>    ] 90%                              │
│  ☑ Low complexity                                               │
│                                                                  │
│  Apply filters to current results:                              │
│  skills.filter(s =>                                             │
│    s.languages.includes('typescript') &&                        │
│    s.portability >= 90 &&                                       │
│    s.complexity === 'low'                                       │
│  )                                                              │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. VIEW DETAILS: User Clicks Skill                               │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ Test-Driven Development                                 │    │
│  │ ──────────────────────────────────────────────────────  │    │
│  │                                                         │    │
│  │ Category: Development Workflow                          │    │
│  │ Portability: 100% • Complexity: Low                     │    │
│  │                                                         │    │
│  │ Description:                                            │    │
│  │ Enforces RED-GREEN-REFACTOR TDD cycle...               │    │
│  │                                                         │    │
│  │ [View Full Prompt] [Copy to Clipboard]                 │    │
│  │                                                         │    │
│  │ Examples:                                               │    │
│  │ • TypeScript                                           │    │
│  │ • Python                                               │    │
│  │ • Java                                                 │    │
│  └────────────────────────────────────────────────────────┘    │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ 7. COPY: User Copies Prompt                                      │
│                                                                  │
│  User clicks "Copy to Clipboard"                                │
│  ↓                                                               │
│  fetch('/skills/development-workflow/tdd/prompt.md')           │
│  ↓                                                               │
│  navigator.clipboard.writeText(promptContent)                  │
│  ↓                                                               │
│  Show toast: "✓ Prompt copied to clipboard!"                   │
│  ↓                                                               │
│  User can paste into Copilot Chat                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## CI/CD Pipeline Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ TRIGGER: Git Push to main branch                                │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 1: Validate                                                │
│                                                                  │
│  Job: validate:skills                                            │
│  ├─ npm ci                                                       │
│  ├─ npm run validate:all                                        │
│  │  ├─ Check each skill.json schema                            │
│  │  ├─ Validate prompt.md exists                               │
│  │  └─ Check for TODOs                                         │
│  └─ Exit if validation fails                                    │
│                                                                  │
│  Job: lint                                                       │
│  ├─ npm run lint                                                │
│  └─ Check code quality                                          │
└──────────────┬──────────────────────────────────────────────────┘
               │ ✓ Pass
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 2: Build                                                   │
│                                                                  │
│  Job: build:index                                                │
│  ├─ Scan all skills                                             │
│  ├─ Generate search index                                       │
│  ├─ Create skills.json                                          │
│  └─ Artifact: website/src/data/*.json                           │
│                                                                  │
│  Job: build:website                                              │
│  ├─ Copy HTML/CSS/JS                                            │
│  ├─ Bundle assets                                               │
│  ├─ Minify files                                                │
│  └─ Artifact: website/public/                                   │
└──────────────┬──────────────────────────────────────────────────┘
               │ ✓ Artifacts ready
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 3: Test                                                    │
│                                                                  │
│  Job: test:unit                                                  │
│  ├─ Run unit tests                                              │
│  └─ Generate coverage report                                    │
│                                                                  │
│  Job: test:e2e                                                   │
│  ├─ Start local server                                          │
│  ├─ Run Playwright tests                                        │
│  │  ├─ Test search                                             │
│  │  ├─ Test filtering                                          │
│  │  ├─ Test navigation                                         │
│  │  └─ Test skill details                                      │
│  └─ Capture screenshots                                         │
└──────────────┬──────────────────────────────────────────────────┘
               │ ✓ All tests pass
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 4: Deploy                                                  │
│                                                                  │
│  Job: pages                                                      │
│  ├─ Create public/ directory                                    │
│  ├─ Copy website/public/* to public/                           │
│  ├─ Create artifact                                             │
│  └─ GitLab deploys to Pages                                     │
│                                                                  │
│  Result:                                                         │
│  → Site live at username.gitlab.io/copilot-skills-library      │
└─────────────────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ NOTIFICATION                                                     │
│                                                                  │
│  ✓ Pipeline passed                                              │
│  ✓ Deployed to production                                       │
│  → View site: [link]                                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Dependencies

```
┌─────────────────────────────────────────────────────────────────┐
│                    Component Dependency Graph                    │
└─────────────────────────────────────────────────────────────────┘

website/src/scripts/app.js
├─── imports: search.js
│    └─── Fuse.js (npm package)
│
├─── imports: navigation.js
│    └─── filters.js
│
├─── imports: components/skill-card.js
│    └─── templates/skill-card.html
│
└─── fetches: /data/skills.json
     ├─── Generated by: tools/indexer/
     └─── Source: skills/**/skill.json

tools/converter/src/cli.ts
├─── imports: parsers/claude-parser.ts
│    ├─── gray-matter (npm)
│    └─── js-yaml (npm)
│
├─── imports: generators/copilot-generator.ts
│    └─── marked (npm)
│
└─── imports: validators/skill-validator.ts
     └─── ajv (npm)

tools/indexer/src/build-index.ts
├─── imports: glob (npm)
├─── reads: skills/**/skill.json
└─── writes: website/src/data/*.json
```

---

## File Structure & Relationships

```
Repository Root
│
├─── skills/ ─────────────────┐
│    └── [category]/          │
│        └── [skill-name]/    │  Input to
│            ├── skill.json ──┤  Indexer
│            ├── prompt.md    │
│            └── examples/    │
│                             │
├─── tools/ ─────────────────┤
│    ├── converter/ ──────────┤  Produces
│    │   └── Creates skills   │  skills/
│    │                        │
│    ├── indexer/ ────────────┤  Consumes
│    │   └── Reads skills ────┤  skills/
│    │       Outputs JSON     │  Produces
│    │                        │  data files
│    └── stats/               │
│        └── Analyzes skills  │
│                             │
├─── website/ ───────────────┤
│    ├── src/ ────────────────┤  Consumes
│    │   ├── data/ ───────────┤  indexer
│    │   │   └── *.json ──────┤  output
│    │   ├── scripts/         │
│    │   │   └── Loads data   │
│    │   └── index.html       │
│    └── public/ (built)      │
│                             │
└─── .gitlab-ci.yml ──────────┘
     Orchestrates:
     1. Validation
     2. Build (indexer)
     3. Test
     4. Deploy (to Pages)
```

---

## Technology Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                      Technology Stack                            │
└─────────────────────────────────────────────────────────────────┘

Backend (Build Tools):
├── Runtime: Node.js 20
├── Language: TypeScript 5
├── CLI Framework: Commander.js
├── Markdown: marked
├── YAML: js-yaml, gray-matter
├── Validation: Ajv (JSON Schema)
└── File System: Node fs, glob

Frontend (Website):
├── HTML5
├── CSS3 (Modern features)
├── JavaScript (ES2022)
├── Search: Fuse.js
└── Build: Custom static site generator

Infrastructure:
├── Repository: GitLab
├── CI/CD: GitLab CI
├── Hosting: GitLab Pages
└── Domain: [Optional] Custom domain

Development:
├── Testing: Vitest (unit), Playwright (e2e)
├── Linting: ESLint + Prettier
└── Version Control: Git
```

---

## Performance Considerations

### Build Time

```
Typical pipeline execution:
├── Validate: 1-2 minutes
├── Build: 2-3 minutes
│   ├── Index generation: 30s (for 30 skills)
│   └── Website build: 1-2 minutes
├── Test: 3-5 minutes
│   ├── Unit tests: 30s
│   └── E2E tests: 2-4 minutes
└── Deploy: 1 minute

Total: ~8-12 minutes
```

### Website Performance

```
Initial Load:
├── HTML: ~5 KB
├── CSS: ~10 KB
├── JavaScript: ~30 KB
├── skills.json: ~50 KB (30 skills)
└── Total: ~95 KB

Time to Interactive:
├── First Paint: <1s
├── First Contentful Paint: <1.5s
└── Time to Interactive: <2s

Search Performance:
├── Index load: <100ms
└── Search query: <50ms
```

---

## Scalability

### Skills Growth

```
Current: 30 skills
├── Index size: ~50 KB
├── Build time: ~30s
└── Search: <50ms

At 100 skills:
├── Index size: ~150 KB
├── Build time: ~2 minutes
└── Search: <100ms

At 300 skills:
├── Index size: ~500 KB
├── Build time: ~5 minutes
└── Search: ~150ms
```

**Optimization strategies**:

- Lazy load skill details
- Paginate search results
- Cache index in service worker
- Use CDN for static assets

---

## Security Model

```
┌─────────────────────────────────────────────────────────────────┐
│                      Security Layers                             │
└─────────────────────────────────────────────────────────────────┘

1. Input Validation
   ├── Schema validation for all skills
   ├── No arbitrary code execution
   └── Sanitize all markdown content

2. Build Process
   ├── Automated dependency scanning
   ├── No secrets in repository
   └── Signed commits (optional)

3. Website
   ├── Static content only (no server)
   ├── CSP headers (via GitLab Pages)
   ├── HTTPS only
   └── No user input stored

4. CI/CD
   ├── Branch protection on main
   ├── Required reviews for MRs
   ├── Automated security scanning
   └── Dependency updates (Renovate)
```

---

## Monitoring & Analytics

```
Metrics to Track:

Repository:
├── Stars, forks, issues
├── Contributors
├── Merge request velocity
└── Code coverage

Website:
├── Page views
├── Unique visitors
├── Average session duration
├── Bounce rate
├── Top skills viewed
└── Search queries

Quality:
├── Build success rate
├── Test pass rate
├── Deployment frequency
└── Mean time to recovery
```

---

This architecture provides:
✅ Clear separation of concerns
✅ Scalable design
✅ Automated workflows
✅ Fast website performance
✅ Easy maintenance
✅ Community contribution path

The system is designed to grow from 30 to 300+ skills while maintaining performance and usability.
