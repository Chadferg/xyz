// WebSocket Service for Real-Time Streaming
// Handles WebSocket connections and message routing for agent streaming

class WebSocketService {
  constructor() {
    this.ws = null;
    this.isConnected = false;
    this.sessionId = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.listeners = new Map();
    this.pendingMessages = [];
  }

  // Connect to WebSocket server
  async connect(sessionId) {
    if (this.isConnected) {
      console.log('[WebSocketService] Already connected');
      return true;
    }

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      
      // Environment-aware WebSocket URL construction
      const hostname = window.location.hostname || 'localhost';
      const isLocalEnvironment = hostname === 'localhost' || 
                                 hostname === '127.0.0.1' ||
                                 hostname.startsWith('192.168.') ||
                                 hostname.startsWith('10.') ||
                                 hostname.includes('.local');
      
      let wsUrl;
      if (isLocalEnvironment) {
        // Local development: connect to separate backend server on port 3060
        const apiPort = 3060;
        wsUrl = `${protocol}//${hostname}:${apiPort}/api/ws/streaming/${sessionId}`;
        console.log('[WebSocketService] Local environment detected, connecting to separate backend:', wsUrl);
      } else {
        // Production (Render): connect to same domain (no separate port)
        const currentPort = window.location.port ? `:${window.location.port}` : '';
        wsUrl = `${protocol}//${hostname}${currentPort}/api/ws/streaming/${sessionId}`;
        console.log('[WebSocketService] Production environment detected, connecting to same domain:', wsUrl);
      }
      
      this.ws = new WebSocket(wsUrl);
      this.sessionId = sessionId;

      return new Promise((resolve, reject) => {
        this.ws.onopen = () => {
          console.log('[WebSocketService] Connected to streaming server');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          
          // Send any pending messages
          this.pendingMessages.forEach(msg => this.send(msg));
          this.pendingMessages = [];
          
          resolve(true);
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          console.error('[WebSocketService] Connection error:', error);
          reject(error);
        };

        this.ws.onclose = (event) => {
          console.log('[WebSocketService] Connection closed:', event.code, event.reason);
          this.isConnected = false;
          
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            setTimeout(() => {
              this.reconnectAttempts++;
              this.connect(sessionId);
            }, this.reconnectDelay * this.reconnectAttempts);
          }
        };
      });
    } catch (error) {
      console.error('[WebSocketService] Connection failed:', error);
      return false;
    }
  }

  // Handle incoming messages
  async handleMessage(data) {
    try {
      let messageText;
      
      // Handle different data types (Blob vs string)
      if (data instanceof Blob) {
        console.log('[WebSocketService] 📨 Received Blob data, converting to text...');
        messageText = await data.text();
      } else if (typeof data === 'string') {
        messageText = data;
      } else {
        console.warn('[WebSocketService] 📨 Unknown data type:', typeof data);
        messageText = data.toString();
      }
      
      console.log('[WebSocketService] 📨 Raw message data:', messageText);
      
      const message = JSON.parse(messageText);
      console.log('[WebSocketService] 📨 ✅ Parsed message:', message.type);
      
      // Route message to appropriate listeners
      if (this.listeners.has(message.type)) {
        this.listeners.get(message.type).forEach(callback => {
          callback(message);
        });
      }
      
      // Broadcast to general message listeners
      if (this.listeners.has('message')) {
        this.listeners.get('message').forEach(callback => {
          callback(message);
        });
      }
    } catch (error) {
      console.error('[WebSocketService] Error parsing message:', error, data);
    }
  }

  // Send message through WebSocket
  send(message) {
    if (this.isConnected && this.ws) {
      try {
        const messageStr = JSON.stringify(message);
        console.log('[WebSocketService] 📤 Sending message:', message.type);
        
        this.ws.send(messageStr);
        console.log('[WebSocketService] 📤 ✅ Message sent successfully');
        return true;
      } catch (error) {
        console.error('[WebSocketService] 📤 ❌ Send failed:', error);
        this.pendingMessages.push(message);
        return false;
      }
    } else {
      console.warn('[WebSocketService] Not connected, queuing message:', message?.type);
      this.pendingMessages.push(message);
      return false;
    }
  }

  // Subscribe to message types
  subscribe(type, callback) {
    console.log(`[WebSocketService] Subscribing to message type: ${type}`);
    
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type).add(callback);
    
    // Return unsubscribe function
    return () => {
      console.log(`[WebSocketService] Unsubscribing from message type: ${type}`);
      const callbacks = this.listeners.get(type);
      if (callbacks) {
        callbacks.delete(callback);
      }
    };
  }

  // Subscribe to agent streaming
  subscribeToAgent(agentId, callback) {
    return this.subscribe(`agent:${agentId}`, callback);
  }

  // Subscribe to session events
  subscribeToSession(sessionId, callback) {
    return this.subscribe(`session:${sessionId}`, callback);
  }

  // Close connection
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
      this.isConnected = false;
      this.sessionId = null;
    }
  }

  // Get connection status
  getStatus() {
    return {
      isConnected: this.isConnected,
      sessionId: this.sessionId,
      reconnectAttempts: this.reconnectAttempts
    };
  }
}

// Export singleton instance
const websocketService = new WebSocketService();
export default websocketService;
