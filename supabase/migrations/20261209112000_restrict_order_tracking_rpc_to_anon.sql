-- Limit public order tracking RPCs to storefront visitors using the anon role.
-- Customer account history continues to use its own authenticated, phone-scoped RLS policies.
REVOKE EXECUTE ON FUNCTION public.create_store_order_with_tracking(
  text, text, text, text, text, text, text, jsonb
) FROM authenticated;

REVOKE EXECUTE ON FUNCTION public.track_store_order(uuid)
  FROM authenticated;
