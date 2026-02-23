// @ts-check
import chalk from 'chalk';

let isVerbose = false;

/**
 * Set verbose mode flag.
 * @param {boolean} verbose 
 */
function setVerbose(verbose) {
    isVerbose = verbose;
}

/**
 * Log standard info.
 * @param {string} msg 
 */
function logInfo(msg) {
    console.log(chalk.blue('ℹ'), msg);
}

/**
 * Log success message.
 * @param {string} msg 
 */
function logSuccess(msg) {
    console.log(chalk.green('✔'), chalk.green(msg));
}

/**
 * Log warning message.
 * @param {string} msg 
 */
function logWarning(msg) {
    console.log(chalk.yellow('⚠'), chalk.yellow(msg));
}

/**
 * Log error message.
 * @param {string} msg 
 */
function logError(msg) {
    console.error(chalk.red('✖'), chalk.red(msg));
}

/**
 * Log agent thought process.
 * @param {string} msg 
 */
function logThought(msg) {
    console.log(chalk.magenta('🧠'), chalk.gray(msg));
}

/**
 * Log tool execution and result.
 * @param {string} toolName 
 * @param {any} args 
 */
function logToolCall(toolName, args) {
    console.log(chalk.cyan(`🛠  Tool Call: ${toolName}`), chalk.gray(JSON.stringify(args)));
}

/**
 * Log verbose debug message.
 * @param {string} msg 
 */
function logVerbose(msg) {
    if (isVerbose) {
        console.log(chalk.dim('[DEBUG]'), chalk.dim(msg));
    }
}

export {
    setVerbose,
    logInfo,
    logSuccess,
    logWarning,
    logError,
    logThought,
    logToolCall,
    logVerbose
};
