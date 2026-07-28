import { describe, it, expect, beforeEach, vi } from "vitest";
import { OSBus } from "../index";

describe("@business-os/events PlatformEvent & EventBus", () => {
  beforeEach(() => {
    OSBus.clear();
  });

  it("should construct standardized PlatformEvent with version, actor, and organizationId", async () => {
    const handler = vi.fn();

    OSBus.on("inventory.stock.low", handler);

    const event = await OSBus.emit(
      "inventory.stock.low",
      {
        productId: "P101",
        productName: "Ceylon Tea 250g",
        currentQuantity: 2,
        threshold: 5,
      },
      {
        version: 1,
        organizationId: "org_kandy_01",
        actor: { id: "user_kasun", role: "POS_OPERATOR", name: "Kasun" },
        source: "pos",
      }
    );

    expect(event.type).toBe("inventory.stock.low");
    expect(event.version).toBe(1);
    expect(event.organizationId).toBe("org_kandy_01");
    expect(event.actor?.name).toBe("Kasun");
    expect(event.source).toBe("pos");
    expect(handler).toHaveBeenCalledWith(event);
  });

  it("should filter event history by topic namespace and organizationId", async () => {
    await OSBus.emit(
      "sales.checkout.completed",
      {
        receipt: {
          receiptId: "R100",
          storeName: "Colombo",
          items: [],
          subtotal: 1000,
          taxAmount: 0,
          discountAmount: 0,
          grandTotal: 1000,
          paymentMethod: "CASH",
          timestamp: new Date().toISOString(),
        },
        tenantId: "store_colombo",
        timestamp: new Date().toISOString(),
      },
      { organizationId: "org_colombo_01", source: "pos" }
    );

    const salesHistory = OSBus.getHistory({ topic: "sales", organizationId: "org_colombo_01" });
    expect(salesHistory.length).toBe(1);
    expect(salesHistory[0].type).toBe("sales.checkout.completed");
    expect(salesHistory[0].version).toBe(1);
  });
});
