alter table public.restaurants add column public_whatsapp text
  check (public_whatsapp is null or public_whatsapp ~ '^[1-9][0-9]{6,14}$');
notify pgrst, 'reload schema';
