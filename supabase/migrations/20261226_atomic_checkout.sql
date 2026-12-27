CREATE OR REPLACE FUNCTION public.create_voltex_order(
  p_user_id uuid,
  p_order_number text,
  p_items jsonb,
  p_discount_code text,
  p_shipping jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_product_id uuid;
  v_product public.products%ROWTYPE;
  v_discount public.discount_codes%ROWTYPE;
  v_item jsonb;
  v_order public.orders%ROWTYPE;
  v_requested integer;
  v_subtotal numeric(10,2) := 0;
  v_discount_amount numeric(10,2) := 0;
  v_shipping_cost numeric(10,2);
  v_total numeric(10,2);
  v_code text;
BEGIN
  IF p_user_id IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'INVALID_ORDER_ITEMS';
  END IF;

  -- Lock products in stable order, then validate aggregate quantities to avoid overselling.
  FOR v_product_id IN
    SELECT DISTINCT (entry->>'productId')::uuid
    FROM jsonb_array_elements(p_items) AS entry
    ORDER BY 1
  LOOP
    SELECT * INTO v_product
    FROM public.products
    WHERE id = v_product_id AND is_active = TRUE
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'PRODUCT_UNAVAILABLE';
    END IF;

    SELECT COALESCE(SUM((entry->>'quantity')::integer), 0)
      INTO v_requested
    FROM jsonb_array_elements(p_items) AS entry
    WHERE (entry->>'productId')::uuid = v_product_id;

    IF v_requested < 1 OR v_product.stock_quantity < v_requested THEN
      RAISE EXCEPTION 'INSUFFICIENT_STOCK';
    END IF;
  END LOOP;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    SELECT * INTO v_product
    FROM public.products
    WHERE id = (v_item->>'productId')::uuid AND is_active = TRUE;

    IF NOT ((v_item->>'size') = ANY(v_product.sizes))
      OR NOT ((v_item->>'color') = ANY(v_product.colors)) THEN
      RAISE EXCEPTION 'INVALID_PRODUCT_VARIANT';
    END IF;

    v_subtotal := v_subtotal + (v_product.price * (v_item->>'quantity')::integer);
  END LOOP;

  v_subtotal := round(v_subtotal, 2);

  IF p_discount_code IS NOT NULL AND btrim(p_discount_code) <> '' THEN
    v_code := upper(btrim(p_discount_code));
    SELECT * INTO v_discount
    FROM public.discount_codes
    WHERE code = v_code
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'DISCOUNT_INVALID';
    END IF;
    IF NOT v_discount.is_active THEN
      RAISE EXCEPTION 'DISCOUNT_INVALID';
    END IF;
    IF v_discount.expires_at IS NOT NULL AND v_discount.expires_at < now() THEN
      RAISE EXCEPTION 'DISCOUNT_EXPIRED';
    END IF;
    IF v_discount.max_uses IS NOT NULL AND v_discount.uses_count >= v_discount.max_uses THEN
      RAISE EXCEPTION 'DISCOUNT_LIMIT_REACHED';
    END IF;
    IF v_subtotal < v_discount.min_order_amount THEN
      RAISE EXCEPTION 'DISCOUNT_MINIMUM_NOT_MET';
    END IF;

    IF v_discount.discount_type = 'percentage' THEN
      v_discount_amount := round(v_subtotal * v_discount.discount_value / 100, 2);
    ELSE
      v_discount_amount := v_discount.discount_value;
    END IF;
    v_discount_amount := LEAST(v_subtotal, v_discount_amount);
  END IF;

  v_shipping_cost := CASE WHEN v_subtotal - v_discount_amount >= 250 THEN 0 ELSE 18 END;
  v_total := round(v_subtotal - v_discount_amount + v_shipping_cost, 2);

  INSERT INTO public.orders (
    order_number, user_id, status, subtotal, discount_code, discount_amount,
    shipping_cost, total, shipping_name, shipping_email, shipping_phone,
    shipping_address, shipping_city, shipping_postal_code, shipping_country, notes
  ) VALUES (
    p_order_number, p_user_id, 'pending_payment', v_subtotal,
    CASE WHEN v_discount.id IS NULL THEN NULL ELSE v_discount.code END,
    v_discount_amount, v_shipping_cost, v_total,
    p_shipping->>'shippingName', p_shipping->>'shippingEmail',
    p_shipping->>'shippingPhone', p_shipping->>'shippingAddress',
    p_shipping->>'shippingCity', p_shipping->>'shippingPostalCode',
    COALESCE(p_shipping->>'shippingCountry', 'Brazil'),
    COALESCE(p_shipping->>'notes', '')
  )
  RETURNING * INTO v_order;

  INSERT INTO public.order_items (
    order_id, product_id, product_name, product_image, unit_price,
    quantity, selected_size, selected_color
  )
  SELECT
    v_order.id,
    product.id,
    product.name,
    product.image_url,
    product.price,
    (entry->>'quantity')::integer,
    entry->>'size',
    entry->>'color'
  FROM jsonb_array_elements(p_items) AS entry
  JOIN public.products product ON product.id = (entry->>'productId')::uuid;

  UPDATE public.products product
  SET stock_quantity = product.stock_quantity - requested.quantity
  FROM (
    SELECT (entry->>'productId')::uuid AS product_id,
           SUM((entry->>'quantity')::integer)::integer AS quantity
    FROM jsonb_array_elements(p_items) AS entry
    GROUP BY (entry->>'productId')::uuid
  ) requested
  WHERE product.id = requested.product_id;

  IF v_discount.id IS NOT NULL THEN
    UPDATE public.discount_codes
    SET uses_count = uses_count + 1
    WHERE id = v_discount.id;
  END IF;

  RETURN to_jsonb(v_order);
END;
$$;

REVOKE ALL ON FUNCTION public.create_voltex_order(uuid, text, jsonb, text, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_voltex_order(uuid, text, jsonb, text, jsonb) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_voltex_order(uuid, text, jsonb, text, jsonb) TO service_role;
