import CryptoJS from "crypto-js";

export interface LankaPayCheckoutParams {
  merchantId: string;
  terminalId: string;
  transactionId: string;
  amount: number;
  currency: "LKR";
  returnUrl: string;
  qrType: "DYNAMIC" | "STATIC";
}

/**
 * Calculates LankaPay HMAC signature for transaction payload validation.
 */
export function generateLankaPaySignature(
  merchantId: string,
  terminalId: string,
  transactionId: string,
  amount: number,
  secretKey: string
): string {
  const formattedAmount = amount.toFixed(2);
  const raw = `${merchantId}|${terminalId}|${transactionId}|${formattedAmount}`;
  return CryptoJS.HmacSHA256(raw, secretKey).toString(CryptoJS.enc.Hex).toUpperCase();
}

/**
 * Verifies callback signature from LankaPay.
 */
export function verifyLankaPayCallbackSignature(
  merchantId: string,
  transactionId: string,
  status: string,
  signature: string,
  secretKey: string
): boolean {
  const raw = `${merchantId}|${transactionId}|${status}`;
  const calculated = CryptoJS.HmacSHA256(raw, secretKey).toString(CryptoJS.enc.Hex).toUpperCase();
  return calculated === signature.toUpperCase();
}
