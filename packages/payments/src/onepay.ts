import CryptoJS from "crypto-js";

export interface OnePayCheckoutParams {
  app_id: string;
  reference: string;
  amount: number;
  currency: "LKR";
  customer_first_name: string;
  customer_last_name: string;
  customer_email: string;
  customer_phone: string;
  redirect_url: string;
  callback_url: string;
}

/**
 * Calculates OnePay MD5 / SHA256 signature for merchant payment initiation.
 */
export function generateOnePayHash(
  appId: string,
  reference: string,
  amount: number,
  appSecret: string
): string {
  const formattedAmount = amount.toFixed(2);
  const rawString = `${appId}${reference}${formattedAmount}${appSecret}`;
  return CryptoJS.SHA256(rawString).toString(CryptoJS.enc.Hex).toLowerCase();
}

/**
 * Verifies callback hash from OnePay.
 */
export function verifyOnePayCallbackHash(
  appId: string,
  reference: string,
  amount: number,
  status: string,
  hash: string,
  appSecret: string
): boolean {
  const formattedAmount = amount.toFixed(2);
  const rawString = `${appId}${reference}${formattedAmount}${status}${appSecret}`;
  const calculated = CryptoJS.SHA256(rawString).toString(CryptoJS.enc.Hex).toLowerCase();
  return calculated === hash.toLowerCase();
}
