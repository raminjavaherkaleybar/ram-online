-- Secure order tracking rollout for RAM ONLINE.
-- The legacy order-id/mobile RPC remains available during the transition.
-- Existing orders already have tracking_token values; do not rotate them.

CREATE OR REPLACE FUNCTION public.create_store_order_with_tracking(
  p_full_name text,
  p_mobile text,
  p_province text,
  p_city text,
  p_address text,
  p_postal_code text,
  p_note text,
  p_items jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_result jsonb;
  v_order_id bigint;
  v_tracking_token uuid;
BEGIN
  -- Keep the existing validated order-creation flow and its inventory locks.
  v_result := public.create_store_order(
    p_full_name,
    p_mobile,
    p_province,
    p_city,
    p_address,
    p_postal_code,
    p_note,
    p_items
  );

  IF COALESCE((v_result ->> 'success')::boolean, false) IS NOT TRUE THEN
    RETURN v_result;
  END IF;

  v_order_id := NULLIF(v_result ->> 'order_id', '')::bigint;
  IF v_order_id IS NULL THEN
    RAISE EXCEPTION 'پاسخ ثبت سفارش معتبر نیست.';
  END IF;

  SELECT o.tracking_token
    INTO v_tracking_token
  FROM public.orders AS o
  WHERE o.id = v_order_id;

  -- Backfill only this new order if a legacy row somehow lacks a token.
  IF v_tracking_token IS NULL THEN
    UPDATE public.orders AS o
       SET tracking_token = gen_random_uuid()
     WHERE o.id = v_order_id
       AND o.tracking_token IS NULL
    RETURNING o.tracking_token INTO v_tracking_token;
  END IF;

  IF v_tracking_token IS NULL THEN
    RAISE EXCEPTION 'ساخت کد پیگیری سفارش انجام نشد.';
  END IF;

  RETURN v_result || jsonb_build_object(
    'tracking_token',
    v_tracking_token::text
  );
END;
$function$;

-- This order-creation endpoint is intentionally callable from the storefront.
REVOKE ALL ON FUNCTION public.create_store_order_with_tracking(
  text, text, text, text, text, text, text, jsonb
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_store_order_with_tracking(
  text, text, text, text, text, text, text, jsonb
) TO anon, authenticated;

-- The UUID token is an unguessable bearer credential. Expose only the
-- narrowly-scoped lookup function to storefront roles; it returns no address
-- or phone number and does not expose the token itself.
REVOKE ALL ON FUNCTION public.track_store_order(uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.track_store_order(uuid)
  TO anon, authenticated;
