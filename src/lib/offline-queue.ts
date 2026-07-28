import { POSReceipt } from "@business-os/types";
import { OSBus } from "@business-os/events";

const QUEUE_STORAGE_KEY = "mypoz_offline_receipt_queue";

export interface QueuedReceipt {
  id: string;
  receipt: POSReceipt;
  queuedAt: string;
  attempts: number;
  status: "QUEUED" | "SYNCING" | "FAILED";
}

/**
 * Retrieves all receipts currently pending in the offline FIFO queue.
 */
export function getOfflineQueue(): QueuedReceipt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error("Failed to read offline receipt queue:", error);
    return [];
  }
}

/**
 * Pushes a newly generated POS receipt into the offline FIFO queue.
 */
export function enqueueOfflineReceipt(receipt: POSReceipt): QueuedReceipt {
  const queue = getOfflineQueue();
  const newItem: QueuedReceipt = {
    id: `queue_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    receipt,
    queuedAt: new Date().toISOString(),
    attempts: 0,
    status: "QUEUED",
  };
  queue.push(newItem);
  if (typeof window !== "undefined") {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
  }
  
  // Fire event on OSBus event bus asynchronously
  OSBus.emit("pos.sale.completed", {
    receipt,
    tenantId: receipt.storeName || "store_default",
    timestamp: new Date().toISOString(),
  }).catch((err) => console.error("[POS] Failed to emit pos.sale.completed event:", err));

  return newItem;
}

/**
 * Removes a successfully synchronized receipt from the offline FIFO queue.
 */
export function dequeueOfflineReceipt(queueId: string): void {
  const queue = getOfflineQueue();
  const filtered = queue.filter((item) => item.id !== queueId);
  if (typeof window !== "undefined") {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(filtered));
  }
}

/**
 * Synchronizes queued offline receipts with the backend API.
 */
export async function syncOfflineQueue(apiUrl: string): Promise<{ synced: number; failed: number }> {
  const queue = getOfflineQueue();
  if (queue.length === 0) return { synced: 0, failed: 0 };

  let synced = 0;
  let failed = 0;

  for (const item of queue) {
    try {
      const res = await fetch(`${apiUrl}/commands/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-organization-id": "org_colombo_flagship",
          "x-actor-role": "POS_OPERATOR",
        },
        body: JSON.stringify({
          organizationId: "org_colombo_flagship",
          receiptId: item.receipt.receiptId,
          storeName: item.receipt.storeName || "Colombo Flagship",
          items: item.receipt.items.map((i) => ({
            id: i.name,
            name: i.name,
            quantity: i.quantity,
            price: i.unitPrice,
          })),
          grandTotal: item.receipt.grandTotal,
          paymentMethod: item.receipt.paymentMethod || "CASH",
        }),
      });

      if (res.ok) {
        dequeueOfflineReceipt(item.id);
        synced++;
      } else {
        failed++;
      }
    } catch (error) {
      console.error(`Sync error for receipt ${item.receipt.receiptId}:`, error);
      failed++;
    }
  }

  return { synced, failed };
}
