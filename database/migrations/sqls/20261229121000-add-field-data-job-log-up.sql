-- Field data job logging (#108): generic log of jobs run on field data
-- job_type examples: session_segmentation_v1, root_check_v1, travel_vector_v1
-- job_details examples: {"run_id": "...", "entity_type": "session", "entity_id": "...", "params": {...}, "counts": {...}}
CREATE TABLE IF NOT EXISTS field_data_job_log
(
    id uuid NOT NULL PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_type text NOT NULL,
    job_details jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS field_data_job_log_job_type_created_at_idx
    ON field_data_job_log (job_type, created_at);

CREATE INDEX IF NOT EXISTS field_data_job_log_entity_type_idx
    ON field_data_job_log ((job_details->>'entity_type'));

CREATE INDEX IF NOT EXISTS field_data_job_log_entity_id_idx
    ON field_data_job_log ((job_details->>'entity_id'));
