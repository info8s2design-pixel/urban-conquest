#!/usr/bin/env python3
"""Offline regression tests for Landmark Expansion. No database or network."""
import importlib.util
import pathlib
import tempfile
import unittest
import json
import subprocess
import sys

ROOT=pathlib.Path(__file__).resolve().parents[1]
def load(name):
    spec=importlib.util.spec_from_file_location(name,ROOT/"scripts"/(name+".py"))
    mod=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod
imp=load("import_landmarks_984")
col=load("collect_landmarks_984")

class ExpansionTests(unittest.TestCase):
    def test_grid(self):
        for lat,lon,key in [(41.89021,12.49223,"-14950:56224"),
                            (48.8584,2.2945,"-31740:68315"),
                            (43.723,10.3966,"-18678:59264")]:
            self.assertEqual(imp.sector(lat,lon),key)
    def test_pipeline(self):
        with tempfile.TemporaryDirectory() as d:
            d=pathlib.Path(d)
            source=d/"osm.json"
            point={"type":"Feature","id":"node/123","geometry":{"type":"Point","coordinates":[12.5,42.1]},"properties":{"name":"Test monument","historic":"monument"}}
            private=json.loads(json.dumps(point))
            private["id"]="node/124"
            private["properties"]["access"]="private"
            source.write_text(json.dumps({"type":"FeatureCollection","features":[point,point,private]}))
            out=d/"normalized.json"
            sql=d/"preview.sql"
            subprocess.run([sys.executable,str(ROOT/"scripts/collect_landmarks_984.py"),"--country","IT","--osm",str(source),"--output",str(out)],check=True)
            self.assertEqual(len(json.loads(out.read_text())),2)
            subprocess.run([sys.executable,str(ROOT/"scripts/import_landmarks_984.py"),str(out),"--output",str(sql)],check=True)
            text=sql.read_text()
            self.assertEqual(text.count("'osm-node-123'"),1)
            self.assertIn("FALSE",text)
            self.assertIn("ON CONFLICT DO NOTHING",text)
    def test_rarity(self):
        for links,rarity,bonus in [(0,"common",10),(2,"common",10),(3,"rare",15),(29,"rare",15),(30,"legendary",20)]:
            row=imp.normalize(dict(name="Test",latitude=42,longitude=12,country_code="IT",category="historic",wikidata_id="Q123",sitelinks=links))
            self.assertEqual((row["rarity"],row["bonus_percent"]),(rarity,bonus))
            self.assertFalse(row["active"])
    def test_geographic_balance(self):
        rows=[]
        for i in range(12):
            rows.append(imp.normalize(dict(name="Test",latitude=42+i*.01,longitude=12,country_code="IT",city="Large",category="historic",wikidata_id=f"Q{100+i}")))
        for i in range(4):
            rows.append(imp.normalize(dict(name="Test",latitude=43+i*.01,longitude=13,country_code="IT",city=f"Small{i}",category="historic",wikidata_id=f"Q{200+i}")))
        selected=imp.select_balanced(rows,5)
        self.assertEqual(len(selected),5)
        self.assertEqual(len({r["city"] for r in selected}),5)
        self.assertEqual(len({r["sector"] for r in selected}),5)
if __name__=="__main__": unittest.main()
