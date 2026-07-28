import { describe, it, expect } from "vitest";
import {
  generateWebxPaySignature,
  generateWebxPayCallbackSignature,
  verifyWebxPaySignature,
  formatLKR,
  generatePayHereHash,
} from "../index";

describe("@business-os/payments", () => {
  const secretKey = "test_secret_key_123";

  it("should generate consistent WebxPay HMAC-SHA256 signature for request", () => {
    const sig1 = generateWebxPaySignature("1001", "ORD_55", 1500.5, secretKey);
    const sig2 = generateWebxPaySignature("1001", "ORD_55", 1500.5, secretKey);

    expect(sig1).toBe(sig2);
    expect(sig1.length).toBe(64);
  });

  it("should verify valid WebxPay response signature", () => {
    const merchantId = "1001";
    const orderId = "ORD_55";
    const amount = "1500.50";
    const statusCode = "0";

    const callbackSignature = generateWebxPayCallbackSignature(
      merchantId,
      orderId,
      amount,
      statusCode,
      secretKey
    );

    const isValid = verifyWebxPaySignature(
      {
        merchantId,
        orderId,
        amount,
        statusCode,
        signature: callbackSignature,
      },
      secretKey
    );

    expect(isValid).toBe(true);
  });

  it("should format LKR currency correctly according to Sri Lanka rules", () => {
    expect(formatLKR(1250)).toBe("Rs. 1,250.00");
    expect(formatLKR(4500.5, "LKR")).toBe("LKR 4,500.50");
  });

  it("should generate PayHere MD5 hash", () => {
    const hash = generatePayHereHash("M12345", "ORD_99", 2500, "LKR", "secret_abc");
    expect(hash.length).toBe(32);
  });
});
