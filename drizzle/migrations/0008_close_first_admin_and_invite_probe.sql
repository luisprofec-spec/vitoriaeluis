CREATE OR REPLACE FUNCTION public.handle_first_admin()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$ BEGIN RETURN NEW; END $$;
COMMENT ON FUNCTION public.handle_first_admin() IS 'DEPRECATED: admin access is granted only through panel_admins invitations';
REVOKE EXECUTE ON FUNCTION public.check_admin_invite_status(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_admin_invite_status(text) TO service_role;