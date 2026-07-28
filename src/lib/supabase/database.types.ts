/**
 * Hand-authored subset of the generated Supabase types.
 * Regenerate the full version with:
 *   npx supabase gen types typescript --project-id <ref> > src/lib/supabase/database.types.ts
 */
export type UserRole = "owner" | "manager" | "cashier";
export type PaymentMethodDb = "cash" | "card" | "wholesale" | "mixed";
export type SaleStatus = "completed" | "voided";

export interface Database {
  public: {
    Tables: {
      branches: {
        Row: {
          id: string;
          org_id: string;
          name: string;
          code: string;
          currency: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["branches"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["branches"]["Row"]>;
      };
      products: {
        Row: {
          id: string;
          org_id: string;
          sku: string;
          name: string;
          name_local: string | null;
          brand: string | null;
          category_id: string | null;
          supplier_id: string | null;
          cost_price: number;
          sale_price: number;
          wholesale_price: number | null;
          max_discount: number;
          single_discount: number;
          reorder_level: number;
          warranty_months: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["products"]["Row"]> & {
          org_id: string;
          sku: string;
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Row"]>;
      };
      sales: {
        Row: {
          id: string;
          org_id: string;
          branch_id: string;
          receipt_no: string;
          subtotal: number;
          discount_total: number;
          total: number;
          payment_method: PaymentMethodDb;
          cash_received: number | null;
          change_due: number | null;
          status: SaleStatus;
          client_uuid: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["sales"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["sales"]["Row"]>;
      };
    };
    Functions: {
      create_sale: {
        Args: { payload: Record<string, unknown> };
        Returns: Record<string, unknown>;
      };
      get_sale: { Args: { p_sale: string }; Returns: Record<string, unknown> };
    };
  };
}
