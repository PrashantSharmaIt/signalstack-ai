CREATE SCHEMA IF NOT EXISTS extensions;

CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

-- SignalStack AI: fresh Supabase project installation.
SET search_path TO public, extensions;


CREATE TABLE public.feedback_clusters (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    cluster_name text NOT NULL,
    description text,
    centroid extensions.vector(768),
    feedback_count integer DEFAULT 0 NOT NULL,
    average_severity double precision DEFAULT 0,
    status text DEFAULT 'active'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.feedback (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    customer_name text,
    source text DEFAULT 'manual'::text NOT NULL,
    raw_feedback text NOT NULL,
    cleaned_feedback text,
    category text,
    sentiment text,
    severity integer,
    product_area text,
    ai_summary text,
    embedding extensions.vector(768),
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    processed_at timestamp with time zone,
    cluster_id uuid,
    cluster_similarity double precision
);

CREATE TABLE public.error_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    feedback_id uuid,
    error_type text NOT NULL,
    error_message text,
    status text DEFAULT 'failed'::text NOT NULL,
    failed_at timestamp with time zone DEFAULT now(),
    resolved boolean DEFAULT false NOT NULL
);

ALTER TABLE public.error_logs ADD CONSTRAINT error_logs_pkey PRIMARY KEY (id);

ALTER TABLE public.feedback ADD CONSTRAINT feedback_pkey PRIMARY KEY (id);

ALTER TABLE public.feedback_clusters ADD CONSTRAINT feedback_clusters_pkey PRIMARY KEY (id);

ALTER TABLE public.error_logs ADD CONSTRAINT error_logs_feedback_id_fkey FOREIGN KEY (feedback_id) REFERENCES feedback(id) ON DELETE SET NULL;

ALTER TABLE public.feedback ADD CONSTRAINT feedback_cluster_id_fkey FOREIGN KEY (cluster_id) REFERENCES feedback_clusters(id) ON DELETE SET NULL;

ALTER TABLE public.feedback ADD CONSTRAINT feedback_cluster_similarity_check CHECK (((cluster_similarity >= ('-1'::integer)::double precision) AND (cluster_similarity <= (1)::double precision)));

ALTER TABLE public.feedback ADD CONSTRAINT feedback_sentiment_check CHECK ((sentiment = ANY (ARRAY['positive'::text, 'negative'::text, 'neutral'::text])));

ALTER TABLE public.feedback ADD CONSTRAINT feedback_severity_check CHECK (((severity >= 1) AND (severity <= 5)));

ALTER TABLE public.feedback ADD CONSTRAINT feedback_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'processed'::text, 'failed'::text])));

CREATE INDEX idx_feedback_cluster_id ON public.feedback USING btree (cluster_id);
