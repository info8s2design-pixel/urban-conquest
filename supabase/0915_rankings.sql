BEGIN;
-- Authenticated read-only leaderboard; no email, UUID or coordinates returned.
CREATE INDEX IF NOT EXISTS uc_rank_owner_915 ON public.territories(owner_id);
CREATE INDEX IF NOT EXISTS uc_rank_xp_915 ON public.profiles(xp DESC);
CREATE OR REPLACE FUNCTION public.rankings_915(p_sort text DEFAULT 'xp',p_limit integer DEFAULT 50)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid()) THEN
  RAISE EXCEPTION 'Profilo richiesto';
 END IF;
 IF p_sort IS NULL OR p_sort NOT IN ('xp','territories') THEN RAISE EXCEPTION 'Ordine non valido'; END IF;
 WITH territory_counts AS (
  SELECT owner_id,count(*) AS towers FROM public.territories GROUP BY owner_id
 ), scores AS (
  SELECT p.id,p.agent_name,p.faction,p.xp,p.level,coalesce(t.towers,0) AS towers
  FROM public.profiles p LEFT JOIN territory_counts t ON t.owner_id=p.id
 ), ranked AS (
  SELECT *,row_number() OVER(ORDER BY
    CASE WHEN p_sort='territories' THEN towers ELSE xp END DESC,
    CASE WHEN p_sort='territories' THEN xp ELSE towers END DESC,id) AS position
  FROM scores
 ), top_agents AS (
  SELECT position,agent_name,faction,xp,level,towers,id=auth.uid() AS is_me
  FROM ranked ORDER BY position LIMIT greatest(1,least(coalesce(p_limit,50),100))
 ), faction_territories AS (
  SELECT faction,count(*) AS towers FROM public.territories GROUP BY faction
 ), faction_agents AS (
  SELECT faction,count(*) AS agents,coalesce(sum(xp),0) AS xp FROM public.profiles GROUP BY faction
 ), faction_scores AS (
  SELECT f AS faction,coalesce(t.towers,0) AS towers,coalesce(a.agents,0) AS agents,coalesce(a.xp,0) AS xp
  FROM generate_series(0,3) f LEFT JOIN faction_territories t ON t.faction=f LEFT JOIN faction_agents a ON a.faction=f
 )
 SELECT jsonb_build_object(
 'agents',coalesce((SELECT jsonb_agg(to_jsonb(a) ORDER BY a.position) FROM top_agents a),'[]'::jsonb),
 'me',(SELECT jsonb_build_object('position',position,'agent_name',agent_name,'faction',faction,'xp',xp,'level',level,'towers',towers,'is_me',true) FROM ranked WHERE id=auth.uid()),
 'factions',(SELECT jsonb_agg(jsonb_build_object('faction',faction,'towers',towers,'agents',agents,'xp',xp,
 'share',CASE WHEN total=0 THEN 0 ELSE round(100.0*towers/total,1) END) ORDER BY towers DESC,xp DESC,faction)
 FROM (SELECT *,sum(towers) OVER() AS total FROM faction_scores) f),
 'total_agents',(SELECT count(*) FROM ranked),
 'total_territories',(SELECT count(*) FROM public.territories),
 'updated_at',now()
 ) INTO result;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.rankings_915(text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.rankings_915(text,integer) TO authenticated;
COMMIT;
