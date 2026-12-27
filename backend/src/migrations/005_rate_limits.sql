-- ===========================================================================
-- PawCare :: 005_rate_limits
-- Counters for the contact and sign-in limits. On serverless hosting every
-- instance has its own memory, so a counter kept there would not limit much.
-- Keys are the salted IP hash, never an address.
-- ===========================================================================
CREATE TABLE IF NOT EXISTS rate_limits (
  key      TEXT PRIMARY KEY,
  hits     INTEGER NOT NULL,
  reset_at TIMESTAMPTZ NOT NULL
);
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
