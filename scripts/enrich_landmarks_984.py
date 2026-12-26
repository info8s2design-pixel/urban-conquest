#!/usr/bin/env python3
"""Enrich Italian OSM candidates with municipality polygons and Wikidata sitelinks.
Run against local extracts; Wikidata calls are sequential and cached.
"""
import argparse,json,re,time,urllib.request,urllib.parse,urllib.error
from pathlib import Path
import geopandas as gpd

def enrich_cities(rows,shp):
    boundaries=gpd.read_file(shp).to_crs(4326)
    name=next((x for x in ("COMUNE","COMUNE_A","DEN_COM") if x in boundaries.columns),None)
    if not name: raise ValueError("Municipality name column not found")
    points=gpd.GeoDataFrame({"idx":range(len(rows))},geometry=gpd.points_from_xy([r["longitude"] for r in rows],[r["latitude"] for r in rows]),crs=4326)
    hits=gpd.sjoin(points,boundaries[[name,"geometry"]],how="left",predicate="within")
    groups=hits.dropna(subset=[name]).groupby("idx")[name]
    for i,values in groups:
        names=set(values)
        if len(names)==1: rows[i]["city"]=str(next(iter(names)))
    return sum(r.get("city") not in (None,"","IT") for r in rows)

def enrich_wd(rows,cache_path):
    cache=json.loads(cache_path.read_text()) if cache_path.exists() else {}
    ids=sorted({r["wikidata_id"] for r in rows if re.fullmatch(r"Q[1-9][0-9]*",r.get("wikidata_id") or "")}-set(cache))
    for i in range(0,len(ids),50):
        batch=ids[i:i+50]
        query=urllib.parse.urlencode(dict(action="wbgetentities",ids="|".join(batch),props="sitelinks",format="json",maxlag=5))
        req=urllib.request.Request("https://www.wikidata.org/w/api.php?"+query,headers={"User-Agent":"UrbanConquestLandmarks/0.9.84 (https://github.com/info8s2design-pixel/urban-conquest)"})
        success=False
        for attempt in range(6):
            try:
                with urllib.request.urlopen(req,timeout=60) as res: data=json.load(res)
                if "error" in data: raise RuntimeError(str(data["error"]))
                success=True
                break
            except Exception as exc:
                print(f'Wikidata batch {i//50+1}: {exc}', flush=True)
                if attempt==5:
                    print('Wikidata unavailable; preserving partial cache and stopping requests', flush=True)
                    break
                delay=min(180, 15*2**attempt)
                if isinstance(exc, urllib.error.HTTPError):
                    if exc.code not in (429, 500, 502, 503, 504): raise
                    retry=exc.headers.get('Retry-After','')
                    if retry.isdigit(): delay=max(delay,int(retry))
                time.sleep(delay)
        else:
            raise AssertionError('unreachable')
        if not success: break
        entities=data["entities"]
        for q in batch:
            if q not in entities: continue
            e=entities[q]
            if "missing" not in e: cache[q]=sum(k.endswith("wiki") and k not in {"commonswiki","specieswiki","wikidatawiki","metawiki","mediawikiwiki"} for k in e.get("sitelinks",{}))
        tmp=cache_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(cache));tmp.replace(cache_path)
        time.sleep(2)
    for r in rows:
        if r.get("wikidata_id") in cache: r["sitelinks"]=cache[r["wikidata_id"]]
    return sum("sitelinks" in r for r in rows)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("input",type=Path);p.add_argument("--municipalities",required=True)
    p.add_argument("--cache",type=Path,required=True);p.add_argument("--output",type=Path,required=True)
    p.add_argument("--city-output",type=Path)
    a=p.parse_args();rows=json.loads(a.input.read_text())
    cities=enrich_cities(rows,a.municipalities)
    if a.city_output:
        with a.city_output.open("x",encoding="utf-8") as f: json.dump(rows,f,ensure_ascii=False)
    wd=enrich_wd(rows,a.cache)
    with a.output.open("x",encoding="utf-8") as f: json.dump(rows,f,ensure_ascii=False)
    print(json.dumps({"candidates":len(rows),"city_known":cities,"wikidata_enriched":wd,"wikidata_unresolved":sum(bool(r.get("wikidata_id")) and "sitelinks" not in r for r in rows),"rare_candidates":sum(15<=r.get("sitelinks",0)<80 for r in rows),"legendary_candidates":sum(r.get("sitelinks",0)>=80 for r in rows)}))
if __name__=="__main__": main()
