-- SignalStack AI: fresh Supabase project installation.
SET search_path TO public, extensions;
CREATE VIEW public.cluster_prioritization WITH (security_invoker = true) AS
WITH metrics AS (
         SELECT c.id AS cluster_id,
            c.cluster_name,
            count(f.id) AS feedback_count,
            avg(f.severity) AS average_severity,
            ((count(*) FILTER (WHERE (f.sentiment = 'negative'::text)))::numeric / (count(f.id))::numeric) AS negative_ratio
           FROM (feedback_clusters c
             JOIN feedback f ON ((f.cluster_id = c.id)))
          WHERE ((f.status = 'processed'::text) AND (f.category <> ALL (ARRAY['Praise'::text, 'Other'::text])))
          GROUP BY c.id, c.cluster_name
        )
 SELECT cluster_id,
    cluster_name,
    feedback_count,
    average_severity,
    negative_ratio,
    round(((((average_severity / 5.0) * (50)::numeric) + (((feedback_count)::numeric / (max(feedback_count) OVER ())::numeric) * (30)::numeric)) + (negative_ratio * (20)::numeric)), 2) AS priority_score
   FROM metrics;

CREATE VIEW public.daily_feedback_activity WITH (security_invoker = true) AS
SELECT ((created_at AT TIME ZONE 'Asia/Kolkata'::text))::date AS activity_date,
    count(*) AS total_feedback,
    count(*) FILTER (WHERE (status = 'processed'::text)) AS processed_feedback,
    count(*) FILTER (WHERE (status = 'pending'::text)) AS pending_feedback,
    count(*) FILTER (WHERE (status = 'failed'::text)) AS failed_feedback
   FROM feedback
  GROUP BY (((created_at AT TIME ZONE 'Asia/Kolkata'::text))::date);

CREATE VIEW public.feedback_category_breakdown WITH (security_invoker = true) AS
SELECT COALESCE(category, 'Uncategorized'::text) AS category,
    count(*) AS feedback_count,
    round(avg(severity), 2) AS average_severity
   FROM feedback
  WHERE (status = 'processed'::text)
  GROUP BY COALESCE(category, 'Uncategorized'::text);

CREATE VIEW public.feedback_source_breakdown WITH (security_invoker = true) AS
SELECT
        CASE
            WHEN (source = 'support_ticket'::text) THEN 'support'::text
            WHEN (source = 'app_review'::text) THEN 'review'::text
            ELSE COALESCE(source, 'other'::text)
        END AS source,
    count(*) AS feedback_count
   FROM feedback
  GROUP BY
        CASE
            WHEN (source = 'support_ticket'::text) THEN 'support'::text
            WHEN (source = 'app_review'::text) THEN 'review'::text
            ELSE COALESCE(source, 'other'::text)
        END;

CREATE VIEW public.product_area_breakdown WITH (security_invoker = true) AS
SELECT COALESCE(NULLIF(TRIM(BOTH FROM product_area), ''::text), 'Unassigned'::text) AS product_area,
    count(*) AS feedback_count,
    count(*) FILTER (WHERE (sentiment = 'negative'::text)) AS negative_feedback,
    round(avg(severity), 2) AS average_severity
   FROM feedback
  WHERE (status = 'processed'::text)
  GROUP BY COALESCE(NULLIF(TRIM(BOTH FROM product_area), ''::text), 'Unassigned'::text);

CREATE VIEW public.product_overview WITH (security_invoker = true) AS
SELECT count(*) AS total_feedback,
    count(*) FILTER (WHERE (status = 'processed'::text)) AS processed_feedback,
    count(*) FILTER (WHERE (status = 'pending'::text)) AS pending_feedback,
    count(*) FILTER (WHERE (status = 'failed'::text)) AS failed_feedback,
    count(*) FILTER (WHERE ((status = 'processed'::text) AND (sentiment = 'negative'::text))) AS negative_feedback,
    count(*) FILTER (WHERE ((status = 'processed'::text) AND (sentiment = 'positive'::text))) AS positive_feedback,
    count(*) FILTER (WHERE ((status = 'processed'::text) AND (sentiment = 'neutral'::text))) AS neutral_feedback,
    count(DISTINCT cluster_id) FILTER (WHERE (status = 'processed'::text)) AS total_clusters,
    round(avg(severity) FILTER (WHERE (status = 'processed'::text)), 2) AS average_severity
   FROM feedback;
