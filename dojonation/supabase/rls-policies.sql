-- DOJONATION - Row Level Security (RLS) Policies
-- Run this AFTER basic schema is created and tables exist

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dojos ENABLE ROW LEVEL SECURITY;
ALTER TABLE belt_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_videos ENABLE ROW LEVEL SECURITY;

-- =================================================================
-- PROFILES TABLE - USER DATA IS PRIVATE
-- =================================================================

-- Users can view their own profile
CREATE POLICY "Users can view their own profile"
ON profiles FOR SELECT
USING (id = auth.uid());

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
ON profiles FOR UPDATE
USING (id = auth.uid());

-- No one can read or update another user's profile
-- (This is enforced by the policies above)

-- =================================================================
-- DOJOS TABLE - CONTROLLED CREATION
-- =================================================================

-- Sensei can create dojo
CREATE POLICY "Sensei can create dojo"
ON dojos FOR INSERT
WITH CHECK (auth.uid() = sensei_id);

-- Anyone can view dojos
CREATE POLICY "Anyone can view dojos"
ON dojos FOR SELECT
USING (true);

-- =================================================================
-- DOJO MEMBERSHIP TABLE - STRICT
-- =================================================================

-- User can view own dojo membership
CREATE POLICY "User can view own dojo membership"
ON dojo_members FOR SELECT
USING (user_id = auth.uid());

-- Sensei can manage dojo members
CREATE POLICY "Sensei can manage dojo members"
ON dojo_members FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM dojos
    WHERE dojos.id = dojo_members.dojo_id
    AND dojos.sensei_id = auth.uid()
  )
);

-- =================================================================
-- BELT REQUESTS TABLE - MOST IMPORTANT
-- =================================================================

-- Students CANNOT approve themselves
CREATE POLICY "Student can create belt request"
ON belt_requests FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Sensei can approve ONLY their dojo's students
CREATE POLICY "Sensei can approve belt requests"
ON belt_requests FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM dojo_members dm
    JOIN dojos d ON d.id = dm.dojo_id
    WHERE dm.user_id = belt_requests.user_id
    AND d.sensei_id = auth.uid()
  )
);

-- =================================================================
-- TRAINING SESSIONS TABLE
-- =================================================================

-- User manages own training sessions
CREATE POLICY "User manages own training sessions"
ON training_sessions FOR ALL
USING (user_id = auth.uid());

-- =================================================================
-- TRAINING VIDEOS TABLE - PUBLIC READ, PRIVATE WRITE
-- =================================================================

-- Anyone can view public videos
CREATE POLICY "Anyone can view public videos"
ON training_videos FOR SELECT
USING (visibility = 'public' OR user_id = auth.uid());

-- User can upload own videos
CREATE POLICY "User can upload own videos"
ON training_videos FOR INSERT
WITH CHECK (user_id = auth.uid());

-- User can update own videos
CREATE POLICY "User can update own videos"
ON training_videos FOR UPDATE
USING (user_id = auth.uid());

-- =================================================================
-- SUCCESS MESSAGE
-- =================================================================

SELECT 'DOJONATION RLS policies implemented successfully!' as message;
