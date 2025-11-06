# Part 2: One-Click Installation System & Frontend Design

---

## Part 5: One-Click Installation System

### Goal

Users should be able to install chatmode files directly into their workspace with a single click from the website.

### Installation Methods

```
┌─────────────────────────────────────────────────────────────────┐
│               Installation Flow Options                          │
└─────────────────────────────────────────────────────────────────┘

Method 1: Browser Download + VS Code Extension
├── User clicks "Install" button
├── Browser downloads .chatmode.md file
├── VS Code extension watches Downloads folder
├── Automatically moves file to .github/chatmodes/
└── Shows notification in VS Code

Method 2: Copy to Clipboard + Command Palette
├── User clicks "Copy Install Command"
├── Command copied to clipboard
├── User opens VS Code Command Palette
├── Pastes and runs command
└── Chatmode installed

Method 3: GitHub Action Install
├── User clicks "Install via GitHub"
├── Creates PR to their repo
├── Adds chatmode file to .github/chatmodes/
├── User reviews and merges PR
└── Chatmode available in workspace

Method 4: Direct Download
├── User clicks "Download"
├── File downloads to Downloads folder
├── User manually copies to .github/chatmodes/
└── Simple, works everywhere
```

### Implementation: Method 1 (Browser Download)

```typescript
// website/src/scripts/installer.ts

export class ChatmodeInstaller {
  /**
   * Install a chatmode file via browser download
   */
  async installViaDownload(chatmodeName: string): Promise<void> {
    // Fetch the chatmode file
    const response = await fetch(`/chatmodes/${chatmodeName}.chatmode.md`);
    const content = await response.text();

    // Create blob and download
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${chatmodeName}.chatmode.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Show instructions
    this.showInstallInstructions(chatmodeName);
  }

  private showInstallInstructions(chatmodeName: string): void {
    const modal = document.createElement('div');
    modal.className = 'install-modal';
    modal.innerHTML = `
      <div class="modal-content">
        <h3>✅ Downloaded: ${chatmodeName}</h3>
        
        <p>To complete installation:</p>
        
        <ol>
          <li>Open your workspace in VS Code</li>
          <li>Create folder: <code>.github/chatmodes/</code></li>
          <li>Move the downloaded file to this folder</li>
          <li>Restart VS Code or run: <code>Developer: Reload Window</code></li>
          <li>Access via Copilot Chat mode selector</li>
        </ol>
        
        <div class="modal-actions">
          <button onclick="this.closest('.install-modal').remove()">
            Got it!
          </button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
  }
}
```

### Implementation: Method 2 (Copy Command)

```typescript
// website/src/scripts/installer.ts (continued)

export class ChatmodeInstaller {
  /**
   * Generate installation command for Command Palette
   */
  async copyInstallCommand(chatmodeName: string): Promise<void> {
    const fileUrl = `${window.location.origin}/chatmodes/${chatmodeName}.chatmode.md`;
    
    // Generate curl command to download directly to .github/chatmodes/
    const command = `
# Run this in your project root
mkdir -p .github/chatmodes && \\
curl -o .github/chatmodes/${chatmodeName}.chatmode.md \\
  ${fileUrl}
    `.trim();

    await navigator.clipboard.writeText(command);

    this.showToast('✅ Install command copied to clipboard!');
  }

  /**
   * Generate npm install command
   */
  async copyNpmInstallCommand(chatmodeName: string): Promise<void> {
    const command = `npx @copilot-skills/cli install ${chatmodeName}`;
    
    await navigator.clipboard.writeText(command);
    
    this.showToast('✅ npm command copied to clipboard!');
  }

  private showToast(message: string): void {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
}
```

### Implementation: Method 3 (GitHub Action)

```typescript
// website/src/scripts/github-installer.ts

export class GitHubInstaller {
  /**
   * Install via creating a PR on user's repository
   */
  async installViaGitHub(chatmodeName: string, repoUrl: string): Promise<void> {
    // Parse repo URL
    const { owner, repo } = this.parseGitHubUrl(repoUrl);
    
    if (!owner || !repo) {
      alert('Please enter a valid GitHub repository URL');
      return;
    }

    // Get the chatmode content
    const response = await fetch(`/chatmodes/${chatmodeName}.chatmode.md`);
    const content = await response.text();

    // Create GitHub PR URL with pre-filled file
    const branch = `add-chatmode-${chatmodeName}`;
    const filePath = `.github/chatmodes/${chatmodeName}.chatmode.md`;
    const message = `Add ${chatmodeName} chatmode`;

    const encodedContent = btoa(content);
    const prUrl = this.createGitHubPRUrl({
      owner,
      repo,
      branch,
      filePath,
      content: encodedContent,
      message,
    });

    // Open GitHub in new tab
    window.open(prUrl, '_blank');
  }

  private parseGitHubUrl(url: string): { owner: string; repo: string } {
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    return {
      owner: match?.[1] || '',
      repo: match?.[2]?.replace('.git', '') || '',
    };
  }

  private createGitHubPRUrl(params: {
    owner: string;
    repo: string;
    branch: string;
    filePath: string;
    content: string;
    message: string;
  }): string {
    // Use GitHub's file creation flow
    const base = `https://github.com/${params.owner}/${params.repo}`;
    
    // Parameters for new file creation
    const queryParams = new URLSearchParams({
      filename: params.filePath,
      value: params.content,
      message: params.message,
      branch: params.branch,
    });

    return `${base}/new/main?${queryParams.toString()}`;
  }
}
```

### Installation Widget HTML

```html
<!-- website/src/components/install-widget.html -->

<div class="install-widget">
  <h4>📥 Install This Chatmode</h4>
  
  <div class="install-options">
    <!-- Option 1: Direct Download -->
    <button class="install-btn primary" onclick="installer.installViaDownload(chatmodeName)">
      <span class="icon">⬇️</span>
      <div class="btn-content">
        <strong>Quick Download</strong>
        <small>Download and manually copy</small>
      </div>
    </button>

    <!-- Option 2: Copy Command -->
    <button class="install-btn" onclick="installer.copyInstallCommand(chatmodeName)">
      <span class="icon">📋</span>
      <div class="btn-content">
        <strong>Copy Command</strong>
        <small>Terminal install command</small>
      </div>
    </button>

    <!-- Option 3: GitHub PR -->
    <button class="install-btn" onclick="showGitHubInstaller()">
      <span class="icon">🔀</span>
      <div class="btn-content">
        <strong>Install via GitHub</strong>
        <small>Create PR to your repo</small>
      </div>
    </button>

    <!-- Option 4: View Raw -->
    <button class="install-btn" onclick="window.open(chatmodeRawUrl)">
      <span class="icon">👁️</span>
      <div class="btn-content">
        <strong>View Raw</strong>
        <small>See the file content</small>
      </div>
    </button>
  </div>

  <div class="install-instructions">
    <details>
      <summary>📖 Manual Installation Instructions</summary>
      <ol>
        <li>Create <code>.github/chatmodes/</code> in your workspace</li>
        <li>Download the <code>.chatmode.md</code> file</li>
        <li>Move it to <code>.github/chatmodes/</code></li>
        <li>Reload VS Code</li>
        <li>Access via Copilot Chat mode selector</li>
      </ol>
    </details>
  </div>
</div>
```

---

## Part 6: Frontend Design - Display Chatmode Files Directly

### Design Philosophy

**OLD APPROACH** (❌ Don't do this):
```
"This is a Claude skill that has been converted to Copilot chatmode"
"Original source: obra/superpowers"
"Conversion date: 2025-11-05"
```

**NEW APPROACH** (✅ Do this):
```
Display the chatmode file directly as if it's native content
Show the actual markdown that users will use
Focus on what it does, not where it came from
```

### Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                         Header                                   │
│  🤖 GitHub Copilot Chatmodes                                    │
│  [Search...................................................] 🔍   │
└─────────────────────────────────────────────────────────────────┘
│                                                                  │
│  ┌───────────────────┬─────────────────────────────────────┐   │
│  │  Categories       │  Chatmode Preview                    │   │
│  │                   │                                       │   │
│  │  • Development    │  # test-driven-development          │   │
│  │  • Testing        │                                       │   │
│  │  • Debugging      │  Enforce RED-GREEN-REFACTOR TDD     │   │
│  │  • Git Workflow   │  cycle for feature implementation.   │   │
│  │  • Collaboration  │                                       │   │
│  │  • Planning       │  ---                                 │   │
│  │                   │                                       │   │
│  ├───────────────────┤  You are a specialized assistant     │   │
│  │  Chatmodes (30)   │  for test-driven development...     │   │
│  │                   │                                       │   │
│  │  ✓ TDD            │  ## Your Capabilities               │   │
│  │  • Debugging      │  - Enforce RED-GREEN-REFACTOR       │   │
│  │  • Code Review    │  - Guide through TDD workflow       │   │
│  │  • Planning       │  - Ensure tests before code         │   │
│  │  • Git Workflow   │                                       │   │
│  │  ...              │  ## Guidelines                       │   │
│  │                   │  ...                                 │   │
│  └───────────────────┴─────────────────────────────────────┘   │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  📥 Install This Chatmode                                 │  │
│  │  [Quick Download] [Copy Command] [GitHub PR]             │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Chatmode Display Component

```typescript
// website/src/components/chatmode-display.ts

export class ChatmodeDisplay extends HTMLElement {
  private chatmode: Chatmode;

  connectedCallback() {
    this.render();
  }

  set chatmodeData(data: Chatmode) {
    this.chatmode = data;
    this.render();
  }

  private render() {
    if (!this.chatmode) return;

    this.innerHTML = `
      <div class="chatmode-display">
        <!-- Header -->
        <header class="chatmode-header">
          <h1>${this.chatmode.name}</h1>
          <p class="description">${this.chatmode.frontmatter.description}</p>
          
          <div class="meta">
            ${this.renderToolBadges()}
            ${this.renderModelBadge()}
          </div>
        </header>

        <!-- Markdown Content (Syntax Highlighted) -->
        <div class="chatmode-content">
          ${this.renderMarkdownWithSyntaxHighlight(this.chatmode.content)}
        </div>

        <!-- Install Widget -->
        <div class="install-section">
          ${this.renderInstallWidget()}
        </div>

        <!-- Footer (minimal) -->
        <footer class="chatmode-footer">
          <a href="${this.chatmode.rawUrl}" target="_blank">
            View Raw File
          </a>
          <span class="separator">•</span>
          <a href="${this.chatmode.sourceUrl}" target="_blank">
            Source
          </a>
        </footer>
      </div>
    `;

    this.attachEventListeners();
  }

  private renderToolBadges(): string {
    if (!this.chatmode.frontmatter.tools) return '';

    return this.chatmode.frontmatter.tools
      .map(tool => `<span class="badge tool">${tool}</span>`)
      .join('');
  }

  private renderModelBadge(): string {
    if (!this.chatmode.frontmatter.model) return '';

    return `<span class="badge model">${this.chatmode.frontmatter.model}</span>`;
  }

  private renderMarkdownWithSyntaxHighlight(content: string): string {
    // Use marked with syntax highlighting
    marked.setOptions({
      highlight: (code, lang) => {
        if (lang && hljs.getLanguage(lang)) {
          return hljs.highlight(code, { language: lang }).value;
        }
        return code;
      },
    });

    return marked.parse(content);
  }

  private renderInstallWidget(): string {
    return `
      <div class="install-widget">
        <h3>📥 Install This Chatmode</h3>
        <div class="install-buttons">
          <button 
            class="btn-primary" 
            data-action="download"
          >
            ⬇️ Download
          </button>
          <button 
            class="btn-secondary" 
            data-action="copy-command"
          >
            📋 Copy Install Command
          </button>
          <button 
            class="btn-secondary" 
            data-action="github-pr"
          >
            🔀 Install via GitHub
          </button>
        </div>
        <details class="install-help">
          <summary>Need help installing?</summary>
          <div class="help-content">
            <ol>
              <li>Download the chatmode file</li>
              <li>Create <code>.github/chatmodes/</code> in your workspace</li>
              <li>Move the file to this folder</li>
              <li>Reload VS Code</li>
              <li>Select the mode in Copilot Chat</li>
            </ol>
          </div>
        </details>
      </div>
    `;
  }

  private attachEventListeners() {
    // Download button
    this.querySelector('[data-action="download"]')?.addEventListener('click', () => {
      installer.installViaDownload(this.chatmode.id);
    });

    // Copy command button
    this.querySelector('[data-action="copy-command"]')?.addEventListener('click', () => {
      installer.copyInstallCommand(this.chatmode.id);
    });

    // GitHub PR button
    this.querySelector('[data-action="github-pr"]')?.addEventListener('click', () => {
      this.showGitHubInstallDialog();
    });
  }

  private showGitHubInstallDialog() {
    const repoUrl = prompt('Enter your GitHub repository URL:');
    if (repoUrl) {
      const githubInstaller = new GitHubInstaller();
      githubInstaller.installViaGitHub(this.chatmode.id, repoUrl);
    }
  }
}

customElements.define('chatmode-display', ChatmodeDisplay);
```

### Chatmode List Component

```typescript
// website/src/components/chatmode-list.ts

export class ChatmodeList extends HTMLElement {
  private chatmodes: Chatmode[] = [];
  private filteredChatmodes: Chatmode[] = [];

  connectedCallback() {
    this.loadChatmodes();
  }

  private async loadChatmodes() {
    const response = await fetch('/data/chatmodes.json');
    const data = await response.json();
    
    this.chatmodes = data.chatmodes;
    this.filteredChatmodes = this.chatmodes;
    
    this.render();
  }

  private render() {
    this.innerHTML = `
      <div class="chatmode-list">
        ${this.filteredChatmodes.map(chatmode => this.renderCard(chatmode)).join('')}
      </div>
    `;

    this.attachCardClickHandlers();
  }

  private renderCard(chatmode: Chatmode): string {
    return `
      <article class="chatmode-card" data-id="${chatmode.id}">
        <h3>${chatmode.name}</h3>
        <p class="description">${chatmode.frontmatter.description}</p>
        
        <div class="tools">
          ${chatmode.frontmatter.tools?.map(t => 
            `<span class="tool-badge">${t}</span>`
          ).join('') || ''}
        </div>
        
        <div class="actions">
          <button class="btn-view">View</button>
          <button class="btn-install">⬇️ Install</button>
        </div>
      </article>
    `;
  }

  private attachCardClickHandlers() {
    this.querySelectorAll('.chatmode-card').forEach(card => {
      card.querySelector('.btn-view')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = card.getAttribute('data-id');
        this.viewChatmode(id!);
      });

      card.querySelector('.btn-install')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = card.getAttribute('data-id');
        installer.installViaDownload(id!);
      });
    });
  }

  private viewChatmode(id: string) {
    window.location.hash = `#chatmode/${id}`;
  }

  filter(query: string, category?: string, tools?: string[]) {
    this.filteredChatmodes = this.chatmodes.filter(chatmode => {
      // Text search
      if (query) {
        const searchText = (
          chatmode.name + 
          chatmode.frontmatter.description + 
          chatmode.content
        ).toLowerCase();
        
        if (!searchText.includes(query.toLowerCase())) {
          return false;
        }
      }

      // Category filter
      if (category && chatmode.category !== category) {
        return false;
      }

      // Tools filter
      if (tools && tools.length > 0) {
        const hasAllTools = tools.every(tool =>
          chatmode.frontmatter.tools?.includes(tool)
        );
        if (!hasAllTools) {
          return false;
        }
      }

      return true;
    });

    this.render();
  }
}

customElements.define('chatmode-list', ChatmodeList);
```

### Main Application

```typescript
// website/src/scripts/app.ts

class ChatmodeApp {
  private router: Router;
  private chatmodeList: ChatmodeList;
  private chatmodeDisplay: ChatmodeDisplay;

  constructor() {
    this.router = new Router();
    this.setupRoutes();
    this.initializeComponents();
    this.setupSearch();
  }

  private setupRoutes() {
    this.router.on('/', () => this.showList());
    this.router.on('/chatmode/:id', (params) => this.showChatmode(params.id));
    this.router.on('/category/:category', (params) => this.showCategory(params.category));
  }

  private initializeComponents() {
    this.chatmodeList = document.querySelector('chatmode-list')!;
    this.chatmodeDisplay = document.querySelector('chatmode-display')!;
  }

  private setupSearch() {
    const searchInput = document.getElementById('search-input') as HTMLInputElement;
    
    searchInput.addEventListener('input', (e) => {
      const query = (e.target as HTMLInputElement).value;
      this.chatmodeList.filter(query);
    });
  }

  private showList() {
    document.querySelector('.list-view')?.classList.remove('hidden');
    document.querySelector('.detail-view')?.classList.add('hidden');
  }

  private async showChatmode(id: string) {
    const response = await fetch(`/chatmodes/${id}.json`);
    const chatmode = await response.json();
    
    this.chatmodeDisplay.chatmodeData = chatmode;
    
    document.querySelector('.list-view')?.classList.add('hidden');
    document.querySelector('.detail-view')?.classList.remove('hidden');
  }

  private showCategory(category: string) {
    this.chatmodeList.filter('', category);
  }
}

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
  new ChatmodeApp();
});
```

---

## Part 7: Data Structure for Frontend

### Chatmode JSON Format

```json
{
  "id": "test-driven-development",
  "name": "Test-Driven Development",
  "filename": "test-driven-development.chatmode.md",
  "category": "development-workflow",
  "frontmatter": {
    "description": "Enforce RED-GREEN-REFACTOR TDD cycle for feature implementation",
    "tools": ["codebase", "editFiles", "terminal"]
  },
  "content": "# Test-Driven Development\n\nYou are a specialized assistant...",
  "rawUrl": "/chatmodes/test-driven-development.chatmode.md",
  "sourceUrl": "https://github.com/obra/superpowers/tree/main/skills/testing/test-driven-development"
}
```

### Index JSON Format

```json
{
  "version": "1.0.0",
  "buildDate": "2025-11-05T12:00:00Z",
  "totalChatmodes": 30,
  "chatmodes": [
    {
      "id": "test-driven-development",
      "name": "Test-Driven Development",
      "category": "development-workflow",
      "description": "Enforce RED-GREEN-REFACTOR TDD cycle",
      "tools": ["codebase", "editFiles", "terminal"],
      "searchText": "test driven development tdd red green refactor...",
      "path": "test-driven-development.chatmode.md"
    }
  ],
  "categories": {
    "development-workflow": {
      "name": "Development Workflow",
      "count": 8,
      "chatmodes": ["test-driven-development", "systematic-debugging", ...]
    }
  },
  "tools": {
    "codebase": ["test-driven-development", "systematic-debugging", ...],
    "editFiles": ["test-driven-development", ...],
    "terminal": ["test-driven-development", ...]
  }
}
```

---

## Part 8: Build Process

### Generate Chatmodes + Index

```typescript
// tools/build.ts

export class ChatmodeBuilder {
  async buildAll(): Promise<void> {
    // 1. Convert all downloaded skills
    await this.convertAllSkills();

    // 2. Generate index
    await this.buildIndex();

    // 3. Copy chatmode files to public
    await this.copyChatmodesToPublic();

    // 4. Generate individual JSON files
    await this.generateIndividualJSONs();
  }

  private async convertAllSkills(): Promise<void> {
    const converter = new ChatmodeConverter();
    const skillDirs = await this.findAllSkillDirs('./downloaded-skills');

    for (const skillDir of skillDirs) {
      const chatmode = await converter.convertSkill(skillDir);
      await this.writeChatmode(chatmode);
    }
  }

  private async writeChatmode(chatmode: ChatmodeFile): Promise<void> {
    const outputPath = `./output/chatmodes/${chatmode.filename}`;
    const content = this.formatChatmodeFile(chatmode);
    
    await fs.writeFile(outputPath, content, 'utf-8');
  }

  private formatChatmodeFile(chatmode: ChatmodeFile): string {
    const yaml = require('js-yaml');
    const frontmatter = yaml.dump(chatmode.frontmatter);
    
    return `---\n${frontmatter}---\n\n${chatmode.body}`;
  }
}
```

This completes the conversion and deployment system focused on displaying chatmode files natively with one-click install options!
