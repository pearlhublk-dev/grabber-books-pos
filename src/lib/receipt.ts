import { POSReceipt } from "@business-os/types";
import { formatThermalReceiptText } from "@business-os/pos-core";
import type { Sale } from "@/lib/types";

export { formatThermalReceiptText };

/**
 * Converts a Sale model to POSReceipt interface and formats thermal receipt text (32-char / 48-char).
 */
export function saleToTicketText(sale: Sale, width: number = 32): string {
  const receipt: POSReceipt = {
    receiptId: sale.id,
    storeName: "MyPoz POS Store",
    items: sale.lines.map((l) => ({
      name: l.name,
      quantity: l.quantity,
      unitPrice: l.unitPrice,
      totalPrice: l.lineTotal,
    })),
    subtotal: sale.subtotal,
    taxAmount: 0,
    discountAmount: sale.discountTotal || 0,
    grandTotal: sale.total,
    paymentMethod: sale.paymentMethod === "card" ? "CARD" : "CASH",
    timestamp: sale.createdAt || new Date().toISOString(),
  };

  return formatThermalReceiptText(receipt, width);
}
