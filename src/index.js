#!/usr/bin/env node
// @ts-check

import { Command } from 'commander';
import fs from 'fs/promises';
import { loadConfig } from './utils/config.js';
import { setVerbose, logError, logInfo } from './utils/logger.js';
import { runAgent } from './agent/agentLoop.js';

const packageUrl = new URL('../package.json', import.meta.url);
const packageJson = JSON.parse(await fs.readFile(packageUrl, 'utf-8'));

const program = new Command();

program
    .name('ai')
    .description('Autonomous CLI coding agent')
    .version(packageJson.version)
    .option('-v, --verbose', 'enable verbose logging')
    .option('-d, --dry-run', 'dry run mode (changes will not be written)')
    .hook('preAction', (thisCommand) => {
        setVerbose(thisCommand.opts().verbose || false);
    });

program
    .command('explain <path>')
    .description('Read file(s) and explain their contents')
    .action(async (path, options) => {
        try {
            logInfo(`Action: Explain ${path}`);
            const instruction = `Please read the file(s) at ${path} and provide a clear, detailed explanation of how the code works.`;
            const result = await runAgent(instruction);
            console.log('\nFinal Output:\n', result);
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            logError(`Explain failed: ${msg}`);
            process.exit(1);
        }
    });

program
    .command('refactor <path>')
    .description('Analyze file(s) and suggest/write code improvements')
    .action(async (path, options) => {
        try {
            logInfo(`Action: Refactor ${path}`);
            const instruction = `Please review the file(s) at ${path}. Suggest improvements for code quality, architecture, or performance. After explaining your suggestions, apply the refactoring to the code by writing the changes. If this is a structural refactor affecting multiple files, execute bash tools to rename/move files. ${program.opts().dryRun ? 'CRITICAL: MODE IS DRY RUN. ONLY SUGGEST IMPROVEMENTS. DO NOT WRITE ANY FILES OR RUN ANY DEPENDENCY BASH COMMANDS.' : ''}`;
            const result = await runAgent(instruction);
            console.log('\nFinal Output:\n', result);
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            logError(`Refactor failed: ${msg}`);
            process.exit(1);
        }
    });

program
    .command('commit')
    .description('Summarize git changes and optionally generate/run commit')
    .action(async () => {
        try {
            logInfo(`Action: Commit`);
            const instruction = `Run a git diff (and git diff --staged) and then summarize current changes. Ask me if I want to commit with this message before doing so (you can prompt for a "yes/no" or just provide the commit message and instructions on how to run it manually).`;
            const result = await runAgent(instruction);
            console.log('\nFinal Output:\n', result);
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            logError(`Commit failed: ${msg}`);
            process.exit(1);
        }
    });

program
    .command('run <instruction>')
    .description('Execute a free-form task inside the sandbox')
    .action(async (instruction, options) => {
        try {
            logInfo(`Action: Run "${instruction}"`);
            const result = await runAgent(instruction);
            console.log('\nFinal Output:\n', result);
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            logError(`Run failed: ${msg}`);
            process.exit(1);
        }
    });

program.parseAsync(process.argv);
