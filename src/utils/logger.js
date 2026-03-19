/**
 * CommerceClaw — Logger Utility
 */

const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const levels = { debug: 0, info: 1, warn: 2, error: 3 };

function shouldLog(level) {
  return levels[level] >= levels[LOG_LEVEL];
}

export const logger = {
  debug: (msg, ...args) => shouldLog('debug') && console.debug(`[DEBUG] ${msg}`, ...args),
  info: (msg, ...args) => shouldLog('info') && console.log(`[INFO]  ${msg}`, ...args),
  warn: (msg, ...args) => shouldLog('warn') && console.warn(`[WARN]  ${msg}`, ...args),
  error: (msg, ...args) => shouldLog('error') && console.error(`[ERROR] ${msg}`, ...args),
};
