const WebSocket = require('ws');

// Configuration
const WS_URL = 'wss://pumpportal.fun/api/data';
const RECONNECT_DELAY = 5000; // 5 seconds

class RealtimeTradesMonitor {
  constructor() {
    this.ws = null;
    this.reconnectTimeout = null;
    this.isConnecting = false;
  }

  connect() {
    if (this.isConnecting) {
      console.log('Connection already in progress...');
      return;
    }

    this.isConnecting = true;
    console.log(`Connecting to ${WS_URL}...`);

    this.ws = new WebSocket(WS_URL);

    this.ws.on('open', () => {
      this.isConnecting = false;
      console.log('✅ Connected to PumpPortal real-time trades');
      console.log('Listening for trades...\n');

      // Subscribe to trade events
      const subscribeMessage = {
        method: "subscribeNewToken"
      };
      this.ws.send(JSON.stringify(subscribeMessage));
    });

    this.ws.on('message', (data) => {
      const rawMessage = data.toString();
      console.log('\n📨 Raw message:', rawMessage);
      
      try {
        const message = JSON.parse(rawMessage);
        this.handleTradeMessage(message);
      } catch (error) {
        console.error('Error parsing message:', error.message);
      }
    });

    this.ws.on('error', (error) => {
      this.isConnecting = false;
      console.error('❌ WebSocket error:', error.message);
    });

    this.ws.on('close', () => {
      this.isConnecting = false;
      console.log('⚠️  Connection closed. Reconnecting in', RECONNECT_DELAY / 1000, 'seconds...');
      
      // Clear any existing reconnect timeout
      if (this.reconnectTimeout) {
        clearTimeout(this.reconnectTimeout);
      }
      
      // Schedule reconnection
      this.reconnectTimeout = setTimeout(() => {
        this.connect();
      }, RECONNECT_DELAY);
    });
  }

  handleTradeMessage(message) {
    const timestamp = new Date().toLocaleTimeString();
    
    console.log('\n' + '='.repeat(80));
    console.log(`[${timestamp}] New Trade Event`);
    console.log('='.repeat(80));
    
    // Display all fields from the message
    Object.keys(message).forEach(key => {
      const value = message[key];
      if (typeof value === 'object' && value !== null) {
        console.log(`${key}:`, JSON.stringify(value, null, 2));
      } else {
        console.log(`${key}:`, value);
      }
    });
    
    // If there's specific trade data, highlight key info
    if (message.signature) {
      console.log('\n📊 Trade Details:');
      console.log(`   Signature: ${message.signature}`);
    }
    if (message.mint) {
      console.log(`   Token Mint: ${message.mint}`);
    }
    if (message.traderPublicKey) {
      console.log(`   Trader: ${message.traderPublicKey}`);
    }
    if (message.txType) {
      console.log(`   Type: ${message.txType}`);
    }
    if (message.tokenAmount !== undefined) {
      console.log(`   Token Amount: ${message.tokenAmount}`);
    }
    if (message.solAmount !== undefined) {
      console.log(`   SOL Amount: ${message.solAmount}`);
    }
  }

  disconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }
    if (this.ws) {
      this.ws.close();
    }
  }
}

// Main execution
console.log('🚀 PumpPortal Real-Time Trades Monitor');
console.log('=====================================\n');

const monitor = new RealtimeTradesMonitor();
monitor.connect();

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Shutting down gracefully...');
  monitor.disconnect();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n👋 Shutting down gracefully...');
  monitor.disconnect();
  process.exit(0);
});