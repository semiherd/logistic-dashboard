// services/dispatch/src/services/sse.manager.ts
import { Response } from 'express';

class SSEManager {
  // Store active HTTP responses (connections)
  private clients: Map<string, Response> = new Map();

  addClient(id: string, res: Response) {
    this.clients.set(id, res);
    
    // Cleanup when dispatcher closes the tab or refreshes
    res.on('close', () => {
      this.clients.delete(id);
      console.log(`Connection ${id} closed. Active clients: ${this.clients.size}`);
    });
  }

  broadcast(event: string, data: any,id?: string) {
    let payload = '';
    
    if (id) payload += `id: ${id}\n`;
    payload += `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    
    this.clients.forEach(client => client.write(payload));
  }
}

export const sseManager = new SSEManager();