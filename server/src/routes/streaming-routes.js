import { WebSocketServer } from 'ws';
import { createServer } from 'http';

// Store for active WebSocket connections by session ID
const activeConnections = new Map();

/**
 * WebSocket Streaming Routes
 * Handles real-time streaming for agent processing
 */
export function setupWebSocketServer(server) {
  const wss = new WebSocketServer({ 
    server,
    verifyClient: (info) => {
      // Allow connections to any path that starts with /api/ws/streaming
      return info.req.url.startsWith('/api/ws/streaming');
    }
  });

  console.log('[WebSocketServer] WebSocket server initialized on /api/ws/streaming');

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathParts = url.pathname.split('/');
    const sessionId = pathParts[pathParts.length - 1];
    
    console.log(`[WebSocketServer] New connection for session: ${sessionId}`);
    
    // Store connection
    if (!activeConnections.has(sessionId)) {
      activeConnections.set(sessionId, new Set());
    }
    activeConnections.get(sessionId).add(ws);
    
    // Send welcome message
    ws.send(JSON.stringify({
      type: 'connection_established',
      sessionId,
      timestamp: new Date().toISOString(),
      message: 'WebSocket streaming connected'
    }));

    // Handle incoming messages
    ws.on('message', (data) => {
      console.log(`[WebSocketServer] 🔧 RAW MESSAGE RECEIVED for session ${sessionId}`);
      console.log(`[WebSocketServer] 🔧 Raw data type:`, typeof data);
      console.log(`[WebSocketServer] 🔧 Raw data length:`, data.length);
      console.log(`[WebSocketServer] 🔧 Raw data preview:`, data.toString().substring(0, 100));
      
      try {
        const message = JSON.parse(data.toString());
        console.log(`[WebSocketServer] 📨 ✅ PARSED MESSAGE for session ${sessionId}:`, message.type);
        console.log(`[WebSocketServer] 📨 Message details:`, { step: message.step, stepName: message.stepName });
        console.log(`[WebSocketServer] 📨 Full message:`, JSON.stringify(message, null, 2));
        
        // Broadcast message to all connections in this session
        const connections = activeConnections.get(sessionId);
        console.log(`[WebSocketServer] 📊 Session ${sessionId} has ${connections ? connections.size : 0} total connections`);
        
        if (connections) {
          let broadcastCount = 0;
          let skippedCount = 0;
          
          connections.forEach(connection => {
            if (connection !== ws && connection.readyState === connection.OPEN) {
              console.log(`[WebSocketServer] 📤 Broadcasting to connection (not sender)`);
              connection.send(data);
              broadcastCount++;
            } else if (connection === ws) {
              console.log(`[WebSocketServer] 📤 Skipping sender connection`);
              skippedCount++;
            } else {
              console.log(`[WebSocketServer] 📤 Skipping closed connection`);
              skippedCount++;
            }
          });
          
          console.log(`[WebSocketServer] 📊 Broadcast summary: ${broadcastCount} sent, ${skippedCount} skipped`);
        } else {
          console.log(`[WebSocketServer] ⚠️ No connections found for session ${sessionId}`);
        }
      } catch (error) {
        console.error(`[WebSocketServer] Error parsing message:`, error);
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Invalid message format',
          timestamp: new Date().toISOString()
        }));
      }
    });

    // Handle connection close
    ws.on('close', () => {
      console.log(`[WebSocketServer] Connection closed for session: ${sessionId}`);
      const connections = activeConnections.get(sessionId);
      if (connections) {
        connections.delete(ws);
        if (connections.size === 0) {
          activeConnections.delete(sessionId);
        }
      }
    });

    // Handle connection errors
    ws.on('error', (error) => {
      console.error(`[WebSocketServer] WebSocket error for session ${sessionId}:`, error);
      const connections = activeConnections.get(sessionId);
      if (connections) {
        connections.delete(ws);
        if (connections.size === 0) {
          activeConnections.delete(sessionId);
        }
      }
    });
  });

  return wss;
}

/**
 * Broadcast message to all connections in a session
 */
export function broadcastToSession(sessionId, message) {
  const connections = activeConnections.get(sessionId);
  if (!connections || connections.size === 0) {
    console.log(`[WebSocketServer] No active connections for session: ${sessionId}`);
    return false;
  }

  const messageData = JSON.stringify({
    ...message,
    sessionId,
    timestamp: new Date().toISOString()
  });

  let sentCount = 0;
  connections.forEach(ws => {
    if (ws.readyState === ws.OPEN) {
      ws.send(messageData);
      sentCount++;
    }
  });

  console.log(`[WebSocketServer] Broadcast to ${sentCount} connections in session: ${sessionId}`);
  return sentCount > 0;
}

/**
 * Get connection status for a session
 */
export function getSessionStatus(sessionId) {
  const connections = activeConnections.get(sessionId);
  return {
    sessionId,
    connected: connections ? connections.size : 0,
    hasActiveConnections: connections && connections.size > 0
  };
}

/**
 * Close all connections for a session
 */
export function closeSession(sessionId) {
  const connections = activeConnections.get(sessionId);
  if (connections) {
    connections.forEach(ws => {
      if (ws.readyState === ws.OPEN) {
        ws.close(1000, 'Session ended');
      }
    });
    activeConnections.delete(sessionId);
    console.log(`[WebSocketServer] Closed all connections for session: ${sessionId}`);
    return true;
  }
  return false;
}
