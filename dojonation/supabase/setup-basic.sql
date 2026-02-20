-- DOJONATION - Simplified Database Setup
-- Run this first to create basic tables

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create dojos table first (no dependencies)
CREATE TABLE IF NOT EXISTS dojos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  sensei_id UUID NOT NULL,
  invite_code TEXT UNIQUE NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  verified BOOLEAN DEFAULT FALSE,
  verification_documents TEXT[],
  max_members INTEGER DEFAULT 100,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create profiles table (references dojos)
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

-- Create other tables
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

CREATE TABLE IF NOT EXISTS training_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  type TEXT NOT NULL CHECK (type IN ('kata', 'drills', 'sparring', 'conditioning', 'meditation')),
  subtype TEXT,
  duration INTEGER NOT NULL CHECK (duration > 0),
  intensity_level INTEGER CHECK (intensity_level BETWEEN 1 AND 10),
  notes TEXT,
  calories_burned INTEGER,
  completed BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS training_videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration INTEGER,
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'dojo', 'public')),
  tags TEXT[],
  training_type TEXT CHECK (training_type IN ('kata', 'drills', 'sparring', 'conditioning')),
  is_featured BOOLEAN DEFAULT FALSE,
  respect_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dojos ENABLE ROW LEVEL SECURITY;
ALTER TABLE belt_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_videos ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies
CREATE POLICY "Users can view all profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Everyone can view dojos" ON dojos FOR SELECT USING (true);
CREATE POLICY "Sensei can manage their dojo" ON dojos FOR ALL USING (auth.uid() = sensei_id);

CREATE POLICY "Users can manage their own training" ON training_sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own videos" ON training_videos FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public videos are visible to all" ON training_videos FOR SELECT USING (visibility = 'public');

-- Function to create profile on signup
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
    years_training
  ) VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    COALESCE(NEW.raw_user_meta_data->>'karate_style', 'Unknown'),
    COALESCE(NEW.raw_user_meta_data->>'current_belt', 'white'),
    COALESCE((NEW.raw_user_meta_data->>'years_training')::integer, 0)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Success message
SELECT 'DOJONATION database setup completed successfully!' as message;
