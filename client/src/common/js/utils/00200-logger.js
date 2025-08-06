/**
 * @fileoverview Enhanced Logger Utility
 * Provides consistent logging functionality with process tracking
 */

class Logger {
  constructor() {
    this.activeProcesses = new Map();
  }

  /**
   * Start tracking a process
   * @param {string} processId - Unique identifier for the process
   * @param {string} description - Description of the process
   * @returns {object} Process tracking object
   */
  startProcess(processId, description) {
    const processInfo = {
      id: processId,
      description,
      startTime: Date.now(),
      logs: []
    };
    this.activeProcesses.set(processId, processInfo);
    return processInfo;
  }

  /**
   * End tracking a process and log summary
   * @param {string} processId - Unique identifier for the process
   */
  endProcess(processId) {
    const processInfo = this.activeProcesses.get(processId);
    if (!processInfo) {
      this.warn(`Process ${processId} not found`);
      return;
    }

    const duration = Date.now() - processInfo.startTime;
    this.info(`Process ${processId} completed in ${duration}ms`, {
      description: processInfo.description,
      duration,
      logs: processInfo.logs
    });

    this.activeProcesses.delete(processId);
  }

  /**
   * Log an info message with optional data
   * @param {string} message - The message to log
   * @param {*} [data] - Optional data to log
   */
  info(message, data) {
    this._log('INFO', message, data);
  }

  /**
   * Log a debug message with optional data
   * @param {string} message - The message to log
   * @param {*} [data] - Optional data to log
   */
  debug(message, data) {
    this._log('DEBUG', message, data);
  }

  /**
   * Log an error message with optional data
   * @param {string} message - The error message to log
   * @param {*} [data] - Optional error data to log
   */
  error(message, data) {
    this._log('ERROR', message, data);
  }

  /**
   * Log a warning message with optional data
   * @param {string} message - The warning message to log
   * @param {*} [data] - Optional warning data to log
   */
  warn(message, data) {
    this._log('WARN', message, data);
  }

  /**
   * Internal logging method
   * @private
   * @param {string} level - Log level
   * @param {string} message - The message to log
   * @param {*} [data] - Optional data to log
   */
  _log(level, message, data) {
    const timestamp = new Date().toISOString();
    const stack = new Error().stack.split('\n')[2].trim();
    const logEntry = {
      timestamp,
      level,
      message,
      data,
      stack
    };

    // Add to active process logs if within a process
    for (const processInfo of this.activeProcesses.values()) {
      processInfo.logs.push(logEntry);
    }

    const formattedMessage = `[${timestamp}] [${level}] ${message}`;
    if (data !== undefined) {
      console[level.toLowerCase()](formattedMessage, data);
    } else {
      console[level.toLowerCase()](formattedMessage);
    }
  }
}

// Create and export a singleton instance
const logger = new Logger();

// Export debugLog as alias for debug method
export const debugLog = logger.debug.bind(logger);

export default logger;
