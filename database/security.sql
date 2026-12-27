-- SignalStack AI: fresh Supabase project installation.
SET search_path TO public, extensions;


REVOKE ALL PRIVILEGES ON TABLE public.feedback, public.feedback_clusters, public.error_logs, public.cluster_prioritization, public.daily_feedback_activity, public.feedback_category_breakdown, public.feedback_source_breakdown, public.product_area_breakdown, public.product_overview FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE ON TABLE public.feedback, public.feedback_clusters, public.error_logs TO service_role;

GRANT SELECT ON TABLE public.cluster_prioritization, public.daily_feedback_activity, public.feedback_category_breakdown, public.feedback_source_breakdown, public.product_area_breakdown, public.product_overview TO service_role;

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.feedback_clusters ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.error_logs ENABLE ROW LEVEL SECURITY;

REVOKE EXECUTE ON FUNCTION public.insert_bulk_feedback(records jsonb) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.insert_bulk_feedback(records jsonb) TO service_role;

REVOKE EXECUTE ON FUNCTION public.match_feedback_cluster(query_embedding extensions.vector, similarity_threshold double precision) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.match_feedback_cluster(query_embedding extensions.vector, similarity_threshold double precision) TO service_role;

REVOKE EXECUTE ON FUNCTION public.refresh_cluster_metrics(target_cluster_id uuid) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.refresh_cluster_metrics(target_cluster_id uuid) TO service_role;

REVOKE EXECUTE ON FUNCTION public.resolve_feedback_errors() FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.resolve_feedback_errors() TO service_role;

REVOKE EXECUTE ON FUNCTION public.search_relevant_feedback(query_embedding extensions.vector, match_threshold double precision, match_count integer) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.search_relevant_feedback(query_embedding extensions.vector, match_threshold double precision, match_count integer) TO service_role;
