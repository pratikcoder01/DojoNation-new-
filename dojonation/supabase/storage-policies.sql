-- DOJONATION - Supabase Storage Policies
-- Run this AFTER creating buckets in Supabase Dashboard

-- Enable RLS on storage
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create buckets if they don't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('avatars', 'avatars', false),
  ('training-videos', 'training-videos', false),
  ('belt-proofs', 'belt-proofs', false)
ON CONFLICT (id) DO NOTHING;

-- =================================================================
-- TRAINING VIDEOS BUCKET
-- =================================================================

-- Users can upload their own training videos
CREATE POLICY "Users upload own training videos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'training-videos'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can view their own videos or public videos
CREATE POLICY "Users view own or public training videos"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'training-videos'
  AND (
    auth.uid()::text = (storage.foldername(name))[1]
    OR storage.foldername(name) = 'public'
  )
);

-- Users can update their own videos
CREATE POLICY "Users update own training videos"
ON storage.objects FOR UPDATE
WITH CHECK (
  bucket_id = 'training-videos'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own videos
CREATE POLICY "Users delete own training videos"
ON storage.objects FOR DELETE
WITH CHECK (
  bucket_id = 'training-videos'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- =================================================================
-- BELT PROOFS BUCKET
-- =================================================================

-- Students can upload their own belt proofs
CREATE POLICY "Students upload own belt proofs"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'belt-proofs'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can view their own belt proofs
CREATE POLICY "Users view own belt proofs"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'belt-proofs'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can update their own belt proofs
CREATE POLICY "Users update own belt proofs"
ON storage.objects FOR UPDATE
WITH CHECK (
  bucket_id = 'belt-proofs'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own belt proofs
CREATE POLICY "Users delete own belt proofs"
ON storage.objects FOR DELETE
WITH CHECK (
  bucket_id = 'belt-proofs'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- =================================================================
-- AVATARS BUCKET
-- =================================================================

-- Users can upload their own avatars
CREATE POLICY "Users upload own avatars"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can view their own avatars
CREATE POLICY "Users view own avatars"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can update their own avatars
CREATE POLICY "Users update own avatars"
ON storage.objects FOR UPDATE
WITH CHECK (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own avatars
CREATE POLICY "Users delete own avatars"
ON storage.objects FOR DELETE
WITH CHECK (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- =================================================================
-- SUCCESS MESSAGE
SELECT 'Supabase Storage policies implemented successfully!' as message;
