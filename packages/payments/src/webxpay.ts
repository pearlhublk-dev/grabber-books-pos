import CryptoJS from "crypto-js";
import { timingSafeEqual } from "crypto";

export interface WebxPayPayload {
  merchantId: string;
  orderId: string;
  amount: number;
  currency: "LKR" | "USD";
  returnUrl: string;
  customFields?: Record<string, string>;
}

export interface WebxPayResponse {
  merchantId: string;
  orderId: string;
  amount: string;
  statusCode: string;
  signature: string;
}

/**
 * Calculates WebxPay HMAC-SHA256 signature for outgoing payment requests.
 */
export function generateWebxPaySignature(
  merchantId: string,
  orderId: string,
  amount: number,
  secretKey: string
): string {
  const formattedAmount = amount.toFixed(2);
  const rawString = `${merchantId}|${orderId}|${formattedAmount}`;
  return CryptoJS.HmacSHA256(rawString, secretKey).toString(CryptoJS.enc.Hex).toUpperCase();
}

/**
 * Calculates WebxPay HMAC-SHA256 signature for callback verification.
 */
export function generateWebxPayCallbackSignature(
  merchantId: string,
  orderId: string,
  amount: string,
  statusCode: string,
  secretKey: string
): string {
  const rawString = `${merchantId}|${orderId}|${amount}|${statusCode}`;
  return CryptoJS.HmacSHA256(rawString, secretKey).toString(CryptoJS.enc.Hex).toUpperCase();
}

/**
 * Verifies incoming HMAC-SHA256 signature from WebxPay callback notification safely against timing attacks.
 */
export function verifyWebxPaySignature(
  response: WebxPayResponse,
  secretKey: string
): boolean {
  const calculated = generateWebxPayCallbackSignature(
    response.merchantId,
    response.orderId,
    response.amount,
    response.statusCode,
    secretKey
  );
  const target = response.signature.toUpperCase();
  if (calculated.length !== target.length) return false;
  return timingSafeEqual(Buffer.from(calculated), Buffer.from(target));
}


/**
 * Formats monetary value according to Sri Lanka standards (LKR X,XXX.XX / Rs. X,XXX.XX).
 */
export function formatLKR(amount: number, prefix: "Rs." | "LKR" = "Rs."): string {
  const formatted = amount.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${prefix} ${formatted}`;
}
