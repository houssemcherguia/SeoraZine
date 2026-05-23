-- ══════════════════════════════════════════════════════
--  SEOZAN — Supabase PostgreSQL Schema
--  Project: ggmzonqlohbypgyubmif
--  Run: supabase db push  OR paste in SQL Editor
-- ══════════════════════════════════════════════════════

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── GAMES table ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.games (
  id           UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug         TEXT UNIQUE NOT NULL,
  title_en     TEXT NOT NULL,
  title_fr     TEXT NOT NULL,
  title_ar     TEXT NOT NULL,
  category     TEXT NOT NULL,
  is_active    BOOLEAN DEFAULT TRUE,
  plays_count  BIGINT DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Seed the 10 games
INSERT INTO public.games (slug, title_en, title_fr, title_ar, category) VALUES
  ('turbo-road',   'Turbo Road',         'Route Turbo',         'طريق توربو',      'racing'),
  ('word-storm',   'Word Storm',          'Tempête de Mots',     'عاصفة الكلمات',   'educational'),
  ('math-blitz',   'Math Blitz',          'Blitz Mathématique',  'انفجار الرياضيات','educational'),
  ('pixel-snake',  'Pixel Snake',         'Serpent Pixel',       'الثعبان بيكسل',   'arcade'),
  ('bubble-burst', 'Bubble Burst',        'Explosion de Bulles', 'انفجار الفقاعات', 'puzzle'),
  ('stack-master', 'Stack Master',        'Maître Empilement',   'سيد التراص',      'reflex'),
  ('memory-grid',  'Memory Grid',         'Grille Mémorielle',   'شبكة الذاكرة',    'educational'),
  ('gravity-flip', 'Gravity Flip',        'Gravité Inversée',    'انعكاس الجاذبية', 'reflex'),
  ('type-speed',   'Type Speed Arena',    'Arène Dactylographe', 'ساحة الطباعة',    'educational'),
  ('trivia-quest', 'Trivia Quest',        'Quête Trivia',        'رحلة المعرفة',    'trivia')
ON CONFLICT (slug) DO NOTHING;

-- ─── PLAYERS table ───────────────────────────────────
CREATE TABLE IF NOT EXISTS public.players (
  id             UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  firebase_uid   TEXT UNIQUE,
  display_name   TEXT NOT NULL DEFAULT 'Player',
  lang           TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en','fr','ar')),
  total_score    BIGINT DEFAULT 0,
  games_played   INTEGER DEFAULT 0,
  push_token     TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SCORES table ────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.scores (
  id             UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  game_id        TEXT NOT NULL REFERENCES public.games(slug) ON DELETE CASCADE,
  player_id      UUID REFERENCES public.players(id) ON DELETE SET NULL,
  player_name    TEXT NOT NULL DEFAULT 'Player',
  score          BIGINT NOT NULL CHECK (score >= 0 AND score < 99999999),
  level          INTEGER NOT NULL DEFAULT 1,
  duration_secs  INTEGER DEFAULT 0,
  region         TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for leaderboard queries
CREATE INDEX IF NOT EXISTS idx_scores_game_score
  ON public.scores (game_id, score DESC);
CREATE INDEX IF NOT EXISTS idx_scores_created
  ON public.scores (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scores_player
  ON public.scores (player_id);

-- ─── ACHIEVEMENTS table ───────────────────────────────
CREATE TABLE IF NOT EXISTS public.achievements (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  player_id  UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  game_id    TEXT NOT NULL REFERENCES public.games(slug) ON DELETE CASCADE,
  type       TEXT NOT NULL,  -- e.g. 'first_play', 'score_1000', 'streak_5'
  value      INTEGER DEFAULT 0,
  earned_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(player_id, game_id, type)
);

-- ─── VIEW: top score per game per player ──────────────
CREATE OR REPLACE VIEW public.top_scores_per_game AS
SELECT DISTINCT ON (game_id, player_name)
  id, game_id, player_name, score,
  RANK() OVER (PARTITION BY game_id ORDER BY score DESC) AS rank,
  created_at
FROM public.scores
ORDER BY game_id, player_name, score DESC;

-- ─── FUNCTION: increment plays ────────────────────────
CREATE OR REPLACE FUNCTION public.increment_plays(p_game_id TEXT)
RETURNS void LANGUAGE sql SECURITY DEFINER AS $$
  UPDATE public.games SET plays_count = plays_count + 1 WHERE slug = p_game_id;
$$;

-- ─── FUNCTION: get leaderboard ────────────────────────
CREATE OR REPLACE FUNCTION public.get_leaderboard(p_game_id TEXT, p_limit INTEGER DEFAULT 15)
RETURNS TABLE (
  player_name TEXT, score BIGINT, level INTEGER, created_at TIMESTAMPTZ
) LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT DISTINCT ON (player_name)
    player_name, score, level, created_at
  FROM public.scores
  WHERE game_id = p_game_id
  ORDER BY player_name, score DESC
  LIMIT p_limit;
$$;

-- ─── FUNCTION: updated_at trigger ────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$;
CREATE OR REPLACE TRIGGER players_updated_at
  BEFORE UPDATE ON public.players
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ═══ ROW LEVEL SECURITY ═══════════════════════════════
ALTER TABLE public.scores       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

-- Games: public read
CREATE POLICY "games_public_read" ON public.games
  FOR SELECT USING (true);

-- Scores: public read, anonymous insert (rate-limited by app logic)
CREATE POLICY "scores_public_read" ON public.scores
  FOR SELECT USING (true);
CREATE POLICY "scores_insert_anon" ON public.scores
  FOR INSERT WITH CHECK (
    length(player_name) BETWEEN 1 AND 20
    AND score > 0
    AND score < 99999999
  );

-- Players: owner can read/update their own row
CREATE POLICY "players_self_read" ON public.players
  FOR SELECT USING (firebase_uid = current_setting('request.jwt.claims', true)::json->>'sub');
CREATE POLICY "players_self_upsert" ON public.players
  FOR ALL USING (firebase_uid = current_setting('request.jwt.claims', true)::json->>'sub');

-- Achievements: owner read
CREATE POLICY "achievements_self_read" ON public.achievements
  FOR SELECT USING (
    player_id IN (
      SELECT id FROM public.players
      WHERE firebase_uid = current_setting('request.jwt.claims', true)::json->>'sub'
    )
  );

COMMENT ON TABLE public.scores  IS 'Global game leaderboard — Seozan v1.0';
COMMENT ON TABLE public.players IS 'Player profiles — GDPR compliant, no PII';
COMMENT ON TABLE public.games   IS 'Game registry — 10 titles';

-- ══════════════════════════════════════════════════════
--  SEOZAN v1.2.1 — Schema additions
-- ══════════════════════════════════════════════════════

-- ─── ANALYTICS events table (replaces Umami for custom events) ──
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  event_name TEXT NOT NULL,
  game_id    TEXT REFERENCES public.games(slug) ON DELETE SET NULL,
  properties JSONB DEFAULT '{}',
  lang       TEXT DEFAULT 'en',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_analytics_event_name ON public.analytics_events (event_name, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_game ON public.analytics_events (game_id, created_at DESC);

ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
-- Anon can insert events (telemetry); no read access via anon
CREATE POLICY "analytics_insert_anon" ON public.analytics_events
  FOR INSERT WITH CHECK (length(event_name) BETWEEN 1 AND 60);

-- ─── FUNCTION: weekly top scores per game ────────────
CREATE OR REPLACE FUNCTION public.get_weekly_top(p_game_id TEXT, p_limit INTEGER DEFAULT 10)
RETURNS TABLE (
  player_name TEXT, score BIGINT, level INTEGER, created_at TIMESTAMPTZ
) LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT DISTINCT ON (player_name)
    player_name, score, level, created_at
  FROM public.scores
  WHERE game_id = p_game_id
    AND created_at >= NOW() - INTERVAL '7 days'
  ORDER BY player_name, score DESC
  LIMIT p_limit;
$$;

-- ─── FUNCTION: platform stats (for admin dashboard) ──
CREATE OR REPLACE FUNCTION public.get_platform_stats()
RETURNS JSON LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT json_build_object(
    'total_scores',   (SELECT COUNT(*) FROM public.scores),
    'total_players',  (SELECT COUNT(DISTINCT player_name) FROM public.scores),
    'total_plays',    (SELECT COALESCE(SUM(plays_count), 0) FROM public.games),
    'top_game',       (SELECT slug FROM public.games ORDER BY plays_count DESC LIMIT 1),
    'scores_today',   (SELECT COUNT(*) FROM public.scores WHERE created_at >= NOW() - INTERVAL '24h'),
    'generated_at',   NOW()
  );
$$;

COMMENT ON TABLE public.analytics_events IS 'Custom game events — Seozan v1.2.1';
