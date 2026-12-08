ALTER TABLE public.contributions ADD COLUMN IF NOT EXISTS mp_payment_id text, ADD COLUMN IF NOT EXISTS message_text text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS card_style text NOT NULL DEFAULT 'floral';
ALTER TABLE public.contributions DROP CONSTRAINT contributions_status_check;
ALTER TABLE public.contributions ADD CONSTRAINT contributions_status_check CHECK (status = ANY (ARRAY['Pendente','Confirmado','pending_confirmation','confirmed','cancelled','awaiting_payment']));
GRANT ALL ON public.contributions TO service_role;