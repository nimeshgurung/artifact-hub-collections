# Practical Example: Porting the Test-Driven Development Skill

This document demonstrates how to port the test-driven-development skill from Claude to GitHub Copilot chatmode, showing actual before/after code and explaining each adaptation decision.

## Source Analysis: obra/superpowers TDD Skill

### Original Claude Skill Structure

```
skills/testing/test-driven-development/
├── SKILL.md
└── (no additional resources)
```

### Original SKILL.md Content (Extracted Key Parts)

```markdown
---
name: test-driven-development
description: When implementing features or writing code, always follow test-driven development. Write tests first, then implementation. Never skip the RED phase.
---

# Test-Driven Development

## Mandatory Process

When implementing ANY feature or writing ANY code:

### RED Phase (Test First)
1. Write a failing test that captures the desired behavior
2. Run the test and confirm it fails for the right reason
3. Do NOT implement ANY functionality yet

### GREEN Phase (Make It Pass)
1. Write the minimal code needed to make the test pass
2. Run the test and confirm it passes
3. Do NOT add extra features or optimize yet

### REFACTOR Phase (Improve)
1. Clean up the implementation
2. Keep all tests passing
3. Remove duplication
4. Improve names and structure

## Non-Negotiable Rules

1. **Tests come first** - No implementation before tests
2. **Red before green** - Test must fail before implementation
3. **Minimal implementation** - Only enough to pass tests
4. **Continuous verification** - Run tests after each change
5. **Commit at green** - Commit when tests pass

## Common Failures

❌ **Writing implementation first**
- "I'll just quickly implement this..."
- NO. Tests first, always.

❌ **Skipping the red phase**
- "The test would obviously fail..."
- NO. Run it and confirm.

❌ **Over-implementing**
- "While I'm here, I'll also add..."
- NO. Minimal code only.

## Integration with Other Skills

- Works with: systematic-debugging, verification-before-completion
- Required for: All feature implementation
- Blocks: Direct implementation without tests
```

## Ported Skill for GitHub Copilot Chatmode

### Adapted Structure

```
skills/test-driven-development/
├── skill.json           # Metadata and configuration
├── instructions.md      # Main workflow instructions
├── examples/           # Language-specific examples
│   ├── typescript.md
│   ├── python.md
│   ├── java.md
│   └── csharp.md
└── templates/          # Test templates
    └── test-patterns.md
```

### skill.json

```json
{
  "id": "test-driven-development",
  "version": "1.0.0",
  "name": "Test-Driven Development",
  "shortName": "TDD",
  "description": "Enforces RED-GREEN-REFACTOR cycle for test-driven development. Prevents implementation without tests.",
  "author": "Adapted from obra/superpowers",
  "license": "MIT",
  "category": "development-workflow",
  
  "triggers": {
    "keywords": {
      "strong": [
        "TDD",
        "test first",
        "test driven",
        "red green refactor",
        "write tests first"
      ],
      "medium": [
        "implement feature",
        "add functionality",
        "create component",
        "build module"
      ],
      "weak": [
        "write code",
        "add code",
        "implement"
      ]
    },
    
    "patterns": [
      {
        "regex": "implement\\s+(?:a\\s+)?(?:new\\s+)?(?:feature|functionality|component|module)",
        "weight": "high"
      },
      {
        "regex": "add\\s+(?:a\\s+)?(?:new\\s+)?(?:feature|function|method|class)",
        "weight": "medium"
      },
      {
        "regex": "(?:create|build|develop)\\s+",
        "weight": "low"
      }
    ],
    
    "contexts": {
      "workspace_has_tests": {
        "description": "Workspace contains test files",
        "file_patterns": [
          "**/*.test.*",
          "**/*.spec.*",
          "**/*_test.*",
          "**/test_*.py",
          "**/tests/**/*",
          "**/test/**/*"
        ],
        "weight": "medium"
      },
      
      "editing_implementation": {
        "description": "User is editing implementation code (not test code)",
        "exclude_patterns": [
          "**/*.test.*",
          "**/*.spec.*",
          "**/*_test.*"
        ],
        "weight": "high"
      },
      
      "feature_branch": {
        "description": "On a feature branch",
        "git_branch_patterns": [
          "feature/*",
          "feat/*"
        ],
        "weight": "low"
      }
    },
    
    "auto_activate": {
      "when": [
        "before_code_generation",
        "on_file_create",
        "on_method_implementation"
      ],
      "unless": [
        "in_test_file",
        "refactoring_only",
        "documentation_only"
      ]
    }
  },
  
  "config": {
    "enforcement_level": "strict",
    "mandatory": true,
    "priority": 100,
    "composable": true,
    "can_be_overridden": false,
    "progressive_disclosure": true,
    "remember_phase": true
  },
  
  "dependencies": {
    "vscode_apis": [
      "testing",
      "terminal", 
      "workspace",
      "commands",
      "window"
    ],
    "min_vscode_version": "1.80.0",
    "optional_extensions": [
      "ms-vscode.test-adapter-converter"
    ]
  },
  
  "integrations": {
    "vscode_testing": {
      "enabled": true,
      "actions": [
        "run_tests",
        "debug_tests",
        "watch_tests"
      ]
    },
    "terminal": {
      "enabled": true,
      "preferred_shell": "auto"
    },
    "git": {
      "enabled": true,
      "auto_commit": false,
      "commit_template": "test: {message}"
    }
  },
  
  "workflow": {
    "phases": {
      "RED": {
        "order": 1,
        "name": "Write Failing Test",
        "required": true,
        "verification": "test_must_fail",
        "next_phase_condition": "test_fails"
      },
      "GREEN": {
        "order": 2,
        "name": "Make Test Pass",
        "required": true,
        "verification": "test_must_pass",
        "next_phase_condition": "all_tests_pass"
      },
      "REFACTOR": {
        "order": 3,
        "name": "Improve Code",
        "required": false,
        "verification": "tests_still_pass",
        "next_phase_condition": "user_satisfied"
      }
    },
    
    "phase_transitions": {
      "strict_ordering": true,
      "skip_allowed": ["REFACTOR"],
      "repeat_allowed": true
    },
    
    "quality_gates": [
      {
        "name": "test_exists",
        "phase": "RED",
        "check": "test_file_created",
        "blocking": true
      },
      {
        "name": "test_runs",
        "phase": "RED",
        "check": "test_executed",
        "blocking": true
      },
      {
        "name": "test_fails_correctly",
        "phase": "RED",
        "check": "failure_for_expected_reason",
        "blocking": true
      },
      {
        "name": "all_tests_pass",
        "phase": "GREEN",
        "check": "zero_failures",
        "blocking": true
      },
      {
        "name": "no_test_regression",
        "phase": "REFACTOR",
        "check": "tests_still_passing",
        "blocking": true
      }
    ]
  },
  
  "language_support": {
    "typescript": {
      "test_frameworks": ["jest", "vitest", "mocha"],
      "test_patterns": ["*.test.ts", "*.spec.ts"],
      "runner_commands": {
        "jest": "npm test",
        "vitest": "npm run test",
        "mocha": "npm run test"
      }
    },
    "javascript": {
      "test_frameworks": ["jest", "mocha", "jasmine"],
      "test_patterns": ["*.test.js", "*.spec.js"],
      "runner_commands": {
        "jest": "npm test",
        "mocha": "npm run test"
      }
    },
    "python": {
      "test_frameworks": ["pytest", "unittest"],
      "test_patterns": ["test_*.py", "*_test.py"],
      "runner_commands": {
        "pytest": "pytest",
        "unittest": "python -m unittest"
      }
    },
    "java": {
      "test_frameworks": ["junit5", "junit4", "testng"],
      "test_patterns": ["*Test.java", "*Tests.java"],
      "runner_commands": {
        "junit5": "mvn test",
        "gradle": "./gradlew test"
      }
    },
    "csharp": {
      "test_frameworks": ["xunit", "nunit", "mstest"],
      "test_patterns": ["*.Tests.cs", "*Test.cs"],
      "runner_commands": {
        "dotnet": "dotnet test"
      }
    }
  },
  
  "telemetry": {
    "track_events": [
      "skill_triggered",
      "phase_transition",
      "quality_gate_passed",
      "quality_gate_failed",
      "test_run",
      "implementation_before_test_blocked"
    ],
    "track_metrics": [
      "tdd_cycle_time",
      "tests_per_feature",
      "refactor_frequency"
    ]
  }
}
```

### instructions.md

```markdown
# Test-Driven Development (TDD)

## Overview

This skill enforces the RED-GREEN-REFACTOR cycle for all feature implementation. It prevents writing implementation code before tests exist.

## Mandatory Workflow

### Phase 1: RED (Write Failing Test)

**Goal**: Create a test that defines the desired behavior

**Steps**:
1. **Understand the requirement**
   - What behavior needs to be implemented?
   - What are the inputs and expected outputs?
   - What edge cases exist?

2. **Write the test**
   - Create or open the test file
   - Write a test that captures the desired behavior
   - Use clear, descriptive test names
   - Focus on one behavior per test

3. **Run the test**
   - Execute the test suite
   - **Verify it fails**
   - Confirm it fails for the RIGHT reason (not syntax error)

4. **Checkpoint**
   - Do NOT proceed to implementation
   - Do NOT write any production code yet
   - Review the test for clarity

**Example prompts to Copilot**:
- "I need to implement a shopping cart. Let's start with TDD - write a failing test for adding items."
- "Write a test for the email validator that checks for valid format."
- "Create a test that verifies the API returns 404 for missing resources."

### Phase 2: GREEN (Make Test Pass)

**Goal**: Write minimal code to pass the test

**Steps**:
1. **Write minimal implementation**
   - Only write enough code to make THIS test pass
   - Resist the urge to add extra features
   - Hard-coded values are acceptable if they make test pass
   - Don't worry about code quality yet

2. **Run the test**
   - Execute the test suite
   - **Verify it passes**
   - Confirm ALL tests still pass (no regressions)

3. **Checkpoint**
   - Commit the passing code
   - Do NOT add additional features
   - Do NOT optimize yet

**Example prompts to Copilot**:
- "Now implement the minimal code to make this test pass."
- "Write just enough code to turn this test green."
- "What's the simplest implementation that satisfies this test?"

### Phase 3: REFACTOR (Improve Code)

**Goal**: Improve code quality while keeping tests green

**Steps**:
1. **Identify improvements**
   - Look for duplication
   - Check for unclear names
   - Find complex logic
   - Spot structural issues

2. **Make incremental changes**
   - One refactoring at a time
   - Run tests after EACH change
   - Keep all tests passing

3. **Verify quality**
   - All tests still pass
   - Code is cleaner
   - Behavior unchanged

4. **Checkpoint**
   - Commit the refactored code
   - Ready for next feature

**Example prompts to Copilot**:
- "The tests pass. Now let's refactor to remove duplication."
- "Improve the naming in this implementation while keeping tests green."
- "Extract this complex logic into a helper method, verify tests still pass."

## Non-Negotiable Rules

### ✅ Always Do

1. **Write tests first** - Every single time
2. **Run tests** - Confirm they fail before implementing
3. **Minimal implementation** - Just enough to pass
4. **Run tests again** - After each code change
5. **Commit at green** - When tests pass

### ❌ Never Do

1. **Skip tests** - No "I'll add tests later"
2. **Skip red phase** - Always verify test fails first
3. **Over-implement** - No "while I'm here" additions
4. **Change behavior without tests** - Tests come first
5. **Commit failing tests** - Always commit at green

## Integration with VS Code

### Running Tests

**Preferred method**: VS Code Testing API
```
Copilot will use VS Code's built-in test runner when possible:
- Shows tests in Test Explorer
- Provides run/debug buttons
- Displays results inline
```

**Fallback**: Terminal commands
```
When VS Code Testing API unavailable, Copilot will:
- Run tests via terminal
- Parse output for pass/fail
- Display results in chat
```

### Workflow Integration

1. **Auto-detect test framework**
   - Check package.json for JS/TS
   - Check requirements.txt for Python
   - Check pom.xml/build.gradle for Java
   - Check .csproj for C#

2. **Create test files automatically**
   - Follow framework conventions
   - Place in correct directory
   - Import necessary dependencies

3. **Run tests efficiently**
   - Watch mode for rapid feedback
   - Run only affected tests when possible
   - Full suite before commit

## Language-Specific Patterns

### TypeScript/JavaScript (Jest)

```typescript
// RED: Write the test
describe('ShoppingCart', () => {
  it('should add item to cart', () => {
    const cart = new ShoppingCart();
    cart.addItem({ id: 1, name: 'Widget', price: 9.99 });
    
    expect(cart.getItemCount()).toBe(1);
    expect(cart.getTotal()).toBe(9.99);
  });
});

// GREEN: Minimal implementation
class ShoppingCart {
  private items: Item[] = [];
  
  addItem(item: Item): void {
    this.items.push(item);
  }
  
  getItemCount(): number {
    return this.items.length;
  }
  
  getTotal(): number {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  }
}

// REFACTOR: Improve (example)
class ShoppingCart {
  private items: Item[] = [];
  
  addItem(item: Item): void {
    this.items.push(item);
  }
  
  get itemCount(): number {
    return this.items.length;
  }
  
  get total(): number {
    return this.calculateTotal();
  }
  
  private calculateTotal(): number {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  }
}
```

### Python (pytest)

```python
# RED: Write the test
def test_add_item_to_cart():
    cart = ShoppingCart()
    cart.add_item({'id': 1, 'name': 'Widget', 'price': 9.99})
    
    assert cart.item_count == 1
    assert cart.total == 9.99

# GREEN: Minimal implementation
class ShoppingCart:
    def __init__(self):
        self._items = []
    
    def add_item(self, item):
        self._items.append(item)
    
    @property
    def item_count(self):
        return len(self._items)
    
    @property
    def total(self):
        return sum(item['price'] for item in self._items)

# REFACTOR: Improve (example)
class ShoppingCart:
    def __init__(self):
        self._items: List[Item] = []
    
    def add_item(self, item: Item) -> None:
        self._items.append(item)
    
    @property
    def item_count(self) -> int:
        return len(self._items)
    
    @property
    def total(self) -> Decimal:
        return sum(
            item.price for item in self._items
        )
```

## Common Failure Patterns & Responses

### User tries to implement without tests

**User**: "Create a shopping cart class with add/remove methods"

**Copilot Response**:
```
I need to follow TDD principles. Let me start by writing tests first.

First, I'll create a test file for the shopping cart:
[Creates test file with failing tests]

Now, let's run these tests to confirm they fail:
[Runs tests, shows failure]

Great! The tests fail as expected. Now I can implement the minimal code 
to make them pass. Should I proceed with the implementation?
```

### User wants to skip the red phase

**User**: "The test would obviously fail, just implement it"

**Copilot Response**:
```
I understand it seems obvious, but TDD requires us to actually run the 
test and confirm it fails for the RIGHT reason. This catches:
- Typos in test names
- Wrong test setup
- Incorrect assertions
- Environment issues

Let me run the test first to verify:
[Runs test, shows specific failure]

Perfect! It fails because ShoppingCart is not defined. Now I can 
implement it. This is the RED phase complete.
```

### User wants to add extra features

**User**: "While you're implementing add(), also add remove() and clear()"

**Copilot Response**:
```
I should only implement what's needed to pass the current tests. 
This is the GREEN phase - minimal implementation only.

Current test only requires add() functionality, so I'll implement 
just that. After these tests pass, we can:

1. Write tests for remove()
2. Implement remove()
3. Write tests for clear()
4. Implement clear()

This keeps the feedback loop tight and ensures each feature is 
properly tested. Shall I proceed with just add() for now?
```

## Metrics & Feedback

The skill tracks:
- TDD cycles completed
- Tests written per feature
- Phase transitions
- Blocked implementation attempts
- Refactor frequency

Use these metrics to:
- Verify TDD discipline
- Identify workflow friction
- Optimize cycle time
- Measure code quality trends

## Tips for Success

1. **Start simple** - First test should be the simplest case
2. **One behavior per test** - Keep tests focused
3. **Fast feedback** - Run tests frequently
4. **Trust the process** - Even when it feels slower initially
5. **Refactor regularly** - Don't accumulate technical debt

## Related Skills

- **systematic-debugging**: Activates when tests fail unexpectedly
- **verification-before-completion**: Ensures tests pass before marking done
- **code-review**: Checks for test coverage in reviews

## Configuration Options

You can customize:
- Enforcement level (strict/moderate/advisory)
- Auto-commit behavior
- Test runner preferences
- Language-specific patterns

See skill.json for full configuration options.

---

**Remember**: TDD is not about writing tests. It's about designing better code through the discipline of tests-first development.
```

### examples/typescript.md

```markdown
# TDD Examples for TypeScript

## Example 1: Simple Function

### Requirement
Create a function that formats currency values.

### RED Phase
```typescript
// __tests__/formatCurrency.test.ts
import { formatCurrency } from '../formatCurrency';

describe('formatCurrency', () => {
  it('should format positive amounts with dollar sign', () => {
    expect(formatCurrency(42.50)).toBe('$42.50');
  });
});
```

Run test: ❌ FAILS (formatCurrency not defined)

### GREEN Phase
```typescript
// formatCurrency.ts
export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
```

Run test: ✅ PASSES

### REFACTOR Phase
```typescript
// formatCurrency.ts (improved)
export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new Error('Amount must be a finite number');
  }
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

// Add more tests for edge cases
it('should throw on NaN', () => {
  expect(() => formatCurrency(NaN)).toThrow();
});

it('should throw on Infinity', () => {
  expect(() => formatCurrency(Infinity)).toThrow();
});
```

## Example 2: Class with Dependencies

### Requirement
Create a UserService that validates user emails.

### RED Phase
```typescript
// __tests__/UserService.test.ts
import { UserService } from '../UserService';

describe('UserService', () => {
  let service: UserService;
  
  beforeEach(() => {
    service = new UserService();
  });
  
  it('should accept valid email addresses', () => {
    expect(service.validateEmail('user@example.com')).toBe(true);
  });
  
  it('should reject email without @', () => {
    expect(service.validateEmail('userexample.com')).toBe(false);
  });
});
```

Run tests: ❌ FAILS (UserService not defined)

### GREEN Phase
```typescript
// UserService.ts
export class UserService {
  validateEmail(email: string): boolean {
    return email.includes('@');
  }
}
```

Run tests: ✅ PASSES

### REFACTOR Phase
```typescript
// UserService.ts (improved)
export class UserService {
  private readonly emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  validateEmail(email: string): boolean {
    if (typeof email !== 'string') {
      return false;
    }
    
    return this.emailRegex.test(email);
  }
}

// Add more comprehensive tests
describe('UserService', () => {
  // ... previous tests ...
  
  it('should reject email without domain', () => {
    expect(service.validateEmail('user@')).toBe(false);
  });
  
  it('should reject empty string', () => {
    expect(service.validateEmail('')).toBe(false);
  });
  
  it('should handle null gracefully', () => {
    expect(service.validateEmail(null as any)).toBe(false);
  });
});
```

## Example 3: Async Operations

### Requirement
Create a function that fetches user data from an API.

### RED Phase
```typescript
// __tests__/fetchUser.test.ts
import { fetchUser } from '../fetchUser';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  http.get('/api/users/:id', ({ params }) => {
    return HttpResponse.json({
      id: params.id,
      name: 'Test User'
    });
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('fetchUser', () => {
  it('should fetch user by ID', async () => {
    const user = await fetchUser('123');
    
    expect(user).toEqual({
      id: '123',
      name: 'Test User'
    });
  });
});
```

Run test: ❌ FAILS (fetchUser not defined)

### GREEN Phase
```typescript
// fetchUser.ts
export async function fetchUser(id: string) {
  const response = await fetch(`/api/users/${id}`);
  return response.json();
}
```

Run test: ✅ PASSES

### REFACTOR Phase
```typescript
// fetchUser.ts (improved)
interface User {
  id: string;
  name: string;
}

export async function fetchUser(id: string): Promise<User> {
  if (!id) {
    throw new Error('User ID is required');
  }
  
  const response = await fetch(`/api/users/${id}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch user: ${response.statusText}`);
  }
  
  return response.json();
}

// Add error handling tests
it('should throw when ID is empty', async () => {
  await expect(fetchUser('')).rejects.toThrow('User ID is required');
});

it('should throw when API returns 404', async () => {
  server.use(
    http.get('/api/users/:id', () => {
      return new HttpResponse(null, { status: 404 });
    })
  );
  
  await expect(fetchUser('999')).rejects.toThrow('Failed to fetch user');
});
```
```

## Key Adaptations Explained

### 1. From SKILL.md to skill.json + instructions.md

**Why**: Separation of concerns
- `skill.json`: Machine-readable configuration, triggers, dependencies
- `instructions.md`: Human-readable workflow documentation

### 2. Enhanced Triggering System

**Claude**: Simple description matching
**Copilot**: Multi-layered trigger system
- Keywords (strong/medium/weak)
- Regex patterns with weights
- Context awareness (file types, git branches, workspace state)
- Auto-activation conditions

**Why**: More accurate skill invocation with fewer false positives

### 3. VS Code Integration

**Claude**: Uses bash tool to run tests
**Copilot**: Native VS Code APIs
- Testing API for test execution
- Terminal API for command running
- Workspace API for file system
- Git API for version control

**Why**: Better UX, more reliable, integrated with IDE features

### 4. Language-Specific Support

**Claude**: Generic instructions
**Copilot**: Explicit language support matrix
- Framework detection
- Test pattern recognition
- Runner command mapping

**Why**: Copilot can provide language-specific guidance

### 5. Progressive Disclosure

**Both use it, but differently**:

**Claude**:
- Metadata (name/description) always loaded
- SKILL.md loaded when triggered
- Resources loaded as needed

**Copilot**:
- skill.json metadata always available
- instructions.md loaded when skill triggers
- examples/ loaded based on detected language
- templates/ loaded on-demand

**Why**: Optimizes context window usage

### 6. Quality Gates

**Claude**: Implicit in instructions
**Copilot**: Explicit in configuration
- Defined checkpoints
- Blocking vs non-blocking
- Automated verification

**Why**: Can be programmatically enforced

### 7. Telemetry

**Claude**: Not explicitly tracked in skill
**Copilot**: Built into skill definition
- Event tracking
- Metric collection
- Performance monitoring

**Why**: Data-driven skill improvement

## Usage in Copilot Chat

### Example 1: New Feature

**User**: "I need to add user authentication"

**Copilot** (TDD skill activates):
```
I'll help you implement user authentication using TDD. Let's start with 
the RED phase.

First, let's write a failing test for the authentication function:

[Shows test code]

This test will fail because the `authenticateUser` function doesn't exist yet.
Let me create the test file and run it to confirm it fails:

[Creates test file]
[Runs test]

✗ Test failed: authenticateUser is not defined

Perfect! That's our RED phase complete. The test fails for the right reason.

Now, should I proceed to the GREEN phase and implement the minimal code 
to make this test pass?
```

### Example 2: User Tries to Skip

**User**: "Just implement the auth function, I don't need tests right now"

**Copilot** (TDD skill enforces discipline):
```
I understand you want to move quickly, but this project is configured 
to require TDD (test-driven-development skill is set to "mandatory": true).

Writing tests first actually speeds up development because:
1. Clear specification before coding
2. Immediate feedback when something breaks  
3. Confidence to refactor later
4. Documentation of behavior

It only takes a few extra minutes. Let me write a simple test first:

[Shows minimal test]

Then we can implement quickly. This will save debugging time later. 
Shall I proceed with the test?
```

### Example 3: Test Already Exists

**User**: "The test for login already exists in auth.test.ts, now implement it"

**Copilot** (TDD skill adapts):
```
Great! I can see the test already exists. Let me run it first to confirm
it's failing (RED phase):

[Runs existing test]

✗ Test failed: login is not defined

Perfect! Now I'll implement the minimal code to make this test pass 
(GREEN phase):

[Shows implementation]

Let me run the test again:

[Runs test]

✓ Test passed!

All tests passing! Now would you like me to:
1. Move to REFACTOR phase to improve the code quality
2. Add more test cases for edge conditions
3. Move on to the next feature
```

## Success Metrics

After porting this skill, track:

1. **Adoption**: How often does the skill trigger appropriately?
2. **Compliance**: Are developers following TDD cycle?
3. **Quality**: Are test coverage metrics improving?
4. **Speed**: Is cycle time decreasing with practice?
5. **Satisfaction**: Do developers find it helpful or annoying?

## Next Steps

1. Implement skill loading infrastructure
2. Port this TDD skill
3. Test with real projects
4. Gather feedback
5. Iterate on triggers and instructions
6. Port related skills (systematic-debugging, verification-before-completion)

---

**This example demonstrates**: The level of adaptation needed to port from Claude to Copilot while preserving the core value and improving the integration with the target environment.
