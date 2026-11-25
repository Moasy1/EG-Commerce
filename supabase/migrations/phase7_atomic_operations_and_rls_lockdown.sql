-- ====================================================================
-- PHASE 7: ATOMIC OPERATIONS & MULTI-TENANT RLS HARDENING
-- ====================================================================

-- 1. ATOMIC LOYALTY POINTS REDEMPTION FUNCTION (Eliminates TOCTOU Race Condition)
CREATE OR REPLACE FUNCTION public.redeem_loyalty_points(
  p_user_id UUID,
  p_points_to_redeem INT,
  p_description TEXT DEFAULT 'Redeemed loyalty voucher'
) RETURNS JSONB AS $$
DECLARE
  v_current_balance INT;
  v_new_balance INT;
BEGIN
  -- Row-level lock on user profile to prevent concurrent overdrafts
  SELECT reward_points_balance INTO v_current_balance
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF v_current_balance IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'User profile not found');
  END IF;

  IF v_current_balance < p_points_to_redeem THEN
    RETURN jsonb_build_object('success', false, 'message', 'Insufficient points balance');
  END IF;

  v_new_balance := v_current_balance - p_points_to_redeem;

  -- Atomic update
  UPDATE public.profiles
  SET reward_points_balance = v_new_balance,
      updated_at = NOW()
  WHERE id = p_user_id;

  -- Insert audit transaction
  INSERT INTO public.reward_transactions (user_id, type, points, description, created_at)
  VALUES (p_user_id, 'redeem', p_points_to_redeem, p_description, NOW());

  RETURN jsonb_build_object('success', true, 'newBalance', v_new_balance);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. HARDEN UGC CAMPAIGNS & PREVENT CROSS-MERCHANT TAMPERING
ALTER TABLE IF EXISTS public.ugc_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.ugc_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can update campaigns" ON public.ugc_campaigns;
DROP POLICY IF EXISTS "Merchants can update own campaigns" ON public.ugc_campaigns;

CREATE POLICY "Merchants can update own campaigns"
  ON public.ugc_campaigns FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.merchants
      WHERE merchants.id = ugc_campaigns.merchant_id
      AND merchants.user_id = auth.uid()
    ) OR
    (auth.jwt() -> 'app_metadata' ->> 'role' IN ('admin', 'superadmin'))
  );

-- 3. HARDEN PLATFORM ORDERS SELECT ACCESS
ALTER TABLE IF EXISTS public.platform_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Platform orders are readable by dashboard clients." ON public.platform_orders;
DROP POLICY IF EXISTS "Users view own platform orders" ON public.platform_orders;

CREATE POLICY "Users view own platform orders"
  ON public.platform_orders FOR SELECT
  TO authenticated
  USING (
    (order_data->>'userId' = auth.uid()::text) OR
    EXISTS (
      SELECT 1 FROM public.merchants
      WHERE merchants.id::text = platform_orders.merchant_id
      AND merchants.user_id = auth.uid()
    ) OR
    (auth.jwt() -> 'app_metadata' ->> 'role' IN ('admin', 'superadmin'))
  );
