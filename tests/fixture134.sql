CREATE TABLE IF NOT EXISTS public.resource_claims(player_id uuid,sector text,claim_day date,PRIMARY KEY(player_id,sector,claim_day));
