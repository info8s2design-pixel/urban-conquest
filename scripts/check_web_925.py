from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import re
class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=set()
        self.scripts=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids, 'Duplicate ID: '+a['id']
            self.ids.add(a['id'])
        if tag=='script' and a.get('src','').startswith('./'):
            self.scripts.append(a['src'])
html=Path('index.html').read_text()
doc=Document()
doc.feed(html)
for src in doc.scripts:
    assert Path(urlsplit(src).path).is_file(), 'Missing script '+src
# The defense and confirmation dialogs are created and removed at runtime by defense117.js.
dynamic_ids={'defDialog122', 'shopConfirm176'}
assert "dlg.id='shopConfirm176'" in Path('assets/defense117.js').read_text()
assert "dialog.id='defDialog122'" in Path('assets/defense117.js').read_text()
for f in ['assets/game.js','assets/menu.js','assets/account.js','assets/app.js']:
    src=Path(f).read_text()
    for id in re.findall(r"(?:\$|W7|document\.getElementById)\(['\"]([a-zA-Z0-9_-]+)['\"]\)",src):
        assert id in doc.ids or id in dynamic_ids, f'{f}: missing DOM ID {id}'
version=re.search(r'<title>Urban Conquest[^<]*?([0-9]+\.[0-9]+\.[0-9]+)</title>',html).group(1)
assert 'urban-conquest-'+version in Path('sw.js').read_text()
print('Web assets, DOM IDs and cache version validated:',version)
