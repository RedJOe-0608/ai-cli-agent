// @ts-check
import fs from 'fs/promises';
import path from 'path';
import { logToolCall } from '../utils/logger.js';

const MAX_WRITE_SIZE = 5 * 1024 * 1024; // 5 MB

/**
 * Validates that a file path is within the current working directory to prevent directory traversal.
 * @param {string} targetPath 
 * @returns {string} The resolved absolute path if valid
 */
function validatePath(targetPath) {
    const absolutePath = path.resolve(process.cwd(), targetPath);
    let isSafe = false;

    if (process.platform === 'win32') {
        isSafe = absolutePath.toLowerCase().startsWith(process.cwd().toLowerCase());
    } else {
        isSafe = absolutePath.startsWith(process.cwd());
    }

    if (!isSafe) {
        throw new Error(`Security Exception: Path traversal attempt blocked (${targetPath})`);
    }
    return absolutePath;
}

/**
 * Handle Read Tool
 * @param {{ file_path: string }} args 
 * @returns {Promise<string>}
 */
async function handleRead(args) {
    logToolCall('Read', args);
    try {
        const safePath = validatePath(args.file_path);
        const content = await fs.readFile(safePath, 'utf-8');
        return content;
    } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        return `Error reading file: ${msg}`;
    }
}

/**
 * Handle Write Tool
 * @param {{ file_path: string, content: string }} args 
 * @returns {Promise<string>}
 */
async function handleWrite(args) {
    logToolCall('Write', { file_path: args.file_path, contentSize: args.content.length });
    try {
        if (Buffer.byteLength(args.content, 'utf-8') > MAX_WRITE_SIZE) {
            throw new Error(`Content exceeds max write size of ${MAX_WRITE_SIZE} bytes`);
        }
        const safePath = validatePath(args.file_path);
        // Ensure directory exists
        await fs.mkdir(path.dirname(safePath), { recursive: true });
        await fs.writeFile(safePath, args.content, 'utf-8');
        return `Successfully wrote to ${args.file_path}`;
    } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        return `Error writing file: ${msg}`;
    }
}

/**
 * Formatted tools array for OpenAI function calling
 */
const agentTools = [
    {
        type: 'function',
        function: {
            name: 'Read',
            description: 'Reads the contents of a file at the given path.',
            parameters: {
                type: 'object',
                properties: {
                    file_path: {
                        type: 'string',
                        description: 'The relative path to the file to read, e.g., src/index.js',
                    },
                },
                required: ['file_path'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'Write',
            description: 'Writes content to a file at the given path.',
            parameters: {
                type: 'object',
                properties: {
                    file_path: {
                        type: 'string',
                        description: 'The relative path to the file to write, e.g., src/index.js',
                    },
                    content: {
                        type: 'string',
                        description: 'The full string content to write into the file.',
                    },
                },
                required: ['file_path', 'content'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'Bash',
            description: 'Executes a bash command in the sandbox environment.',
            parameters: {
                type: 'object',
                properties: {
                    command: {
                        type: 'string',
                        description: 'The bash command to execute, e.g., npm test',
                    },
                },
                required: ['command'],
            },
        },
    }
];

export {
    handleRead,
    handleWrite,
    agentTools,
    validatePath
};
