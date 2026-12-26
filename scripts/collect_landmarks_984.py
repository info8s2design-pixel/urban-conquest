#!/usr/bin/env python3
"""Collect regional landmarks from local OSM extracts and Wikidata JSON exports.
Bulk operation deliberately uses downloaded extracts rather than public map APIs.
OSM input: GeoJSON FeatureCollection or GeoJSON sequence from osmium export.
Wikidata input: SPARQL JSON results with item,itemLabel,coord and optional sitelinks,cityLabel.
Supply the country for each regional extract; do not combine different countries in one input.
"""
import argparse
import json
import re
from pathlib import Path

def category(tags):
    h = tags.get("historic")
    if h in {"monument","memorial","castle","fort","ruins","archaeological_site","city_gate","tower"}:
        return "historic"
    if tags.get("tourism") == "museum":
        return "cultural"
    if tags.get("man_made") == "obelisk" or tags.get("artwork_type") == "statue":
        return "iconic"
    if tags.get("historic") == "wayside_cross" or tags.get("amenity") == "fountain":
        return "civic"
    return None

def features(path):
    with path.open(encoding="utf-8") as f:
        first=f.read(1)
        f.seek(0)
        if first=="\x1e":
            for line in f:
                if line.strip(): yield json.loads(line.lstrip("\x1e"))
        else:
            data=json.load(f)
            yield from data["features"]

def osm_rows(path,country):
    for feature in features(path):
        tags=feature.get("properties") or {}
        geom=feature.get("geometry") or {}
        # Do not invent a centroid or an entrance for non-point geometries.
        if geom.get("type")!="Point": continue
        coords=geom.get("coordinates") or []
        if len(coords)<2: continue
        cat=category(tags)
        name=tags.get("name")
        if not cat or not name: continue
        if tags.get("access") in {"private","no","customers","permit"}: continue
        if tags.get("military") or tags.get("amenity") in {"school","kindergarten","prison","hospital"}: continue
        ident=str(feature.get("id") or tags.get("@id") or "")
        match=re.fullmatch(r"(node|way|relation)[/-]([1-9][0-9]*)",ident)
        if not match:
            match=re.fullmatch(r"([nwr])([1-9][0-9]*)",ident)
            if not match: continue
            typ={"n":"node","w":"way","r":"relation"}[match[1]]
        else: typ=match[1]
        wd=tags.get("wikidata")
        if not isinstance(wd,str) or not re.fullmatch(r"Q[1-9][0-9]*",wd): wd=None
        yield dict(name=name,latitude=coords[1],longitude=coords[0],
                   country_code=country,city=tags.get("addr:city") or country,
                   category=cat,osm_id=typ+"/"+match[2],wikidata_id=wd)

def wd_rows(path,country,cat):
    data=json.loads(path.read_text(encoding="utf-8"))
    for b in data["results"]["bindings"]:
        get=lambda k: b.get(k,{}).get("value","")
        q=get("item").rsplit("/",1)[-1]
        name=get("itemLabel")
        m=re.fullmatch(r"Point\(\s*([-+0-9.eE]+)\s+([-+0-9.eE]+)\s*\)",get("coord"))
        if not re.fullmatch(r"Q[1-9][0-9]*",q) or not m or not name or name==q: continue
        yield dict(name=name,latitude=float(m[2]),longitude=float(m[1]),
                   country_code=country,city=get("cityLabel") or country,
                   category=cat,wikidata_id=q,sitelinks=int(get("sitelinks") or 0))

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--country",required=True)
    p.add_argument("--osm",type=Path,action="append",default=[])
    p.add_argument("--wikidata",type=Path,action="append",default=[])
    p.add_argument("--wikidata-category",choices=["historic","cultural","civic","iconic"],default="historic")
    p.add_argument("--output",required=True,type=Path)
    a=p.parse_args()
    country=a.country.upper()
    if not re.fullmatch(r"[A-Z]{2}",country): p.error("ISO alpha-2 country required")
    if not a.osm and not a.wikidata: p.error("provide at least one source file")
    rows=[]
    for path in a.osm: rows.extend(osm_rows(path,country))
    for path in a.wikidata: rows.extend(wd_rows(path,country,a.wikidata_category))
    with a.output.open("x",encoding="utf-8") as f: json.dump(rows,f,ensure_ascii=False)
    print(json.dumps({"country":country,"candidates":len(rows),"output":str(a.output),
                      "note":"Candidates only; not activated or inserted"}))
if __name__=="__main__": main()
