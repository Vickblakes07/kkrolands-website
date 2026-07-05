
-- Storage policies for media and resources buckets
CREATE POLICY "Staff can upload media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('media','resources') AND public.is_staff(auth.uid()));
CREATE POLICY "Staff can update media" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id IN ('media','resources') AND public.is_staff(auth.uid()));
CREATE POLICY "Staff can delete media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id IN ('media','resources') AND public.is_staff(auth.uid()));
CREATE POLICY "Authenticated can read media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id IN ('media','resources'));

-- Extend downloads for per-training materials & display
ALTER TABLE public.downloads
  ADD COLUMN IF NOT EXISTS training_id uuid REFERENCES public.trainings(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS file_name text,
  ADD COLUMN IF NOT EXISTS file_size bigint,
  ADD COLUMN IF NOT EXISTS storage_path text;

CREATE INDEX IF NOT EXISTS downloads_training_id_idx ON public.downloads(training_id);
