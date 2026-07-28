import type { POSReceipt } from "@business-os/types";

export interface OSEventPayloads {
  "sales.checkout.completed": {
    receipt: POSReceipt;
    tenantId: string;
    timestamp: string;
  };
  "pos.sale.completed": {
    receipt: POSReceipt;
    tenantId: string;
    timestamp: string;
  };
  "jarvis.consultation.requested": {
    sessionId: string;
    businessName: string;
    industry: string;
    timestamp: string;
  };
  "inventory.stock.low": {
    productId: string;
    productName: string;
    currentQuantity: number;
    threshold: number;
  };
  "payment.transaction.completed": {
    transactionId: string;
    orderId: string;
    amount: number;
    currency: "LKR" | "USD";
    gateway: "WEBXPAY" | "PAYHERE" | "STRIPE" | "CASH";
  };
  "marketplace.booking.created": {
    bookingId: string;
    listingTitle: string;
    customerEmail: string;
    totalLKR: number;
  };
  "system.health.checked": {
    serviceName: string;
    status: "ok" | "degraded";
    timestamp: string;
  };
}

export type OSEventType = keyof OSEventPayloads;

export interface PlatformEvent<T = any> {
  id: string;
  type: string;
  version: number;
  timestamp: string;
  organizationId?: string;
  actor?: {
    id: string;
    role: string;
    name?: string;
  };
  source: string;
  correlationId?: string;
  payload: T;
  metadata?: Record<string, any>;
}

// Alias for backwards compatibility
export type OSEventEnvelope<T extends OSEventType = OSEventType> = PlatformEvent<OSEventPayloads[T]>;

export type OSEventHandler<T extends OSEventType> = (event: PlatformEvent<OSEventPayloads[T]>) => void | Promise<void>;

export class BusinessOSEventBus {
  private static instance: BusinessOSEventBus;
  private listeners: Map<OSEventType | string, Set<OSEventHandler<any>>> = new Map();
  private history: PlatformEvent[] = [];
  private maxHistorySize = 200;

  public static getInstance(): BusinessOSEventBus {
    if (!BusinessOSEventBus.instance) {
      BusinessOSEventBus.instance = new BusinessOSEventBus();
    }
    return BusinessOSEventBus.instance;
  }

  public on<T extends OSEventType>(event: T | string, handler: OSEventHandler<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler);

    return () => {
      this.off(event, handler);
    };
  }

  public off<T extends OSEventType>(event: T | string, handler: OSEventHandler<T>): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  public createEvent<T extends OSEventType>(
    event: T,
    payload: OSEventPayloads[T],
    options?: {
      version?: number;
      organizationId?: string;
      actor?: { id: string; role: string; name?: string };
      source?: string;
      correlationId?: string;
      metadata?: Record<string, any>;
    }
  ): PlatformEvent<OSEventPayloads[T]> {
    return {
      id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type: event,
      version: options?.version || 1,
      timestamp: new Date().toISOString(),
      organizationId: options?.organizationId || "org_default",
      actor: options?.actor || { id: "actor_system", role: "SYSTEM", name: "Platform Gateway" },
      source: options?.source || "api",
      correlationId: options?.correlationId || `corr_${Date.now()}`,
      payload,
      metadata: options?.metadata || {},
    };
  }

  public async emit<T extends OSEventType>(
    event: T,
    payload: OSEventPayloads[T],
    options?: {
      version?: number;
      organizationId?: string;
      actor?: { id: string; role: string; name?: string };
      source?: string;
      correlationId?: string;
      metadata?: Record<string, any>;
    }
  ): Promise<PlatformEvent<OSEventPayloads[T]>> {
    const platformEvent = this.createEvent(event, payload, options);

    this.history.unshift(platformEvent);
    if (this.history.length > this.maxHistorySize) {
      this.history.pop();
    }

    const handlers = this.listeners.get(event);
    if (handlers && handlers.size > 0) {
      const promises = Array.from(handlers).map(async (handler) => {
        try {
          await handler(platformEvent);
        } catch (err) {
          console.error(`[OSBus] Error executing listener for event '${event}':`, err);
        }
      });
      await Promise.all(promises);
    }

    return platformEvent;
  }

  public getHistory(filter?: { topic?: string; organizationId?: string }): PlatformEvent[] {
    let result = [...this.history];
    if (filter?.topic) {
      result = result.filter((e) => e.type.startsWith(filter.topic!) || e.source.includes(filter.topic!));
    }
    if (filter?.organizationId) {
      result = result.filter((e) => e.organizationId === filter.organizationId);
    }
    return result;
  }

  public clear(): void {
    this.listeners.clear();
    this.history = [];
  }
}

export const OSBus = BusinessOSEventBus.getInstance();
