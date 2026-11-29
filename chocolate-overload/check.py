from pathlib import Path
from html.parser import HTMLParser
root=Path(__file__).resolve().parent
class Return(HTMLParser):
    valid=False
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href')=='../' and 'data-catalog-return' in a and a.get('aria-label')=='Back to game catalog':
            self.valid=True
p=Return();p.feed((root/'index.html').read_text());assert p.valid
readme=(root.parent/'README.md').read_text()
for name in ('README','SPEC','ROADMAP','STATUS'):
    assert len((root/(name+'.md')).read_text().strip())>=120
    assert '(chocolate-overload/'+name+'.md)' in readme
print('PASS project return navigation and four project documents')
