CREATE SCHEMA IF NOT EXISTS brickbybrick;

REVOKE ALL ON SCHEMA brickbybrick FROM PUBLIC;

CREATE TABLE IF NOT EXISTS brickbybrick.accounts (
  user_id text PRIMARY KEY,
  workos_user_id text UNIQUE,
  clerk_user_id text,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE brickbybrick.accounts ALTER COLUMN workos_user_id DROP NOT NULL;
ALTER TABLE brickbybrick.accounts ADD COLUMN IF NOT EXISTS clerk_user_id text;
CREATE UNIQUE INDEX IF NOT EXISTS accounts_clerk_user_id_idx ON brickbybrick.accounts (clerk_user_id);

CREATE TABLE IF NOT EXISTS brickbybrick.funding_catalog (
  id integer PRIMARY KEY CHECK (id = 1),
  payload jsonb,
  refresh_token uuid NOT NULL,
  refresh_started_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS brickbybrick.resume_objects (
  pathname text PRIMARY KEY,
  user_id text NOT NULL,
  expires_at timestamptz,
  UNIQUE (user_id, pathname)
);

CREATE INDEX IF NOT EXISTS resume_objects_expiry_idx ON brickbybrick.resume_objects (expires_at) WHERE expires_at IS NOT NULL;

CREATE TABLE IF NOT EXISTS brickbybrick.profiles (
  user_id text PRIMARY KEY,
  revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
  name text NOT NULL,
  role text NOT NULL,
  skills text NOT NULL,
  expertise text NOT NULL,
  resume_path text,
  resume_name text,
  resume_text text,
  FOREIGN KEY (user_id, resume_path) REFERENCES brickbybrick.resume_objects (user_id, pathname),
  CHECK ((resume_path IS NULL) = (resume_name IS NULL))
);

CREATE TABLE IF NOT EXISTS brickbybrick.match_runs (
  user_id text PRIMARY KEY REFERENCES brickbybrick.profiles (user_id) ON DELETE CASCADE,
  run_id uuid NOT NULL,
  profile_revision integer NOT NULL,
  catalog_revision text NOT NULL,
  started_at timestamptz NOT NULL,
  result jsonb
);

CREATE TABLE IF NOT EXISTS brickbybrick.job_match_scores (
  user_id text PRIMARY KEY REFERENCES brickbybrick.profiles (user_id) ON DELETE CASCADE,
  scores jsonb NOT NULL DEFAULT '[]'::jsonb,
  run_id uuid,
  started_at timestamptz
);

CREATE TABLE IF NOT EXISTS brickbybrick.applications (
  user_id text NOT NULL,
  id uuid NOT NULL,
  company text NOT NULL,
  role text NOT NULL,
  stage text NOT NULL CHECK (stage IN ('Saved', 'Applied', 'Interviewing', 'Offer', 'Rejected', 'Withdrawn')),
  url text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  revision integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, id)
);
