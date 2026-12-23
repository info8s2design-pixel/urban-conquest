ALTER TABLE public.clan_members_916 ADD COLUMN IF NOT EXISTS deputy boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS public.clan_invites_918 (
 code text PRIMARY KEY, tag text NOT NULL REFERENCES public.clans_916(tag) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL, created_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE
);
ALTER TABLE public.clan_invites_918 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.clan_invites_918 FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.clan_918(p_action text DEFAULT 'read',p_name text DEFAULT '',p_tag text DEFAULT '',p_target uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); t text; c public.clans_916%ROWTYPE; dep boolean; code_new text; result jsonb;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'profile_required'; END IF;
 PERFORM 1 FROM public.profiles WHERE id=u FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'profile_required'; END IF;
 SELECT tag,deputy INTO t,dep FROM public.clan_members_916 WHERE agent=u;
 IF p_action IN ('create','join','leave') THEN
  PERFORM public.clan_916(p_action,p_name,p_tag);
 ELSIF p_action='accept' THEN
  IF t IS NOT NULL THEN RAISE EXCEPTION 'already_member'; END IF;
  SELECT tag INTO t FROM public.clan_invites_918 WHERE code=upper(trim(p_tag)) AND expires_at>now() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'invite_invalid'; END IF;
  PERFORM 1 FROM public.clans_916 WHERE tag=t FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'invite_invalid'; END IF;
  INSERT INTO public.clan_members_916(agent,tag) VALUES(u,t);
  DELETE FROM public.clan_invites_918 WHERE code=upper(trim(p_tag));
 ELSIF p_action IN ('invite','promote','demote','kick','transfer') THEN
  SELECT * INTO c FROM public.clans_916 WHERE tag=t FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'clan_required'; END IF;
  SELECT deputy INTO dep FROM public.clan_members_916 WHERE agent=u AND tag=c.tag;
  IF NOT FOUND THEN RAISE EXCEPTION 'clan_required'; END IF;
  IF p_action='invite' THEN
   IF c.leader<>u AND NOT dep THEN RAISE EXCEPTION 'permission_denied'; END IF;
   DELETE FROM public.clan_invites_918 WHERE tag=c.tag AND expires_at<=now();
   IF (SELECT count(*) FROM public.clan_invites_918 WHERE tag=c.tag)>=20 THEN RAISE EXCEPTION 'invite_limit'; END IF;
   code_new:=upper(replace(gen_random_uuid()::text,'-',''));
   INSERT INTO public.clan_invites_918 VALUES(code_new,c.tag,now()+interval '24 hours',u);
  ELSE
   IF c.leader<>u THEN RAISE EXCEPTION 'permission_denied'; END IF;
   IF p_target IS NULL OR p_target=u THEN RAISE EXCEPTION 'invalid_target'; END IF;
   PERFORM 1 FROM public.clan_members_916 WHERE agent=p_target AND tag=c.tag;
   IF NOT FOUND THEN RAISE EXCEPTION 'invalid_target'; END IF;
   IF p_action='kick' THEN DELETE FROM public.clan_members_916 WHERE agent=p_target AND tag=c.tag;
   ELSIF p_action='transfer' THEN
    UPDATE public.clans_916 SET leader=p_target WHERE tag=c.tag;
    UPDATE public.clan_members_916 SET deputy=false WHERE agent IN(u,p_target) AND tag=c.tag;
   ELSE UPDATE public.clan_members_916 SET deputy=(p_action='promote') WHERE agent=p_target AND tag=c.tag;
   END IF;
  END IF;
 ELSIF p_action IS DISTINCT FROM 'read' THEN RAISE EXCEPTION 'invalid_action';
 END IF;
 SELECT tag INTO t FROM public.clan_members_916 WHERE agent=u;
 IF t IS NULL THEN RETURN '{}'::jsonb; END IF;
 SELECT jsonb_build_object('tag',c.tag,'name',c.name,'leader',c.leader=u,
 'role',CASE WHEN c.leader=u THEN 'leader' WHEN me.deputy THEN 'deputy' ELSE 'member' END,
 'members',(SELECT jsonb_agg(jsonb_build_object('id',CASE WHEN c.leader=u THEN m.agent ELSE NULL END,'name',p.agent_name,'faction',p.faction,'me',m.agent=u,'leader',m.agent=c.leader,'role',CASE WHEN m.agent=c.leader THEN 'leader' WHEN m.deputy THEN 'deputy' ELSE 'member' END,'xp',p.xp,'level',p.level,'towers',(SELECT count(*) FROM public.territories WHERE owner_id=m.agent)) ORDER BY (m.agent=c.leader) DESC,m.deputy DESC,m.joined) FROM public.clan_members_916 m JOIN public.profiles p ON p.id=m.agent WHERE m.tag=c.tag),
 'xp',(SELECT coalesce(sum(p.xp),0) FROM public.clan_members_916 m JOIN public.profiles p ON p.id=m.agent WHERE m.tag=c.tag),
 'towers',(SELECT count(*) FROM public.territories x JOIN public.clan_members_916 m ON m.agent=x.owner_id WHERE m.tag=c.tag),
 'invite',code_new) INTO result FROM public.clans_916 c JOIN public.clan_members_916 me ON me.tag=c.tag AND me.agent=u WHERE c.tag=t;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.clan_918(text,text,text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.clan_918(text,text,text,uuid) TO authenticated;