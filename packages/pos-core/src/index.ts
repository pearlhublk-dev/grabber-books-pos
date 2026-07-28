import { POSReceipt } from '@business-os/types';

/**
 * Receipt Text Formatter for Thermal Printers (58mm / 80mm roll width)
 */
export function formatThermalReceiptText(receipt: POSReceipt, width: number = 32): string {
  const divider = '='.repeat(width);
  const lineDivider = '-'.repeat(width);

  let text = '';
  text += `${centerText(receipt.storeName.toUpperCase(), width)}\n`;
  if (receipt.storeAddress) {
    text += `${centerText(receipt.storeAddress, width)}\n`;
  }
  text += `${divider}\n`;
  text += `Receipt #: ${receipt.receiptId}\n`;
  text += `Date: ${new Date(receipt.timestamp).toLocaleString('en-LK')}\n`;
  if (receipt.cashierName) text += `Cashier: ${receipt.cashierName}\n`;
  text += `${lineDivider}\n`;

  // Item list
  for (const item of receipt.items) {
    const qtyStr = `${item.quantity}x `;
    const priceStr = `Rs. ${item.totalPrice.toFixed(2)}`;
    const nameMaxLen = width - priceStr.length - 1;
    const nameStr = item.name.length > nameMaxLen ? item.name.substring(0, nameMaxLen) : item.name.padEnd(nameMaxLen);
    text += `${nameStr} ${priceStr}\n`;
  }

  text += `${lineDivider}\n`;
  text += `${"Subtotal:".padEnd(width - 12)} Rs. ${receipt.subtotal.toFixed(2)}\n`;
  if (receipt.taxAmount > 0) {
    text += `${"VAT/Tax:".padEnd(width - 12)} Rs. ${receipt.taxAmount.toFixed(2)}\n`;
  }
  if (receipt.discountAmount > 0) {
    text += `${"Discount:".padEnd(width - 12)} -Rs. ${receipt.discountAmount.toFixed(2)}\n`;
  }
  text += `${divider}\n`;
  text += `${"TOTAL:".padEnd(width - 12)} Rs. ${receipt.grandTotal.toFixed(2)}\n`;
  text += `${divider}\n`;
  text += `${centerText("Thank you for shopping with us!", width)}\n\n\n`;

  return text;
}

function centerText(str: string, width: number): string {
  if (str.length >= width) return str.substring(0, width);
  const padLeft = Math.floor((width - str.length) / 2);
  return ' '.repeat(padLeft) + str;
}
