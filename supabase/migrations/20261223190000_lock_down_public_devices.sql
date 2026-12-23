-- The dashboard now stores its shortcut metadata in browser-local storage.
-- Remove the old anonymous, shared CRUD access so public visitors cannot read,
-- modify, or delete every user's device records if this migration is applied.

DROP POLICY IF EXISTS "Anyone can view devices" ON public.devices;
DROP POLICY IF EXISTS "Anyone can create devices" ON public.devices;
DROP POLICY IF EXISTS "Anyone can update devices" ON public.devices;
DROP POLICY IF EXISTS "Anyone can delete devices" ON public.devices;

REVOKE ALL ON TABLE public.devices FROM anon;
