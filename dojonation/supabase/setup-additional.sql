-- DOJONATION - Additional Tables (run after setup-basic.sql)
-- These are the missing tables from the other schemas

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID NOT NULL REFERENCES profiles(id),
  receiver_id UUID REFERENCES profiles(id),
  dojo_id UUID REFERENCES dojos(id),
  content TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'video', 'file')),
  attachment_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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

-- Respect system table
CREATE TABLE IF NOT EXISTS respect_given (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  giver_id UUID NOT NULL REFERENCES profiles(id),
  receiver_id UUID NOT NULL REFERENCES profiles(id),
  target_type TEXT NOT NULL CHECK (target_type IN ('video', 'profile', 'comment')),
  target_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(giver_id, receiver_id, target_type, target_id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  type TEXT NOT NULL CHECK (type IN ('belt_request', 'belt_approved', 'belt_rejected', 'dojo_invite', 'message', 'respect_given', 'new_follower', 'training_reminder')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  action_url TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Training plans table
CREATE TABLE IF NOT EXISTS training_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  name TEXT NOT NULL,
  description TEXT,
  difficulty_level TEXT CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
  focus_areas TEXT[],
  estimated_duration INTEGER,
  exercises JSONB,
  is_public BOOLEAN DEFAULT FALSE,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Kata library table
CREATE TABLE IF NOT EXISTS kata_library (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  style TEXT,
  duration INTEGER,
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
  duration INTEGER,
  reps_sets TEXT,
  video_url TEXT,
  instructions TEXT,
  created_by UUID REFERENCES profiles(id),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on new tables
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE respect_given ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE kata_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_drills ENABLE ROW LEVEL SECURITY;

-- RLS policies for new tables
CREATE POLICY "Users can view their own messages" ON messages FOR SELECT USING (
  auth.uid() = sender_id OR auth.uid() = receiver_id
);
CREATE POLICY "Users can send messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update their sent messages" ON messages FOR UPDATE USING (auth.uid() = sender_id);

CREATE POLICY "Users can manage their own analytics" ON analytics FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can view respect records" ON respect_given FOR SELECT USING (true);
CREATE POLICY "Users can give respect" ON respect_given FOR INSERT WITH CHECK (auth.uid() = giver_id);
CREATE POLICY "Users can delete their respect" ON respect_given FOR DELETE USING (auth.uid() = giver_id);

CREATE POLICY "Users can manage their own notifications" ON notifications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own training plans" ON training_plans FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Everyone can view verified katas" ON kata_library FOR SELECT USING (is_verified = TRUE);
CREATE POLICY "Everyone can view verified drills" ON training_drills FOR SELECT USING (is_verified = TRUE);

-- Success message
SELECT 'Additional DOJONATION tables created successfully!' as message;
