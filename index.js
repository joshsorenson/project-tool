#!/usr/bin/env node

import { readdir, mkdir, writeFile, readFile, access, stat } from 'fs/promises';
import { join } from 'path';
import { homedir } from 'os';
import { spawn } from 'child_process';
import inquirer from 'inquirer';
import chalk from 'chalk';

const APP_NAME = 'project-picker';
const LEGACY_APP_NAME = 'project-tool';
const CONFIG_DIR = join(homedir(), '.config', APP_NAME);
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');
const LEGACY_CONFIG_FILE = join(homedir(), '.config', LEGACY_APP_NAME, 'config.json');

function normalizeDirPath(inputPath) {
  const trimmed = inputPath.trim();
  if (!trimmed) {
    return trimmed;
  }

  if (trimmed === '~') {
    return homedir();
  }

  if (trimmed.startsWith('~/') || trimmed.startsWith('~\\')) {
    return join(homedir(), trimmed.slice(2));
  }

  return trimmed;
}

async function getConfig() {
  try {
    // Check if config file exists
    await access(CONFIG_FILE);
    const configContent = await readFile(CONFIG_FILE, 'utf-8');
    const config = JSON.parse(configContent);
    
    if (!config.projectsDir) {
      throw new Error('projectsDir not found in config');
    }
    
    return config;
  } catch (error) {
    try {
      await access(LEGACY_CONFIG_FILE);
      const legacyContent = await readFile(LEGACY_CONFIG_FILE, 'utf-8');
      const legacyConfig = JSON.parse(legacyContent);
      if (!legacyConfig.projectsDir) {
        throw new Error('projectsDir not found in legacy config');
      }
      return legacyConfig;
    } catch (legacyError) {
      // Config doesn't exist or is invalid
      return null;
    }
  }
}

async function setupConfig() {
  console.log(chalk.blue(`🔧 Setting up ${APP_NAME} configuration...\n`));
  
  const { projectsDir } = await inquirer.prompt([
    {
      type: 'input',
      name: 'projectsDir',
      message: chalk.cyan('Enter the path to your projects directory:'),
      default: join(homedir(), 'Documents', 'Projects'),
      validate: async (input) => {
        const normalized = normalizeDirPath(input);
        if (!normalized) {
          return 'Projects directory path cannot be empty';
        }

        try {
          const stats = await stat(normalized);
          if (!stats.isDirectory()) {
            return 'Projects directory must be a directory';
          }
          return true;
        } catch (error) {
          return 'Projects directory does not exist';
        }
      }
    }
  ]);

  const config = {
    projectsDir: normalizeDirPath(projectsDir),
  };

  try {
    // Ensure config directory exists
    await mkdir(CONFIG_DIR, { recursive: true });
    
    // Write config file
    await writeFile(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
    
    console.log(chalk.green(`\n✅ Configuration saved to ${CONFIG_FILE}`));
    console.log(chalk.green(`   Projects directory: ${config.projectsDir}\n`));
    
    return config;
  } catch (error) {
    console.error(chalk.red(`Failed to save configuration: ${error.message}`));
    process.exit(1);
  }
}

async function getProjectsDir() {
  // Check environment variable first
  if (process.env.PROJECTS_DIR) {
    return normalizeDirPath(process.env.PROJECTS_DIR);
  }

  // Check config file
  const config = await getConfig();
  if (config) {
    return normalizeDirPath(config.projectsDir);
  }

  // No config found, prompt for setup
  console.log(chalk.yellow('⚠️  No configuration found.\n'));
  const newConfig = await setupConfig();
  return newConfig.projectsDir;
}

async function getProjects(projectsDir) {
  try {
    const entries = await readdir(projectsDir, { withFileTypes: true });
    return entries
      .filter(entry => entry.isDirectory())
      .map(entry => entry.name)
      .sort();
  } catch (error) {
    console.error(chalk.red(`Error reading projects directory: ${error.message}`));
    console.error(chalk.yellow(`Directory: ${projectsDir}`));
    process.exit(1);
  }
}

function openInClaude(projectPath) {
  return new Promise((resolve, reject) => {
    // Change to the project directory and execute claude
    const claudeProcess = spawn('claude', [], {
      cwd: projectPath,
      stdio: 'inherit',
      detached: true
    });

    claudeProcess.on('error', (error) => {
      console.error(chalk.red(`Failed to open project in Claude Code.`));
      console.error(chalk.yellow(`Make sure 'claude' command is available in PATH.`));
      console.error(chalk.yellow(`Tried to run: claude in directory "${projectPath}"`));
      reject(error);
    });

    claudeProcess.on('spawn', () => {
      resolve();
    });
  });
}

async function main() {
  // Check for setup command
  if (process.argv.includes('--setup') || process.argv.includes('-s')) {
    await setupConfig();
    return;
  }

  // Check for config command
  if (process.argv.includes('--config') || process.argv.includes('-c')) {
    const config = await getConfig();
    if (config) {
      console.log(chalk.blue('Current configuration:'));
      console.log(chalk.cyan(`  Projects directory: ${config.projectsDir}`));
      console.log(chalk.yellow(`\nConfig file: ${CONFIG_FILE}`));
      console.log(chalk.yellow('To change, run: proj --setup\n'));
    } else {
      console.log(chalk.yellow('No configuration found. Run: proj --setup\n'));
    }
    return;
  }

  const projectsDir = await getProjectsDir();
  console.log(chalk.blue('📁 Loading projects...\n'));
  
  const projects = await getProjects(projectsDir);
  
  if (projects.length === 0) {
    console.log(chalk.yellow(`No projects found in ${projectsDir}`));
    process.exit(0);
  }

  const { selectedProject } = await inquirer.prompt([
    {
      type: 'list',
      name: 'selectedProject',
      message: chalk.cyan('Select a project to open in Claude Code:'),
      choices: projects,
      pageSize: 20,
    }
  ]);

  const projectPath = join(projectsDir, selectedProject);
  console.log(chalk.green(`\n🚀 Opening ${chalk.bold(selectedProject)} in Claude Code...\n`));
  
  try {
    await openInClaude(projectPath);
  } catch (error) {
    console.error(chalk.red(`Error opening project: ${error.message}`));
    process.exit(1);
  }
}

main().catch(error => {
  console.error(chalk.red(`Error: ${error.message}`));
  process.exit(1);
});
