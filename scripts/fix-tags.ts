import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const tagMapping: Record<string, string> = {
  'senior-devops': 'CI CD Pipeline',
  'finishing-a-development-branch': 'CI CD Pipeline',
  'using-git-worktrees': 'CI CD Pipeline',
  'sharing-skills': 'CI CD Pipeline',
  'test-driven-development': 'Testing',
  'testing-anti-patterns': 'Testing',
  'testing-skills-with-subagents': 'Testing',
  'condition-based-waiting': 'Testing',
  'webapp-testing': 'Testing',
  'senior-qa': 'Testing',
  'verification-before-completion': 'Testing',
  'code-reviewer': 'Code Quality',
  'receiving-code-review': 'Code Quality',
  'requesting-code-review': 'Code Quality',
  'systematic-debugging': 'Code Quality',
  'root-cause-tracing': 'Code Quality',
  'defense-in-depth': 'Code Quality',
  'senior-security': 'Code Quality',
  'senior-secops': 'Code Quality',
  'senior-architect': 'Code Quality',
  'senior-backend': 'Code Quality',
  'senior-frontend': 'Code Quality',
  'senior-fullstack': 'Code Quality',
  'dispatching-parallel-agents': 'Code Quality',
  'subagent-driven-development': 'Code Quality',
  'using-superpowers': 'Code Quality',
  'gdpr-dsgvo-expert': 'Code Quality',
  'information-security-manager-iso27001': 'Code Quality',
  'isms-audit-expert': 'Code Quality',
  'agile-product-owner': 'Product',
  'product-manager-toolkit': 'Product',
  'product-strategist': 'Product',
  'brainstorming': 'Product',
  'writing-plans': 'Product',
  'executing-plans': 'Product',
  'ux-researcher-designer': 'Product',
  'ui-design-system': 'Product',
  'docx': 'Product',
  'pdf': 'Product',
  'pptx': 'Product',
  'xlsx': 'Product',
  'canvas-design': 'Product',
  'brand-guidelines': 'Product',
  'internal-comms': 'Product',
  'theme-factory': 'Product',
  'slack-gif-creator': 'Product',
  'ceo-advisor': 'Product',
  'cto-advisor': 'Product',
  'content-creator': 'Product',
  'marketing-demand-acquisition': 'Product',
  'marketing-strategy-pmm': 'Product',
  'capa-officer': 'Product',
  'fda-consultant-specialist': 'Product',
  'mdr-745-specialist': 'Product',
  'qms-audit-expert': 'Product',
  'quality-documentation-manager': 'Product',
  'quality-manager-qms-iso13485': 'Product',
  'quality-manager-qmr': 'Product',
  'regulatory-affairs-head': 'Product',
  'risk-management-specialist': 'Product',
  'mcp-builder': 'AI Engineering',
  'senior-prompt-engineer': 'AI Engineering',
  'senior-ml-engineer': 'AI Engineering',
  'senior-data-scientist': 'AI Engineering',
  'senior-data-engineer': 'AI Engineering',
  'senior-computer-vision': 'AI Engineering',
  'skill-creator': 'AI Engineering',
  'writing-skills': 'AI Engineering',
  'artifacts-builder': 'AI Engineering',
  'template-skill': 'AI Engineering',
  'algorithmic-art': 'AI Engineering',
};

function updateMetadataFile(filePath: string) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const metadata = JSON.parse(content);

  const chatmodeId = metadata.id;
  const newTag = tagMapping[chatmodeId];

  if (newTag) {
    metadata.tags = [newTag];
    metadata.category = newTag;

    fs.writeFileSync(filePath, JSON.stringify(metadata, null, 2) + '\n');
    console.log(`✓ ${chatmodeId} → ${newTag}`);
  } else {
    console.log(`⚠ No mapping for ${chatmodeId}`);
  }
}

function processDirectory(dir: string) {
  if (!fs.existsSync(dir)) {
    return;
  }

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      processDirectory(fullPath);
    } else if (entry.name === 'metadata.json') {
      updateMetadataFile(fullPath);
    }
  }
}

console.log('Fixing chatmodes/...');
processDirectory(path.join(__dirname, '../chatmodes/generated'));

console.log('\nFixing frontend/public/chatmodes/...');
processDirectory(path.join(__dirname, '../frontend/public/chatmodes/generated'));

console.log('\n✅ Done!');

