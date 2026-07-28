-- =============================================================
-- POS Stored Procedures (RPCs) for Supabase Database Integration
-- =============================================================

-- 1. Create Sale (Atomic Transaction: inserts sale record, line items, & decrements stock)
CREATE OR REPLACE FUNCTION create_sale(
  p_branch_id UUID,
  p_customer_id UUID,
  p_subtotal NUMERIC,
  p_discount NUMERIC,
  p_tax NUMERIC,
  p_total NUMERIC,
  p_payment_method TEXT,
  p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_sale_id UUID;
  v_item JSONB;
  v_product_id UUID;
  v_qty INT;
  v_unit_price NUMERIC;
BEGIN
  -- Insert Main Sale Record
  INSERT INTO sales (
    branch_id,
    customer_id,
    subtotal,
    discount,
    tax,
    total,
    payment_method,
    created_at
  ) VALUES (
    p_branch_id,
    p_customer_id,
    p_subtotal,
    p_discount,
    p_tax,
    p_total,
    p_payment_method,
    NOW()
  )
  RETURNING id INTO v_sale_id;

  -- Iterate through items array and insert sale items & update stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::UUID;
    v_qty        := (v_item->>'quantity')::INT;
    v_unit_price := (v_item->>'unit_price')::NUMERIC;

    -- Insert sale line item
    INSERT INTO sale_items (
      sale_id,
      product_id,
      quantity,
      unit_price,
      total_price
    ) VALUES (
      v_sale_id,
      v_product_id,
      v_qty,
      v_unit_price,
      v_qty * v_unit_price
    );

    -- Decrement Product Inventory in Stock Table
    UPDATE inventory
    SET quantity = quantity - v_qty,
        updated_at = NOW()
    WHERE product_id = v_product_id
      AND branch_id = p_branch_id;
  END LOOP;

  RETURN jsonb_build_object(
    'success', true,
    'sale_id', v_sale_id
  );
EXCEPTION WHEN OTHERS THEN
  RAISE EXCEPTION 'Failed to execute create_sale transaction: %', SQLERRM;
END;
$$;


-- 2. Fetch POS Product Catalog
CREATE OR REPLACE FUNCTION catalog(p_branch_id UUID)
RETURNS TABLE (
  id UUID,
  name TEXT,
  barcode TEXT,
  price NUMERIC,
  stock INT,
  category TEXT
)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT 
    p.id,
    p.name,
    p.barcode,
    p.price,
    COALESCE(i.quantity, 0) AS stock,
    p.category
  FROM products p
  LEFT JOIN inventory i ON i.product_id = p.id AND i.branch_id = p_branch_id
  WHERE p.active = true;
$$;


-- 3. Product Lookup by Barcode
CREATE OR REPLACE FUNCTION product_by_barcode(p_branch_id UUID, p_barcode TEXT)
RETURNS TABLE (
  id UUID,
  name TEXT,
  barcode TEXT,
  price NUMERIC,
  stock INT
)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT 
    p.id,
    p.name,
    p.barcode,
    p.price,
    COALESCE(i.quantity, 0) AS stock
  FROM products p
  LEFT JOIN inventory i ON i.product_id = p.id AND i.branch_id = p_branch_id
  WHERE p.barcode = p_barcode AND p.active = true
  LIMIT 1;
$$;


-- 4. Inventory Statistics
CREATE OR REPLACE FUNCTION inventory_stats(p_branch_id UUID)
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT jsonb_build_object(
    'total_products', COUNT(p.id),
    'low_stock_count', COUNT(CASE WHEN COALESCE(i.quantity, 0) < 5 THEN 1 END),
    'out_of_stock_count', COUNT(CASE WHEN COALESCE(i.quantity, 0) <= 0 THEN 1 END)
  )
  FROM products p
  LEFT JOIN inventory i ON i.product_id = p.id AND i.branch_id = p_branch_id;
$$;
