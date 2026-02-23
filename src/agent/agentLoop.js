// @ts-check
import OpenAI from 'openai';
import ora from 'ora';
import { SYSTEM_PROMPT } from './systemPrompt.js';
import { agentTools, handleRead, handleWrite } from './tools.js';
import { DockerSandbox } from '../sandbox/dockerSandbox.js';
import { LocalSandbox } from '../sandbox/localSandbox.js';
import { logError, logThought, logInfo } from '../utils/logger.js';
import { loadConfig } from '../utils/config.js';

const MAX_STEPS = 10;

/**
 * Executes a bash command in the appropriate sandbox
 * @param {string} command 
 * @param {import('../utils/config.js').AgentConfig} config
 * @returns {Promise<string>}
 */
async function handleBash(command, config) {
    let sandbox;
    const isDockerPreferred = config.sandboxMode === 'docker' || !config.sandboxMode;

    if (isDockerPreferred) {
        const dockerSandbox = new DockerSandbox();
        const available = await dockerSandbox.isAvailable();
        if (available) {
            sandbox = dockerSandbox;
        } else {
            logInfo('Docker not available, falling back to Local Sandbox.');
            sandbox = new LocalSandbox();
            await sandbox.init();
        }
    } else {
        sandbox = new LocalSandbox();
        await sandbox.init();
    }

    return sandbox.execute(command);
}

/**
 * Main agent loop
 * @param {string} userInstruction
 */
async function runAgent(userInstruction) {
    const config = await loadConfig();

    const apiKey = config.apiKey || process.env.OPENAI_API_KEY;

    if (!apiKey) {
        logError('API Key not found. Please set it using config or OPENAI_API_KEY environment variable.');
        process.exit(1);
    }

    const openai = new OpenAI({
        apiKey: apiKey,
        baseURL: config.baseURL, // Supports OpenRouter / Ollama etc.
    });

    const model = config.model || 'gpt-4o';

    /** @type {import('openai').OpenAI.Chat.ChatCompletionMessageParam[]} */
    const messages = [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userInstruction }
    ];

    let stepCount = 0;
    const spinner = ora('Agent is thinking...').start();

    try {
        while (stepCount < MAX_STEPS) {
            stepCount++;

            const response = await openai.chat.completions.create({
                model,
                messages,
                tools: agentTools,
                tool_choice: 'auto'
            });

            const message = response.choices[0].message;
            messages.push(message);

            if (message.content) {
                spinner.stop();
                logThought(message.content);
                spinner.start('Agent is acting...');
            }

            if (message.tool_calls && message.tool_calls.length > 0) {
                for (const toolCall of message.tool_calls) {
                    spinner.stop();
                    const functionName = toolCall.function.name;
                    const args = JSON.parse(toolCall.function.arguments);

                    let toolResult = "";

                    try {
                        if (functionName === 'Read') {
                            toolResult = await handleRead(args);
                        } else if (functionName === 'Write') {
                            toolResult = await handleWrite(args);
                        } else if (functionName === 'Bash') {
                            toolResult = await handleBash(args.command, config);
                        } else {
                            toolResult = `Error: Unknown tool ${functionName}`;
                        }
                    } catch (err) {
                        const error = /** @type {Error} */ (err);
                        toolResult = `Tool Execution Error: ${error.message}`;
                    }

                    messages.push({
                        role: 'tool',
                        tool_call_id: toolCall.id,
                        content: toolResult
                    });
                    spinner.start('Agent is analyzing tool results...');
                }
            } else {
                // Agent finished
                spinner.succeed('Task completed successfully.');
                return message.content || "";
            }
        }

        spinner.fail('Agent stopped: Exceeded maximum allowed steps (10).');
        throw new Error('Infinite loop prevented.');

    } catch (error) {
        spinner.fail('Agent encountered an error.');
        throw error;
    }
}

export { runAgent };
