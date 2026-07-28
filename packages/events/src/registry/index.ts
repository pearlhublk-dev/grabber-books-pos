export interface EventDefinition {
  type: string;
  version: number;
  domain: "sales" | "jarvis" | "inventory" | "payment" | "marketplace" | "system";
  producer: string;
  description: string;
}

export const PLATFORM_EVENT_REGISTRY: Record<string, EventDefinition> = {
  "sales.checkout.completed": {
    type: "sales.checkout.completed",
    version: 1,
    domain: "sales",
    producer: "MyPoz POS / Platform Gateway",
    description: "Emitted when a retail or wholesale POS checkout sale completes.",
  },
  "jarvis.consultation.requested": {
    type: "jarvis.consultation.requested",
    version: 1,
    domain: "jarvis",
    producer: "Jarvis AI Studio",
    description: "Emitted when a client initiates a 14-stage AI consulting or SWOT analysis session.",
  },
  "payment.transaction.completed": {
    type: "payment.transaction.completed",
    version: 1,
    domain: "payment",
    producer: "Platform Gateway (WebxPay / PayHere / Cash)",
    description: "Emitted when a payment transaction is successfully processed.",
  },
  "inventory.stock.low": {
    type: "inventory.stock.low",
    version: 1,
    domain: "inventory",
    producer: "MyPoz POS / Inventory Engine",
    description: "Emitted when product quantity drops below reorder threshold.",
  },
  "marketplace.booking.created": {
    type: "marketplace.booking.created",
    version: 1,
    domain: "marketplace",
    producer: "PearlHub Marketplace",
    description: "Emitted when a stay, vehicle, or event booking is confirmed.",
  },
  "system.health.checked": {
    type: "system.health.checked",
    version: 1,
    domain: "system",
    producer: "Platform Gateway",
    description: "Emitted during periodic health & latency verification checks.",
  },
};
