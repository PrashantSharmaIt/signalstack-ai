-- SignalStack AI: fresh Supabase project installation.
SET search_path TO public, extensions;
CREATE OR REPLACE FUNCTION public.insert_bulk_feedback(records jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE
    rec jsonb;
    new_id uuid;
    inserted_records jsonb := '[]'::jsonb;
    duplicate_records jsonb := '[]'::jsonb;
BEGIN
    LOCK TABLE public.feedback
    IN SHARE ROW EXCLUSIVE MODE;

    FOR rec IN
        SELECT value FROM jsonb_array_elements(records)
    LOOP
        IF EXISTS (
            SELECT 1
            FROM public.feedback f
            WHERE f.customer_name = rec->>'customer_name'
              AND f.source = rec->>'source'
              AND f.raw_feedback = rec->>'raw_feedback'
        ) THEN
            duplicate_records := duplicate_records ||
                jsonb_build_array(rec);
        ELSE
            INSERT INTO public.feedback (
                customer_name,
                source,
                raw_feedback,
                status
            )
            VALUES (
                rec->>'customer_name',
                rec->>'source',
                rec->>'raw_feedback',
                'pending'
            )
            RETURNING id INTO new_id;

            inserted_records := inserted_records ||
                jsonb_build_array(
                    jsonb_build_object(
                        'feedback_id', new_id,
                        'status', 'pending'
                    )
                );
        END IF;
    END LOOP;

    RETURN jsonb_build_object(
        'inserted_count',
        jsonb_array_length(inserted_records),
        'database_duplicate_count',
        jsonb_array_length(duplicate_records),
        'inserted_records', inserted_records,
        'database_duplicates', duplicate_records
    );
END;
$function$;

CREATE OR REPLACE FUNCTION public.match_feedback_cluster(query_embedding vector, similarity_threshold double precision DEFAULT 0.75)
 RETURNS TABLE(cluster_id uuid, cluster_name text, similarity double precision)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
    SELECT
        fc.id,
        fc.cluster_name,
        1 - (fc.centroid <=> query_embedding) AS similarity
    FROM public.feedback_clusters fc
    WHERE fc.status = 'active'
      AND fc.centroid IS NOT NULL
      AND 1 - (fc.centroid <=> query_embedding)
          >= similarity_threshold
    ORDER BY fc.centroid <=> query_embedding
    LIMIT 1;
$function$;

CREATE OR REPLACE FUNCTION public.refresh_cluster_metrics(target_cluster_id uuid)
 RETURNS void
 LANGUAGE sql
 SET search_path TO 'public', 'extensions'
AS $function$
    UPDATE public.feedback_clusters
    SET
        feedback_count = stats.total_feedback,
        average_severity = stats.avg_severity,
        centroid = COALESCE(stats.avg_embedding, centroid),
        updated_at = now()
    FROM (
        SELECT
            COUNT(*)::INTEGER AS total_feedback,
            COALESCE(AVG(severity), 0)::FLOAT AS avg_severity,
            AVG(embedding) AS avg_embedding
        FROM public.feedback
        WHERE cluster_id = target_cluster_id
    ) stats
    WHERE id = target_cluster_id;
$function$;

CREATE OR REPLACE FUNCTION public.resolve_feedback_errors()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN

    IF NEW.status = 'processed'
       AND NEW.embedding IS NOT NULL
       AND NEW.cluster_id IS NOT NULL
    THEN

        UPDATE public.error_logs
        SET resolved = true
        WHERE feedback_id = NEW.id
          AND resolved = false
          AND error_type IN (
              'AI_RATE_LIMIT',
              'AI_API_ERROR',
              'AI_VALIDATION_FAILED'
          );

    END IF;

    RETURN NEW;

END;
$function$;

CREATE OR REPLACE FUNCTION public.search_relevant_feedback(query_embedding vector, match_threshold double precision DEFAULT 0.60, match_count integer DEFAULT 5)
 RETURNS TABLE(feedback_id uuid, raw_feedback text, cleaned_feedback text, category text, sentiment text, severity integer, product_area text, ai_summary text, similarity double precision)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
    SELECT
        f.id,
        f.raw_feedback::text,
        f.cleaned_feedback::text,
        f.category::text,
        f.sentiment::text,
        f.severity::integer,
        f.product_area::text,
        f.ai_summary::text,
        1 - (f.embedding <=> query_embedding)
    FROM public.feedback f
    WHERE f.status = 'processed'
      AND f.embedding IS NOT NULL
      AND 1 - (f.embedding <=> query_embedding)
          >= match_threshold
    ORDER BY f.embedding <=> query_embedding
    LIMIT LEAST(GREATEST(match_count, 1), 20);
$function$;

CREATE TRIGGER auto_resolve_feedback_errors AFTER UPDATE OF status, embedding, cluster_id ON public.feedback FOR EACH ROW EXECUTE FUNCTION resolve_feedback_errors();
