// @ts-check
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';
import { logVerbose } from '../utils/logger.js';

const execAsync = promisify(exec);

const DANGEROUS_COMMANDS = ['rm -rf', 'sudo', 'mkfs', 'dd'];

class LocalSandbox {
    constructor() {
        this.sandboxDir = path.join(process.cwd(), '.ai-sandbox');
    }

    /**
     * Ensure local sandbox directory exists
     */
    async init() {
        try {
            await fs.mkdir(this.sandboxDir, { recursive: true });
            logVerbose(`Local sandbox initialized at ${this.sandboxDir}`);
        } catch (err) {
            const error = /** @type {Error} */ (err);
            throw new Error(`Failed to initialize local sandbox: ${error.message}`);
        }
    }

    /**
     * Execute a command safely in the sandbox folder
     * @param {string} command 
     * @returns {Promise<string>}
     */
    async execute(command) {
        // Check for dangerous commands
        for (const dangerous of DANGEROUS_COMMANDS) {
            if (command.includes(dangerous)) {
                throw new Error(`Blocked dangerous command: ${dangerous}`);
            }
        }

        logVerbose(`Executing locally in ${this.sandboxDir}: ${command}`);

        try {
            const { stdout, stderr } = await execAsync(command, { cwd: this.sandboxDir });
            if (stderr) {
                logVerbose(`Local Sandbox stderr: ${stderr}`);
            }
            return stdout || stderr || "Success (no output)";
        } catch (err) {
            const error = /** @type {any} */ (err);
            throw new Error(`Command failed: ${error.message}\n${error.stdout || ""}\n${error.stderr || ""}`);
        }
    }
}

export { LocalSandbox };
