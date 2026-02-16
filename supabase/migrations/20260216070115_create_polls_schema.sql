/*
  # Create Polling System Schema

  ## Overview
  This migration creates a complete real-time polling system with anti-abuse controls.

  ## New Tables
  
  ### `polls`
  - `id` (uuid, primary key) - Unique poll identifier
  - `question` (text) - The poll question
  - `created_at` (timestamptz) - When poll was created
  
  ### `poll_options`
  - `id` (uuid, primary key) - Unique option identifier
  - `poll_id` (uuid, foreign key) - References polls table
  - `option_text` (text) - The option text
  - `option_order` (int) - Display order of options
  - `created_at` (timestamptz) - When option was created
  
  ### `votes`
  - `id` (uuid, primary key) - Unique vote identifier
  - `poll_id` (uuid, foreign key) - References polls table
  - `option_id` (uuid, foreign key) - References poll_options table
  - `voter_fingerprint` (text) - Browser fingerprint hash for abuse prevention
  - `ip_hash` (text) - Hashed IP address for abuse prevention
  - `created_at` (timestamptz) - When vote was cast

  ## Security
  - Enable RLS on all tables
  - Public read access for polls and options (anyone can view)
  - Public insert for polls and options (anyone can create)
  - Public insert for votes with uniqueness constraints (anyone can vote once)
  - Votes table uses fingerprint + IP hash to prevent duplicate voting

  ## Notes
  - Real-time subscriptions will be enabled on votes table for live updates
  - Unique constraint on (poll_id, voter_fingerprint) prevents same fingerprint voting twice
  - Unique constraint on (poll_id, ip_hash) prevents same IP voting twice
*/

-- Create polls table
CREATE TABLE IF NOT EXISTS polls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create poll_options table
CREATE TABLE IF NOT EXISTS poll_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  option_text text NOT NULL,
  option_order int NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create votes table with anti-abuse columns
CREATE TABLE IF NOT EXISTS votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  option_id uuid NOT NULL REFERENCES poll_options(id) ON DELETE CASCADE,
  voter_fingerprint text NOT NULL,
  ip_hash text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_poll_options_poll_id ON poll_options(poll_id);
CREATE INDEX IF NOT EXISTS idx_votes_poll_id ON votes(poll_id);
CREATE INDEX IF NOT EXISTS idx_votes_option_id ON votes(option_id);

-- Add unique constraints for anti-abuse (one vote per fingerprint and one per IP)
CREATE UNIQUE INDEX IF NOT EXISTS idx_votes_poll_fingerprint ON votes(poll_id, voter_fingerprint);
CREATE UNIQUE INDEX IF NOT EXISTS idx_votes_poll_ip ON votes(poll_id, ip_hash);

-- Enable Row Level Security
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for polls table
CREATE POLICY "Anyone can view polls"
  ON polls FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can create polls"
  ON polls FOR INSERT
  TO anon
  WITH CHECK (true);

-- RLS Policies for poll_options table
CREATE POLICY "Anyone can view poll options"
  ON poll_options FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can create poll options"
  ON poll_options FOR INSERT
  TO anon
  WITH CHECK (true);

-- RLS Policies for votes table
CREATE POLICY "Anyone can view votes"
  ON votes FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can cast votes"
  ON votes FOR INSERT
  TO anon
  WITH CHECK (true);