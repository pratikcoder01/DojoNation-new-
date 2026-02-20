-- DOJONATION Database Schema
-- Karate-only digital dojo platform

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Dojos table
CREATE TABLE IF NOT EXISTS dojos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  sensei_id UUID NOT NULL REFERENCES profiles(id),
  invite_code TEXT UNIQUE NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Belt requests table
CREATE TABLE IF NOT EXISTS belt_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  requested_belt TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  video_proof_url TEXT,
  approved_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Training sessions table
CREATE TABLE IF NOT EXISTS training_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  type TEXT NOT NULL,
  duration INTEGER NOT NULL CHECK (duration > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Training videos table
CREATE TABLE IF NOT EXISTS training_videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  video_url TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'dojo', 'public')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Analytics table
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  weekly_sessions INTEGER NOT NULL DEFAULT 0 CHECK (weekly_sessions >= 0),
  consistency_score INTEGER NOT NULL DEFAULT 0 CHECK (consistency_score >= 0 AND consistency_score <= 100),
  belt_progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (belt_progress_percent >= 0 AND belt_progress_percent <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_dojo_id ON profiles(dojo_id);
CREATE INDEX IF NOT EXISTS idx_belt_requests_user_id ON belt_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_belt_requests_status ON belt_requests(status);
CREATE INDEX IF NOT EXISTS idx_training_sessions_user_id ON training_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_training_videos_user_id ON training_videos(user_id);
CREATE INDEX IF NOT EXISTS idx_training_videos_visibility ON training_videos(visibility);
CREATE INDEX IF NOT EXISTS idx_analytics_user_id ON analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_dojos_invite_code ON dojos(invite_code);

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dojos ENABLE ROW LEVEL SECURITY;
ALTER TABLE belt_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Profiles: Users can view all profiles, but only update their own
CREATE POLICY "Users can view all profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Sensei can view dojo members" ON profiles FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM dojos WHERE dojos.sensei_id = auth.uid() AND dojos.id = profiles.dojo_id
  )
);

-- Dojos: Everyone can view, only sensei can manage their dojos
CREATE POLICY "Everyone can view dojos" ON dojos FOR SELECT USING (true);
CREATE POLICY "Sensei can create dojo" ON dojos FOR INSERT WITH CHECK (auth.uid() = sensei_id);
CREATE POLICY "Sensei can update own dojo" ON dojos FOR UPDATE USING (auth.uid() = sensei_id);

-- Belt requests: Users can manage their own requests, sensei can approve dojo requests
CREATE POLICY "Users can view their own belt requests" ON belt_requests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create belt requests" ON belt_requests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Sensei can approve dojo belt requests" ON belt_requests FOR UPDATE USING (
  auth.uid() = approved_by OR
  EXISTS (
    SELECT 1 FROM profiles p 
    JOIN dojos d ON d.id = p.dojo_id 
    WHERE p.id = user_id AND d.sensei_id = auth.uid()
  )
);
CREATE POLICY "Sensei can view dojo belt requests" ON belt_requests FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles p 
    JOIN dojos d ON d.id = p.dojo_id 
    WHERE p.id = user_id AND d.sensei_id = auth.uid()
  )
);

-- Training sessions: Users can manage their own sessions
CREATE POLICY "Users can manage their own training sessions" ON training_sessions FOR ALL USING (auth.uid() = user_id);

-- Training videos: Privacy controls
CREATE POLICY "Users can manage their own videos" ON training_videos FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Dojo members can view dojo videos" ON training_videos FOR SELECT USING (
  visibility = 'public' OR
  (visibility = 'dojo' AND 
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.dojo_id = (
        SELECT dojo_id FROM profiles WHERE id = training_videos.user_id
      )
    )
  ) OR
  auth.uid() = user_id
);

-- Analytics: Users can only manage their own analytics
CREATE POLICY "Users can manage their own analytics" ON analytics FOR ALL USING (auth.uid() = user_id);

-- Function to create profile after signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role, karate_style, current_belt, years_training)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    COALESCE(NEW.raw_user_meta_data->>'karate_style', 'Unknown'),
    COALESCE(NEW.raw_user_meta_data->>'current_belt', 'white'),
    COALESCE(NEW.raw_user_meta_data->>'years_training', 0)::integer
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
