-- Capture matching phase A: indexes needed by root-capture / segment-hull queries.
-- Plain CREATE INDEX (not CONCURRENTLY) so the migration is transaction-safe; tables are modest.
CREATE INDEX IF NOT EXISTS session_segment_convex_hull_gist
    ON session_segment USING GIST (convex_hull);

CREATE INDEX IF NOT EXISTS raw_capture_session_id_idx
    ON raw_capture (session_id);

CREATE INDEX IF NOT EXISTS raw_capture_session_segment_id_idx
    ON raw_capture (session_segment_id);
