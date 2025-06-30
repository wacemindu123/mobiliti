import axios from 'axios';

interface RemoteConnection {
  host: string;
  port: number;
  connected: boolean;
}

type OutputCallback = (data: string) => void;
type ErrorCallback = (error: string) => void;

class RemoteService {
  private connection: RemoteConnection | null = null;
  private ws: WebSocket | null = null;
  private outputCallbacks: OutputCallback[] = [];
  private errorCallbacks: ErrorCallback[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  async connect(host: string = 'localhost', port: number = 3001): Promise<void> {
    try {
      // First, check if the remote agent is available
      const response = await axios.get(`http://${host}:${port}/health`, {
        timeout: 5000,
      });

      if (response.status === 200) {
        this.connection = { host, port, connected: true };
        await this.connectWebSocket();
        this.reconnectAttempts = 0;
      } else {
        throw new Error('Remote agent not responding');
      }
    } catch (error) {
      throw new Error('Failed to connect to remote agent');
    }
  }

  private async connectWebSocket(): Promise<void> {
    if (!this.connection) return;

    const wsUrl = `ws://${this.connection.host}:${this.connection.port}/ws`;
    
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        resolve();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'output') {
            this.outputCallbacks.forEach(callback => callback(data.content));
          } else if (data.type === 'error') {
            this.errorCallbacks.forEach(callback => callback(data.content));
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        reject(new Error('WebSocket connection failed'));
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.handleDisconnection();
      };
    });
  }

  private handleDisconnection(): void {
    if (this.connection) {
      this.connection.connected = false;
    }

    // Attempt to reconnect
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        if (this.connection) {
          this.connect(this.connection.host, this.connection.port);
        }
      }, 2000 * this.reconnectAttempts);
    }
  }

  async executeCommand(command: string): Promise<void> {
    if (!this.connection?.connected || !this.ws) {
      throw new Error('Not connected to remote agent');
    }

    const message = {
      type: 'command',
      content: command,
      timestamp: Date.now(),
    };

    this.ws.send(JSON.stringify(message));
  }

  async runScript(scriptPath: string, args: string[] = []): Promise<void> {
    const command = `${scriptPath} ${args.join(' ')}`;
    await this.executeCommand(command);
  }

  async deployProject(deployCommand: string): Promise<void> {
    await this.executeCommand(deployCommand);
  }

  async buildProject(buildCommand: string): Promise<void> {
    await this.executeCommand(buildCommand);
  }

  async runTests(testCommand: string): Promise<void> {
    await this.executeCommand(testCommand);
  }

  onOutput(callback: OutputCallback): void {
    this.outputCallbacks.push(callback);
  }

  onError(callback: ErrorCallback): void {
    this.errorCallbacks.push(callback);
  }

  removeOutputCallback(callback: OutputCallback): void {
    this.outputCallbacks = this.outputCallbacks.filter(cb => cb !== callback);
  }

  removeErrorCallback(callback: ErrorCallback): void {
    this.errorCallbacks = this.errorCallbacks.filter(cb => cb !== callback);
  }

  async disconnect(): Promise<void> {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    if (this.connection) {
      this.connection.connected = false;
      this.connection = null;
    }

    this.outputCallbacks = [];
    this.errorCallbacks = [];
    this.reconnectAttempts = 0;
  }

  isConnected(): boolean {
    return this.connection?.connected || false;
  }

  getConnectionInfo(): RemoteConnection | null {
    return this.connection;
  }

  async getSystemInfo(): Promise<any> {
    if (!this.connection?.connected) {
      throw new Error('Not connected to remote agent');
    }

    try {
      const response = await axios.get(
        `http://${this.connection.host}:${this.connection.port}/system-info`
      );
      return response.data;
    } catch (error) {
      throw new Error('Failed to get system info');
    }
  }

  async listFiles(directory: string): Promise<any[]> {
    if (!this.connection?.connected) {
      throw new Error('Not connected to remote agent');
    }

    try {
      const response = await axios.get(
        `http://${this.connection.host}:${this.connection.port}/files`,
        { params: { path: directory } }
      );
      return response.data;
    } catch (error) {
      throw new Error('Failed to list files');
    }
  }
}

export default new RemoteService();
