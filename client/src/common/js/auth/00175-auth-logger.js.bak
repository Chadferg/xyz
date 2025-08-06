/**
 * @fileoverview Auth Module Logger
 * Provides consistent logging functionality for the auth module
 */

class AuthLogger {
  constructor() {
    this.prefix = '[Auth]';
    this.logs = [];
    this.debugMode = window.__ENV?.DEBUG === 'true';
    this.activeProcesses = new Map();

    // Ensure we're in production mode
    this.isProduction = window.__ENV?.NODE_ENV === 'production';

    // Initialize with a startup log
    this._log('INFO', 'Logger initialized', {
      debugMode: this.debugMode,
      isProduction: this.isProduction,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Get singleton instance
   */
  static getInstance() {
    if (!AuthLogger.instance) {
      AuthLogger.instance = new AuthLogger();
    }
    return AuthLogger.instance;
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
    this.info(`Started process: ${description}`, { processId });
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
    if (this.debugMode) {
      this._log('DEBUG', message, data);
    }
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
    const logEntry = {
      timestamp,
      level,
      message: `${this.prefix} ${message}`,
      data
    };

    // Store log entry
    this.logs.push(logEntry);

    // Add to active process logs if within a process
    for (const processInfo of this.activeProcesses.values()) {
      processInfo.logs.push(logEntry);
    }

    // Format message with emoji based on level
    const emoji = {
      INFO: 'ℹ️',
      DEBUG: '🔍',
      ERROR: '❌',
      WARN: '⚠️'
    }[level];

    const formattedMessage = `${emoji} ${this.prefix} ${message}`;
    
    // Log to console
    if (data !== undefined) {
      console[level.toLowerCase()](formattedMessage, data);
    } else {
      console[level.toLowerCase()](formattedMessage);
    }

    // If it's an error, also log to server if available
    if (level === 'ERROR' && window.__ENV?.API_URL) {
      this._logToServer(logEntry);
    }
  }

  /**
   * Send log entry to server
   * @private
   * @param {object} logEntry - The log entry to send
   */
  async _logToServer(logEntry) {
    try {
      const response = await fetch(`${window.__ENV.API_URL}/api/logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(logEntry)
      });
      
      if (!response.ok) {
        console.error(`${this.prefix} Failed to send log to server:`, response.statusText);
      }
    } catch (error) {
      console.error(`${this.prefix} Error sending log to server:`, error);
    }
  }

  /**
   * Get all stored logs
   * @returns {Array} Array of log entries
   */
  getLogs() {
    return this.logs;
  }

  /**
   * Clear stored logs
   */
  clearLogs() {
    this.logs = [];
  }

  /**
   * Download logs as JSON file
   */
  downloadLogs() {
    try {
      // Add a final log entry
      this._log('INFO', 'Downloading logs', {
        totalLogs: this.logs.length,
        activeProcesses: Array.from(this.activeProcesses.keys())
      });

      // Create the log file content
      const logContent = {
        metadata: {
          timestamp: new Date().toISOString(),
          environment: window.__ENV?.NODE_ENV,
          debug: window.__ENV?.DEBUG,
          totalLogs: this.logs.length
        },
        logs: this.logs
      };

      // Create and download the file
      const blob = new Blob([JSON.stringify(logContent, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `auth-logs-${new Date().toISOString()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this._log('INFO', 'Logs downloaded successfully');
      return true;
    } catch (error) {
      this._log('ERROR', 'Failed to download logs', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const logger = new AuthLogger();
export default logger;
