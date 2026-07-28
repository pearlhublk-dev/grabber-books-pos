import "server-only";
import { promises as fs } from "fs";
import path from "path";
import {
  DEFAULT_TENANT,
  type TenantConfig,
  type PlanTier,
} from "@/lib/plans";

/**
 * White-label + license config for this instance. In the multi-tenant Supabase
 * setup this lives per organization; here it's one file for the demo instance.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "tenant.json");

const PLANS: PlanTier[] = ["starter", "business", "enterprise"];

export async function readTenant(): Promise<TenantConfig> {
  try {
    const raw = JSON.parse(await fs.readFile(FILE, "utf8")) as Partial<TenantConfig>;
    return {
      brand: { ...DEFAULT_TENANT.brand, ...raw.brand },
      license: { ...DEFAULT_TENANT.license, ...raw.license },
    };
  } catch {
    return DEFAULT_TENANT;
  }
}

export async function writeTenant(input: {
  brand?: Partial<TenantConfig["brand"]>;
  license?: Partial<TenantConfig["license"]>;
}): Promise<TenantConfig> {
  const current = await readTenant();
  const plan =
    input.license?.plan && PLANS.includes(input.license.plan)
      ? input.license.plan
      : current.license.plan;
  const next: TenantConfig = {
    brand: {
      businessName: (input.brand?.businessName ?? current.brand.businessName).slice(0, 120),
      logoUrl: (input.brand?.logoUrl ?? current.brand.logoUrl).slice(0, 500),
      accentColor: (input.brand?.accentColor ?? current.brand.accentColor).slice(0, 32),
    },
    license: {
      plan,
      expiry: (input.license?.expiry ?? current.license.expiry).slice(0, 20),
      extras: Array.isArray(input.license?.extras)
        ? input.license!.extras
        : current.license.extras,
    },
  };
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(next, null, 2), "utf8");
  await fs.rename(tmp, FILE);
  return next;
}
