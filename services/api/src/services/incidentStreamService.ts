import type { IncomingMessage, ServerResponse } from 'node:http';

export type IncidentStreamEventType =
  | 'connected'
  | 'incident_created'
  | 'incident_updated'
  | 'incident_verified'
  | 'incident_removed';

export interface IncidentStreamPayload {
  reason: string;
  public_id?: string | null;
  at: string;
}

const MAX_SSE_CLIENTS = 500;
const KEEPALIVE_INTERVAL_MS = 25_000;

export class IncidentStreamService {
  private readonly clients = new Set<ServerResponse>();
  private keepaliveTimer: NodeJS.Timeout | null = null;

  subscribe(
    request: IncomingMessage,
    response: ServerResponse,
    corsOrigin: string | null,
  ): boolean {
    if (this.clients.size >= MAX_SSE_CLIENTS) {
      response.writeHead(503, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...(corsOrigin ? { 'Access-Control-Allow-Origin': corsOrigin } : {}),
      });
      response.end(
        JSON.stringify({
          error: {
            code: 'STREAM_CAPACITY_REACHED',
            message: 'Incident stream capacity reached. Retry shortly.',
          },
        }),
      );
      return false;
    }

    response.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
      ...(corsOrigin ? { 'Access-Control-Allow-Origin': corsOrigin, Vary: 'Origin' } : {}),
    });

    if (typeof response.flushHeaders === 'function') {
      response.flushHeaders();
    }

    this.clients.add(response);
    this.ensureKeepalive();

    const cleanup = () => {
      this.clients.delete(response);
      if (this.clients.size === 0) {
        this.stopKeepalive();
      }
    };

    request.on('close', cleanup);
    response.on('close', cleanup);
    response.on('error', cleanup);

    this.writeEvent(response, 'connected', {
      reason: 'SUBSCRIBED',
      public_id: null,
      at: new Date().toISOString(),
    });

    return true;
  }

  broadcast(
    event: Exclude<IncidentStreamEventType, 'connected'>,
    data: Omit<IncidentStreamPayload, 'at'>,
  ): number {
    if (this.clients.size === 0) return 0;

    const payload: IncidentStreamPayload = {
      ...data,
      at: new Date().toISOString(),
    };

    let delivered = 0;
    for (const client of Array.from(this.clients)) {
      if (client.writableEnded || client.destroyed) {
        this.clients.delete(client);
        continue;
      }
      if (this.writeEvent(client, event, payload)) {
        delivered += 1;
      }
    }

    if (this.clients.size === 0) {
      this.stopKeepalive();
    }
    return delivered;
  }

  getClientCount(): number {
    return this.clients.size;
  }

  closeAll(): void {
    this.stopKeepalive();
    for (const client of Array.from(this.clients)) {
      try {
        if (!client.writableEnded && !client.destroyed) {
          client.end();
        }
      } catch {
        // Ignore already-closed client sockets on shutdown
      }
    }
    this.clients.clear();
  }

  private writeEvent(
    response: ServerResponse,
    event: IncidentStreamEventType,
    payload: IncidentStreamPayload,
  ): boolean {
    try {
      response.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
      return true;
    } catch {
      this.clients.delete(response);
      return false;
    }
  }

  private ensureKeepalive(): void {
    if (this.keepaliveTimer !== null) return;
    this.keepaliveTimer = setInterval(() => {
      for (const client of Array.from(this.clients)) {
        if (client.writableEnded || client.destroyed) {
          this.clients.delete(client);
          continue;
        }
        try {
          client.write(': keepalive\n\n');
        } catch {
          this.clients.delete(client);
        }
      }
      if (this.clients.size === 0) {
        this.stopKeepalive();
      }
    }, KEEPALIVE_INTERVAL_MS);
    this.keepaliveTimer.unref?.();
  }

  private stopKeepalive(): void {
    if (this.keepaliveTimer !== null) {
      clearInterval(this.keepaliveTimer);
      this.keepaliveTimer = null;
    }
  }
}
