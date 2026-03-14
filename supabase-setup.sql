-- Run this in the Supabase SQL Editor to set up the multiplayer tables.

-- 1. Rooms
CREATE TABLE rooms (
  id TEXT PRIMARY KEY,
  creator_id TEXT NOT NULL,
  total_rounds INTEGER NOT NULL DEFAULT 3,
  current_round INTEGER NOT NULL DEFAULT 0,
  current_turn_player_id TEXT,
  phase TEXT NOT NULL DEFAULT 'lobby',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rooms_all" ON rooms FOR ALL USING (true) WITH CHECK (true);

-- 2. Players
CREATE TABLE players (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  turn_order INTEGER NOT NULL DEFAULT 0,
  is_connected BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE players ENABLE ROW LEVEL SECURITY;
CREATE POLICY "players_all" ON players FOR ALL USING (true) WITH CHECK (true);

-- 3. Turns
CREATE TABLE turns (
  id SERIAL PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL,
  writer_id TEXT NOT NULL REFERENCES players(id),
  statement_text TEXT,
  is_lie BOOLEAN,
  phase TEXT NOT NULL DEFAULT 'writing',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE turns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "turns_all" ON turns FOR ALL USING (true) WITH CHECK (true);

-- 4. Guesses
CREATE TABLE guesses (
  id SERIAL PRIMARY KEY,
  turn_id INTEGER NOT NULL REFERENCES turns(id) ON DELETE CASCADE,
  player_id TEXT NOT NULL REFERENCES players(id),
  guessed_lie BOOLEAN NOT NULL,
  is_correct BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(turn_id, player_id)
);

ALTER TABLE guesses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "guesses_all" ON guesses FOR ALL USING (true) WITH CHECK (true);

-- 5. Score increment function (used by the app)
CREATE OR REPLACE FUNCTION increment_score(player_id_input TEXT, amount INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE players SET score = score + amount WHERE id = player_id_input;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Enable Realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE players;
ALTER PUBLICATION supabase_realtime ADD TABLE turns;
ALTER PUBLICATION supabase_realtime ADD TABLE guesses;
