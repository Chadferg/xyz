/**
 * Debug Panel Component
 * Provides debugging functionality and log display
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import React, { useEffect, useState } from 'react';
import { log, eventSystem } from '@common/js/other/00200-all-common.js';

export default function DebugPanel() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show debug panel by default in development
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      setIsVisible(true);
      log('Debug panel shown (development mode)');
    }

    // Listen for log events
    const logHandler = ({ message, data }) => {
      console.log('Log event received:', message, data); // Debug line
      const debugLog = document.getElementById('debug-log');
      if (!debugLog) return;

      const logEntry = document.createElement('div');
      logEntry.className = 'log-entry';
      
      const timestamp = document.createElement('span');
      timestamp.className = 'timestamp';
      timestamp.textContent = new Date().toLocaleTimeString();
      
      const messageSpan = document.createElement('span');
      messageSpan.className = 'message';
      messageSpan.textContent = data ? `${message} ${JSON.stringify(data)}` : message;
      
      logEntry.appendChild(timestamp);
      logEntry.appendChild(messageSpan);
      debugLog.appendChild(logEntry);
      
      // Auto-scroll to bottom
      debugLog.scrollTo(0, debugLog.scrollHeight);
    };

    // Test log to verify event system
    setTimeout(() => {
      log('Debug panel initialized');
    }, 100);

    eventSystem.on('log', logHandler);
    return () => eventSystem.off('log', logHandler);
  }, []);

  const handleClearLogs = () => {
    const debugLog = document.getElementById('debug-log');
    if (debugLog) {
      debugLog.innerHTML = '';
      log('Debug logs cleared');
    }
  };

  const handleToggleDebug = () => {
    setIsVisible(!isVisible);
    log('Debug panel visibility toggled');
  };

  return (
    <>
      <div id="debug-log" className={isVisible ? 'visible' : ''}></div>
      {/* Debug controls completely removed */}

      <style>{`
        #debug-log {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          max-height: 200px;
          background: rgba(0, 0, 0, 0.9);
          color: #fff;
          font-family: monospace;
          font-size: 12px;
          padding: 10px;
          overflow-y: auto;
          z-index: 99999 !important;
          display: none;
        }

        #debug-log.visible {
          display: block !important;
        }

        #debug-log .log-entry {
          margin: 2px 0;
          word-wrap: break-word;
        }

        #debug-log .timestamp {
          color: #00ff00;
          margin-right: 8px;
        }

        #debug-log .message {
          color: #ffffff;
        }

        /* .debug-controls styles removed */
        /* .debug-button styles removed */
        /* #clear-logs styles removed */

        /* RTL Support */
        /* [dir="rtl"] .debug-controls styles removed */
      `}</style>
    </>
  );
}
