-- DOJONATION Production Database Schema
-- Complete karate platform backend with full security and scalability

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =================================================================
-- CORE USER MANAGEMENT
-- =================================================================

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'athlete', 'sensei')),
  karate_style TEXT NOT NULL,
  current_belt TEXT NOT NULL,
  years_training INTEGER NOT NULL CHECK (years_training >= 0),
  weight_class TEXT,
  dojo_id UUID REFERENCES dojos(id),
  respect_score INTEGER DEFAULT 0 CHECK (respect_score >= 0),
  avatar_url TEXT,
  bio TEXT,
  competition_level TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  last_active TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Dojos table
CREATE TABLE IF NOT EXISTS dojos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  sensei_id UUID NOT NULL REFERENCES profiles(id),
  invite_code TEXT UNIQUE NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  verified BOOLEAN DEFAULT FALSE,
  verification_documents TEXT[], -- Array of document URLs
  max_members INTEGER DEFAULT 100,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =================================================================
-- TRAINING & PROGRESS SYSTEM
-- =================================================================

-- Belt requests table
CREATE TABLE IF NOT EXISTS belt_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  requested_belt TEXT NOT NULL,
  current_belt TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  video_proof_url TEXT,
  additional_notes TEXT,
  sensei_feedback TEXT,
  approved_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Training sessions table
CREATE TABLE IF NOT EXISTS training_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  type TEXT NOT NULL CHECK (type IN ('kata', 'drills', 'sparring', 'conditioning', 'meditation')),
  subtype TEXT, -- e.g., "Heian Shodan", "Kizami Zuki"
  duration INTEGER NOT NULL CHECK (duration > 0), -- in minutes
  intensity_level INTEGER CHECK (intensity_level BETWEEN 1 AND 10),
  notes TEXT,
  calories_burned INTEGER,
  completed BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Training videos table
CREATE TABLE IF NOT EXISTS training_videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration INTEGER, -- in seconds
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'dojo', 'public')),
  tags TEXT[],
  training_type TEXT CHECK (training_type IN ('kata', 'drills', 'sparring', 'conditioning')),
  is_featured BOOLEAN DEFAULT FALSE,
  respect_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =================================================================
-- SOCIAL & COMMUNICATION FEATURES
-- =================================================================

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID NOT NULL REFERENCES profiles(id),
  receiver_id UUID REFERENCES profiles(id), -- NULL for group messages
  dojo_id UUID REFERENCES dojos(id), -- For dojo-wide messages
  content TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'video', 'file')),
  attachment_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Message participants table (for group messages)
CREATE TABLE IF NOT EXISTS message_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  last_read_message_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(message_id, user_id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  type TEXT NOT NULL CHECK (type IN ('belt_request', 'belt_approved', 'belt_rejected', 'dojo_invite', 'message', 'respect_given', 'new_follower', 'training_reminder')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB, -- Additional notification data
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  action_url TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Respect system table
CREATE TABLE IF NOT EXISTS respect_given (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  giver_id UUID NOT NULL REFERENCES profiles(id),
  receiver_id UUID NOT NULL REFERENCES profiles(id),
  target_type TEXT NOT NULL CHECK (target_type IN ('video', 'profile', 'comment')),
  target_id UUID NOT NULL, -- ID of the video, profile, or comment
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(giver_id, receiver_id, target_type, target_id)
);

-- =================================================================
-- ANALYTICS & INSIGHTS
-- =================================================================

-- Analytics table
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  week_start DATE NOT NULL,
  weekly_sessions INTEGER DEFAULT 0 CHECK (weekly_sessions >= 0),
  total_minutes INTEGER DEFAULT 0 CHECK (total_minutes >= 0),
  consistency_score INTEGER DEFAULT 0 CHECK (consistency_score BETWEEN 0 AND 100),
  belt_progress_percent INTEGER DEFAULT 0 CHECK (belt_progress_percent BETWEEN 0 AND 100),
  respect_earned INTEGER DEFAULT 0,
  calories_burned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, week_start)
);

-- Training plans table
CREATE TABLE IF NOT EXISTS training_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  name TEXT NOT NULL,
  description TEXT,
  difficulty_level TEXT CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
  focus_areas TEXT[],
  estimated_duration INTEGER, -- in minutes
  exercises JSONB, -- Array of exercise objects
  is_public BOOLEAN DEFAULT FALSE,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =================================================================
-- CONTENT MANAGEMENT
-- =================================================================

-- Kata library table
CREATE TABLE IF NOT EXISTS kata_library (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  style TEXT, -- Shotokan, Goju-ryu, etc.
  duration INTEGER, -- in minutes
  difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 10),
  video_url TEXT,
  diagram_url TEXT,
  instructions TEXT,
  created_by UUID REFERENCES profiles(id),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Training drills table
CREATE TABLE IF NOT EXISTS training_drills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  focus_area TEXT NOT NULL CHECK (focus_area IN ('speed', 'power', 'flexibility', 'balance', 'endurance', 'technique')),
  equipment_needed TEXT[],
  difficulty_level TEXT CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
  duration INTEGER, -- in minutes
  reps_sets TEXT, -- e.g., "3x10" or "5 sets"
  video_url TEXT,
  instructions TEXT,
  created_by UUID REFERENCES profiles(id),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =================================================================
-- INDEXES FOR PERFORMANCE
-- =================================================================

-- Profile indexes
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_dojo_id ON profiles(dojo_id);
CREATE INDEX IF NOT EXISTS idx_profiles_karate_style ON profiles(karate_style);
CREATE INDEX IF NOT EXISTS idx_profiles_current_belt ON profiles(current_belt);
CREATE INDEX IF NOT EXISTS idx_profiles_respect_score ON profiles(respect_score DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_last_active ON profiles(last_active DESC);

-- Dojo indexes
CREATE INDEX IF NOT EXISTS idx_dojos_sensei_id ON dojos(sensei_id);
CREATE INDEX IF NOT EXISTS idx_dojos_invite_code ON dojos(invite_code);
CREATE INDEX IF NOT EXISTS idx_dojos_verified ON dojos(verified);
CREATE INDEX IF NOT EXISTS idx_dojos_city_country ON dojos(city, country);

-- Belt request indexes
CREATE INDEX IF NOT EXISTS idx_belt_requests_user_id ON belt_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_belt_requests_status ON belt_requests(status);
CREATE INDEX IF NOT EXISTS idx_belt_requests_created_at ON belt_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_belt_requests_dojo ON belt_requests(user_id) 
  WHERE status = 'pending';

-- Training session indexes
CREATE INDEX IF NOT EXISTS idx_training_sessions_user_id ON training_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_training_sessions_type ON training_sessions(type);
CREATE INDEX IF NOT EXISTS idx_training_sessions_created_at ON training_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_training_sessions_weekly ON training_sessions(user_id, created_at DESC);

-- Training video indexes
CREATE INDEX IF NOT EXISTS idx_training_videos_user_id ON training_videos(user_id);
CREATE INDEX IF NOT EXISTS idx_training_videos_visibility ON training_videos(visibility);
CREATE INDEX IF NOT EXISTS idx_training_videos_featured ON training_videos(is_featured, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_training_videos_respect ON training_videos(respect_count DESC);
CREATE INDEX IF NOT EXISTS idx_training_videos_type ON training_videos(training_type);

-- Message indexes
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_dojo_id ON messages(dojo_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_unread ON messages(receiver_id, is_read, created_at DESC);

-- Notification indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id, is_read, created_at DESC);

-- Analytics indexes
CREATE INDEX IF NOT EXISTS idx_analytics_user_id ON analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_week_start ON analytics(week_start DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_consistency ON analytics(consistency_score DESC);

-- Respect indexes
CREATE INDEX IF NOT EXISTS idx_respect_given_receiver ON respect_given(receiver_id);
CREATE INDEX IF NOT EXISTS idx_respect_given_created ON respect_given(created_at DESC);

-- =================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dojos ENABLE ROW LEVEL SECURITY;
ALTER TABLE belt_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE respect_given ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE kata_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_drills ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
CREATE POLICY "Users can view all profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Sensei can view dojo members" ON profiles FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM dojos WHERE dojos.sensei_id = auth.uid() AND dojos.id = profiles.dojo_id
  )
);

-- Dojos RLS Policies
CREATE POLICY "Everyone can view verified dojos" ON dojos FOR SELECT USING (verified = TRUE);
CREATE POLICY "Sensei can manage their dojos" ON dojos FOR ALL USING (auth.uid() = sensei_id);
CREATE POLICY "Dojo members can view their dojo" ON dojos FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.dojo_id = dojos.id
  )
);

-- Belt Requests RLS Policies
CREATE POLICY "Users can view their own belt requests" ON belt_requests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Sensei can view dojo belt requests" ON belt_requests FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles p 
    JOIN dojos d ON d.id = p.dojo_id 
    WHERE p.id = belt_requests.user_id AND d.sensei_id = auth.uid()
  )
);
CREATE POLICY "Users can create belt requests" ON belt_requests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Sensei can update belt requests" ON belt_requests FOR UPDATE USING (
  auth.uid() = approved_by OR
  EXISTS (
    SELECT 1 FROM profiles p 
    JOIN dojos d ON d.id = p.dojo_id 
    WHERE p.id = user_id AND d.sensei_id = auth.uid()
  )
);

-- Training Sessions RLS Policies
CREATE POLICY "Users can manage their own training sessions" ON training_sessions FOR ALL USING (auth.uid() = user_id);

-- Training Videos RLS Policies
CREATE POLICY "Users can manage their own videos" ON training_videos FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public videos are visible to all" ON training_videos FOR SELECT USING (visibility = 'public');
CREATE POLICY "Dojo videos visible to dojo members" ON training_videos FOR SELECT USING (
  visibility = 'dojo' AND
  EXISTS (
    SELECT 1 FROM profiles p 
    WHERE p.id = auth.uid() AND p.dojo_id = (
      SELECT dojo_id FROM profiles WHERE id = training_videos.user_id
    )
  )
);

-- Messages RLS Policies
CREATE POLICY "Users can view their own messages" ON messages FOR SELECT USING (
  auth.uid() = sender_id OR 
  auth.uid() = receiver_id OR
  EXISTS (
    SELECT 1 FROM message_participants mp 
    WHERE mp.message_id = messages.id AND mp.user_id = auth.uid()
  )
);
CREATE POLICY "Users can send messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update their sent messages" ON messages FOR UPDATE USING (auth.uid() = sender_id);

-- Notifications RLS Policies
CREATE POLICY "Users can manage their own notifications" ON notifications FOR ALL USING (auth.uid() = user_id);

-- Respect Given RLS Policies
CREATE POLICY "Users can view respect records" ON respect_given FOR SELECT USING (true);
CREATE POLICY "Users can give respect" ON respect_given FOR INSERT WITH CHECK (auth.uid() = giver_id);
CREATE POLICY "Users can delete their respect" ON respect_given FOR DELETE USING (auth.uid() = giver_id);

-- Analytics RLS Policies
CREATE POLICY "Users can manage their own analytics" ON analytics FOR ALL USING (auth.uid() = user_id);

-- =================================================================
-- DATABASE FUNCTIONS AND TRIGGERS
-- =================================================================

-- Function to create profile after signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    full_name, 
    email, 
    role, 
    karate_style, 
    current_belt, 
    years_training,
    weight_class,
    competition_level,
    bio
  ) VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    COALESCE(NEW.raw_user_meta_data->>'karate_style', 'Unknown'),
    COALESCE(NEW.raw_user_meta_data->>'current_belt', 'white'),
    COALESCE((NEW.raw_user_meta_data->>'years_training')::integer, 0),
    NEW.raw_user_meta_data->>'weight_class',
    NEW.raw_user_meta_data->>'competition_level',
    NEW.raw_user_meta_data->>'bio'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to generate unique invite code
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS TEXT AS $$
DECLARE
  code TEXT;
  exists BOOLEAN;
BEGIN
  LOOP
    code := upper(substring(md5(random()::text), 1, 6));
    SELECT EXISTS(SELECT 1 FROM dojos WHERE invite_code = code) INTO exists;
    IF NOT exists THEN
      EXIT;
    END IF;
  END LOOP;
  RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Function to update belt when request is approved
CREATE OR REPLACE FUNCTION update_belt_on_approval()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    UPDATE profiles 
    SET current_belt = NEW.requested_belt,
        updated_at = NOW()
    WHERE id = NEW.user_id;
    
    -- Create notification for user
    INSERT INTO notifications (user_id, type, title, message, action_url)
    VALUES (
      NEW.user_id,
      'belt_approved',
      'Belt Request Approved!',
      format('Congratulations! Your %s belt request has been approved.', NEW.requested_belt),
      '/app/belt-tracker'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for belt approval
CREATE OR REPLACE TRIGGER update_belt_on_approval_trigger
  AFTER UPDATE ON belt_requests
  FOR EACH ROW EXECUTE FUNCTION update_belt_on_approval();

-- Function to update analytics
CREATE OR REPLACE FUNCTION update_weekly_analytics()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO analytics (
    user_id, 
    week_start, 
    weekly_sessions, 
    total_minutes,
    consistency_score
  ) VALUES (
    NEW.user_id,
    date_trunc('week', NEW.created_at),
    1,
    NEW.duration,
    CASE 
      WHEN EXISTS (
        SELECT 1 FROM training_sessions 
        WHERE user_id = NEW.user_id 
        AND created_at >= date_trunc('week', NEW.created_at) - interval '7 days'
        GROUP BY date_trunc('week', created_at)
        HAVING count(*) >= 6
      ) THEN 100
      ELSE 50
    END
  )
  ON CONFLICT (user_id, week_start) 
  DO UPDATE SET
    weekly_sessions = analytics.weekly_sessions + 1,
    total_minutes = analytics.total_minutes + NEW.duration,
    updated_at = NOW();
    
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for analytics update
CREATE OR REPLACE TRIGGER update_analytics_trigger
  AFTER INSERT ON training_sessions
  FOR EACH ROW EXECUTE FUNCTION update_weekly_analytics();

-- Function to update last_active
CREATE OR REPLACE FUNCTION update_last_active()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles 
  SET last_active = NOW() 
  WHERE id = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for last_active update
CREATE OR REPLACE TRIGGER update_last_active_trigger
  AFTER INSERT ON training_sessions
  FOR EACH ROW EXECUTE FUNCTION update_last_active();

-- =================================================================
-- VIEWS FOR COMMON QUERIES
-- =================================================================

-- View for dojo members with full profile info
CREATE OR REPLACE VIEW dojo_members_view AS
SELECT 
  p.*,
  d.name as dojo_name,
  d.city as dojo_city,
  d.country as dojo_country
FROM profiles p
LEFT JOIN dojos d ON p.dojo_id = d.id
WHERE p.dojo_id IS NOT NULL;

-- View for public training videos with profile info
CREATE OR REPLACE VIEW public_training_videos_view AS
SELECT 
  tv.*,
  p.full_name as user_name,
  p.current_belt,
  p.respect_score,
  p.avatar_url
FROM training_videos tv
JOIN profiles p ON tv.user_id = p.id
WHERE tv.visibility = 'public'
ORDER BY tv.created_at DESC;

-- View for belt requests with profile info
CREATE OR REPLACE VIEW belt_requests_view AS
SELECT 
  br.*,
  p.full_name as user_name,
  p.current_belt as user_current_belt,
  p.dojo_id,
  d.name as dojo_name
FROM belt_requests br
JOIN profiles p ON br.user_id = p.id
LEFT JOIN dojos d ON p.dojo_id = d.id
ORDER BY br.created_at DESC;

-- =================================================================
-- SAMPLE DATA (for development - remove in production)
-- =================================================================

-- This would be populated with real data in production
-- The frontend currently uses mock data which will be replaced
-- with real Supabase queries through the service layer
