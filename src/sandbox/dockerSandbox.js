// @ts-check
import { exec } from 'child_process';
import { promisify } from 'util';
import { logVerbose } from '../utils/logger.js';

const execAsync = promisify(exec);

class DockerSandbox {
    constructor() {
        this.cwd = process.cwd();
    }

    /**
     * Check if docker is installed and running
     */
    async isAvailable() {
        try {
            await execAsync('docker info');
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Execute a command safely in a Docker container inside the mounted workspace
     * @param {string} command 
     * @returns {Promise<string>}
     */
    async execute(command) {
        const escapedCommand = command.replace(/"/g, '\\"');

        // Windows paths issue workaround by mapping current directory to /workspace
        const dockerCommand = process.platform === 'win32'
            ? `docker run --rm -v "%cd%":/workspace -w /workspace node:20 bash -c "${escapedCommand}"`
            : `docker run --rm -v "$(pwd)":/workspace -w /workspace node:20 bash -c "${escapedCommand}"`;

        logVerbose(`Executing in docker: ${dockerCommand}`);

        try {
            const { stdout, stderr } = await execAsync(dockerCommand);
            if (stderr) {
                logVerbose(`Docker Sandbox stderr: ${stderr}`);
            }
            return stdout || stderr || "Success (no output)";
        } catch (err) {
            const error = /** @type {any} */ (err);
            throw new Error(`Command failed: ${error.message}\n${error.stdout || ""}\n${error.stderr || ""}`);
        }
    }
}

export { DockerSandbox };
