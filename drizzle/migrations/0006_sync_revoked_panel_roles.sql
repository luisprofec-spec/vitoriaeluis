CREATE OR REPLACE FUNCTION public.sync_deleted_panel_admin_role() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN IF OLD.user_id IS NOT NULL THEN DELETE FROM public.user_roles WHERE user_id=OLD.user_id AND role='admin'; END IF; RETURN OLD; END $$;
DROP TRIGGER IF EXISTS sync_deleted_panel_admin_role ON public.panel_admins;
CREATE TRIGGER sync_deleted_panel_admin_role AFTER DELETE ON public.panel_admins FOR EACH ROW EXECUTE FUNCTION public.sync_deleted_panel_admin_role();
