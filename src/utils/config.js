// @ts-check
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { logError, logInfo } from './logger.js';

const CONFIG_DIR = path.join(os.homedir(), '.ai-agent');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

/**
 * @typedef {Object} AgentConfig
 * @property {string} [apiKey]
 * @property {string} [baseURL]
 * @property {string} [model]
 * @property {'docker' | 'local'} [sandboxMode]
 */

/**
 * Ensures the configuration directory exists.
 * @returns {Promise<void>}
 */
async function ensureConfigDir() {
    try {
        await fs.mkdir(CONFIG_DIR, { recursive: true });
    } catch (err) {
        const error = /** @type {any} */ (err);
        logError(`Failed to create config directory: ${error.message}`);
    }
}

/**
 * Loads the configuration from ~/.ai-agent/config.json.
 * @returns {Promise<AgentConfig>}
 */
async function loadConfig() {
    await ensureConfigDir();
    try {
        const data = await fs.readFile(CONFIG_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (err) {
        const error = /** @type {any} */ (err);
        if (error.code === 'ENOENT') {
            return {};
        }
        logError(`Failed to read config file: ${error.message}`);
        return {};
    }
}

/**
 * Saves the configuration to ~/.ai-agent/config.json.
 * @param {AgentConfig} newConfig
 * @returns {Promise<void>}
 */
async function saveConfig(newConfig) {
    await ensureConfigDir();
    const currentConfig = await loadConfig();
    const mergedConfig = { ...currentConfig, ...newConfig };

    try {
        await fs.writeFile(CONFIG_FILE, JSON.stringify(mergedConfig, null, 2), 'utf-8');
        logInfo('Configuration updated successfully.');
    } catch (err) {
        const error = /** @type {any} */ (err);
        logError(`Failed to save config file: ${error.message}`);
    }
}

export {
    loadConfig,
    saveConfig,
    CONFIG_FILE,
};
