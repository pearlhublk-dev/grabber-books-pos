import { describe, it, expect } from "vitest";
import { hasPermission, assertPermission } from "../index";

describe("@business-os/permissions RBAC Matrix", () => {
  it("should allow OWNER full access to system:admin and organization:manage", () => {
    expect(hasPermission("OWNER", "system:admin")).toBe(true);
    expect(hasPermission("OWNER", "organization:manage")).toBe(true);
  });

  it("should allow POS_OPERATOR to perform sales:checkout but deny organization:manage", () => {
    expect(hasPermission("POS_OPERATOR", "sales:checkout")).toBe(true);
    expect(hasPermission("POS_OPERATOR", "organization:manage")).toBe(false);
  });

  it("should throw error when assertPermission fails", () => {
    expect(() => assertPermission("AUDITOR", "sales:refund")).toThrowError(
      "Forbidden: Role 'AUDITOR' lacks required permission 'sales:refund'"
    );
  });
});
