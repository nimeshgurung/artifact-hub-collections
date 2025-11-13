#!/usr/bin/env node
/**
 * Rebuild better-sqlite3 for VS Code's Electron runtime
 * This script finds VS Code's Node.js and rebuilds the native module
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Try to find VS Code's Node.js runtime
const possiblePaths = [
  // VS Code
  '/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code',
  // Cursor
  '/Applications/Cursor.app/Contents/Resources/app/bin/cursor',
  // User's local VS Code
  path.join(process.env.HOME, '.vscode/extensions'),
];

let vscodeNodePath = null;

// Try to find Electron's Node.js in VS Code installation
const findElectronNode = () => {
  const codeApp = '/Applications/Cursor.app';
  if (fs.existsSync(codeApp)) {
    const electronPath = path.join(codeApp, 'Contents/Frameworks/Electron Framework.framework/Versions/A/Resources');
    const nodePath = path.join(electronPath, 'node');
    if (fs.existsSync(nodePath)) {
      return nodePath;
    }
  }
  return null;
};

const electronNode = findElectronNode();

if (electronNode) {
  console.log(`Found Electron Node.js at: ${electronNode}`);
  console.log('Rebuilding better-sqlite3 with Electron Node.js...');

  // Set environment variables for the rebuild
  process.env.npm_config_node_gyp = path.join(__dirname, '../node_modules/node-gyp/bin/node-gyp.js');

  // Use electron's node to rebuild
  try {
    execSync(`"${electronNode}" -e "require('child_process').execSync('npm rebuild better-sqlite3', {cwd: '${process.cwd()}', stdio: 'inherit'})"`, {
      stdio: 'inherit',
      env: {
        ...process.env,
        npm_config_target: '37.2.3',
        npm_config_runtime: 'electron',
        npm_config_disturl: 'https://electronjs.org/headers',
      }
    });
    console.log('✓ Rebuild complete');
  } catch (error) {
    console.error('Rebuild failed:', error.message);
    process.exit(1);
  }
} else {
  console.log('Could not find Electron Node.js, using @electron/rebuild...');
  try {
    execSync('npx @electron/rebuild -f -w better-sqlite3 -v 37.2.3', {
      stdio: 'inherit'
    });
  } catch (error) {
    console.error('Rebuild failed:', error.message);
    process.exit(1);
  }
}

