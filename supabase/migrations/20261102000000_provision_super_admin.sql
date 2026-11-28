-- ============================================================
-- Nroma Agency — Primary Super Admin Provisioning Migration
-- Target Account: marketing@nroma.co
-- ============================================================

-- Function with text parameter
CREATE OR REPLACE FUNCTION public.provision_nroma_admin_user(target_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Verify the user exists in auth.users
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE lower(email) = lower(trim(target_email));

  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'لم يتم العثور على الحساب في auth.users. يُرجى إنشاء الحساب أولاً من صفحة Authentication > Users'
    );
  END IF;

  -- Upsert into public.profiles with role = 'admin' and status = 'active'
  INSERT INTO public.profiles (id, email, full_name, role, status, updated_at)
  VALUES (
    v_user_id,
    lower(trim(target_email)),
    'Nroma Super Admin',
    'admin',
    'active',
    now()
  )
  ON CONFLICT (id) DO UPDATE
  SET
    role = 'admin',
    status = 'active',
    updated_at = now();

  RETURN jsonb_build_object(
    'success', true,
    'user_id', v_user_id,
    'email', lower(trim(target_email)),
    'role', 'admin',
    'status', 'active'
  );
END;
$$;

-- Parameterless overload defaulting to marketing@nroma.co
CREATE OR REPLACE FUNCTION public.provision_nroma_admin_user()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
BEGIN
  RETURN public.provision_nroma_admin_user('marketing@nroma.co'::text);
END;
$$;

-- Grant execution permissions
GRANT EXECUTE ON FUNCTION public.provision_nroma_admin_user(text) TO postgres, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.provision_nroma_admin_user() TO postgres, anon, authenticated, service_role;
