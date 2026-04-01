CREATE TABLE IF NOT EXISTS segment_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  segment VARCHAR NOT NULL,
  type VARCHAR NOT NULL,
  data JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE segment_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own segment records" ON segment_records;
CREATE POLICY "Users can manage own segment records"
  ON segment_records FOR ALL
  USING (profile_id = (SELECT id FROM profiles WHERE user_id = auth.uid()));
