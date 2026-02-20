-- DOJONATION Additional Database Functions
-- These functions enhance the core functionality

-- =================================================================
// UTILITY FUNCTIONS
// =================================================================

-- Function to get dojo member IDs for queries
CREATE OR REPLACE FUNCTION get_dojo_member_ids(dojo_id UUID)
RETURNS UUID[] AS $$
BEGIN
  RETURN ARRAY(
    SELECT id FROM profiles 
    WHERE dojo_id = get_dojo_member_ids.dojo_id 
    AND role != 'sensei'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment video respect count
CREATE OR REPLACE FUNCTION increment_video_respect(video_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE training_videos 
  SET respect_count = respect_count + 1 
  WHERE id = increment_video_respect.video_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user progress metrics
CREATE OR REPLACE FUNCTION get_user_progress_metrics(user_id UUID)
RETURNS TABLE (
  weekly_sessions INTEGER,
  total_minutes INTEGER,
  consistency_score INTEGER,
  belt_progress INTEGER,
  respect_earned INTEGER,
  current_streak INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(a.weekly_sessions, 0) as weekly_sessions,
    COALESCE(a.total_minutes, 0) as total_minutes,
    COALESCE(a.consistency_score, 0) as consistency_score,
    COALESCE(a.belt_progress_percent, 0) as belt_progress,
    COALESCE(a.respect_earned, 0) as respect_earned,
    (
      SELECT COUNT(*)::INTEGER 
      FROM training_sessions ts 
      WHERE ts.user_id = get_user_progress_metrics.user_id 
      AND ts.created_at >= CURRENT_DATE - INTERVAL '7 days'
    ) as current_streak
  FROM analytics a
  WHERE a.user_id = get_user_progress_metrics.user_id
  ORDER BY a.week_start DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user can give respect
CREATE OR REPLACE FUNCTION can_give_respect(giver_id UUID, receiver_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  giver_role TEXT;
  giver_belt TEXT;
  receiver_belt TEXT;
  belt_order TEXT[] := ARRAY['white', 'yellow', 'orange', 'green', 'blue', 'purple', 'brown', 'black'];
  giver_index INTEGER;
  receiver_index INTEGER;
BEGIN
  -- Get giver info
  SELECT role, current_belt INTO giver_role, giver_belt
  FROM profiles 
  WHERE id = can_give_respect.giver_id;
  
  -- Get receiver belt
  SELECT current_belt INTO receiver_belt
  FROM profiles 
  WHERE id = can_give_respect.receiver_id;
  
  -- Sensei can always give respect
  IF giver_role = 'sensei' THEN
    RETURN TRUE;
  END IF;
  
  -- Find belt positions
  giver_index := array_position(belt_order, giver_belt);
  receiver_index := array_position(belt_order, receiver_belt);
  
  -- Higher belt can give respect to lower belt
  RETURN giver_index > receiver_index;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =================================================================
// STORAGE POLICIES
// =================================================================

-- Policy for avatar uploads
CREATE POLICY "Users can upload their own avatars" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'avatars' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own avatars" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'avatars' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy for training video uploads
CREATE POLICY "Users can upload their own training videos" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'training-videos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own training videos" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'training-videos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy for belt proof uploads
CREATE POLICY "Users can upload their own belt proofs" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'belt-proofs' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own belt proofs" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'belt-proofs' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Public read access for training videos
CREATE POLICY "Training videos are publicly readable" ON storage.objects
FOR SELECT USING (
  bucket_id = 'training-videos' AND 
  (storage.foldername(name))[1] = 'public'
);

-- Dojo members can read dojo training videos
CREATE POLICY "Dojo members can read dojo videos" ON storage.objects
FOR SELECT USING (
  bucket_id = 'training-videos' AND 
  EXISTS (
    SELECT 1 FROM profiles p 
    JOIN dojos d ON d.id = p.dojo_id 
    WHERE p.id = auth.uid() 
    AND (storage.foldername(name))[1] = p.dojo_id::text
  )
);

-- =================================================================
// TRIGGERS FOR REAL-TIME UPDATES
// =================================================================

-- Trigger to update respect score when respect is given
CREATE OR REPLACE FUNCTION update_respect_score()
RETURNS TRIGGER AS $$
BEGIN
  -- Update receiver's respect score
  UPDATE profiles 
  SET respect_score = respect_score + 1,
      updated_at = NOW()
  WHERE id = NEW.receiver_id;
  
  -- Create notification for respect received
  INSERT INTO notifications (user_id, type, title, message, action_url)
  VALUES (
    NEW.receiver_id,
    'respect_given',
    'Respect Received!',
    format('Someone gave you respect for your %s!', 
      CASE 
        WHEN NEW.target_type = 'video' THEN 'training video'
        WHEN NEW.target_type = 'profile' THEN 'profile'
        ELSE 'content'
      END
    ),
    CASE 
      WHEN NEW.target_type = 'video' THEN format('/app/videos/%s', NEW.target_id)
      WHEN NEW.target_type = 'profile' THEN format('/app/profile/%s', NEW.target_id)
      ELSE '/app/notifications'
    END
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER respect_given_trigger
AFTER INSERT ON respect_given
FOR EACH ROW EXECUTE FUNCTION update_respect_score();

-- =================================================================
// VIEWS FOR ENHANCED QUERIES
// =================================================================

-- Enhanced public videos view with full user info
CREATE OR REPLACE VIEW enhanced_public_videos_view AS
SELECT 
  tv.*,
  p.full_name as user_name,
  p.current_belt,
  p.respect_score,
  p.avatar_url,
  p.dojo_id,
  d.name as dojo_name,
  d.city as dojo_city,
  d.country as dojo_country,
  -- Calculate time ago
  EXTRACT(EPOCH FROM (NOW() - tv.created_at)) / 3600 as hours_ago
FROM training_videos tv
JOIN profiles p ON tv.user_id = p.id
LEFT JOIN dojos d ON p.dojo_id = d.id
WHERE tv.visibility = 'public'
ORDER BY tv.respect_count DESC, tv.created_at DESC;

-- User's dojo feed view
CREATE OR REPLACE VIEW dojo_feed_view AS
SELECT 
  tv.*,
  p.full_name as user_name,
  p.current_belt,
  p.respect_score,
  p.avatar_url
FROM training_videos tv
JOIN profiles p ON tv.user_id = p.id
WHERE tv.visibility IN ('public', 'dojo')
  AND p.dojo_id IS NOT NULL
ORDER BY tv.created_at DESC;

-- Belt request statistics view
CREATE OR REPLACE VIEW belt_request_stats_view AS
SELECT 
  COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
  COUNT(*) FILTER (WHERE status = 'approved') as approved_count,
  COUNT(*) FILTER (WHERE status = 'rejected') as rejected_count,
  COUNT(*) as total_requests,
  d.name as dojo_name,
  d.sensei_id
FROM belt_requests br
JOIN profiles p ON br.user_id = p.id
LEFT JOIN dojos d ON p.dojo_id = d.id
GROUP BY d.name, d.sensei_id;

-- =================================================================
// SAMPLE DATA INSERTIONS (for development)
-- =================================================================

-- Insert sample katas (remove in production)
INSERT INTO kata_library (name, description, level, duration, difficulty, instructions, created_by, is_verified) VALUES
  ('Heian Shodan', 'Basic kata for beginners', 'beginner', 5, 2, 'Basic movements and breathing', NULL, TRUE),
  ('Heian Nidan', 'Second basic kata', 'beginner', 6, 3, 'Continuing from Heian Shodan', NULL, TRUE),
  ('Tekki Shodan', 'Advanced kata with hand techniques', 'intermediate', 8, 5, 'Hand techniques and movements', NULL, TRUE),
  ('Bassai Dai', 'Complex advanced kata', 'advanced', 12, 8, 'Powerful and dynamic movements', NULL, TRUE)
ON CONFLICT DO NOTHING;

-- Insert sample drills (remove in production)
INSERT INTO training_drills (name, description, focus_area, difficulty_level, duration, reps_sets, instructions, created_by, is_verified) VALUES
  ('Kizami Zuki', 'Basic punch technique', 'speed', 'beginner', 10, '3x10', 'Focus on speed and form', NULL, TRUE),
  ('Mawashi Geri', 'Roundhouse kick', 'flexibility', 'beginner', 15, '3x5 each leg', 'Hip flexibility and rotation', NULL, TRUE),
  ('Footwork Shuttle', 'Agility training', 'agility', 'intermediate', 20, '5 sets', 'Quick direction changes and balance', NULL, TRUE),
  ('Kumite Combinations', 'Sparring combinations', 'technique', 'advanced', 25, 'Various', 'Advanced fighting combinations', NULL, TRUE)
ON CONFLICT DO NOTHING;
