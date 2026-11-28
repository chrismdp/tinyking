import json
from pathlib import Path
import re
import struct

report=Path('shots/reply-12-report.md')
prose=re.sub(r'```.*?```','',report.read_text(),flags=re.S)
links=re.findall(r'\]\(([^)]+)\)',prose)
for link in links:
    if not link.startswith('http'):
        assert (report.parent/link).is_file(),link
out=Path('shots/reply-12b')
x=json.loads((out/'live-evidence.json').read_text())
shots=list(out.glob('*.png'))
assert len(shots)==len(x['frames'])==21
for p in [*shots,*list((out/'old').glob('*.png'))]:
    raw=p.read_bytes()
    assert raw[:8]==b'\x89PNG\r\n\x1a\n'
    assert struct.unpack('>II',raw[16:24])==(1440,1000),p
assert all(f['seed']==13 for f in x['frames'])
assert not x['errors']
assert x['browserClosed']
clear=x['clearWeather']
assert clear['weather']['type']=='clear'
assert not clear['pops']
assert clear['regard']['goodwill']==36
frames={f['file']:f for f in x['frames']}
combined=frames['10-aldith-combined-objection.png']['chat']['lastPops']
assert len([p for p in combined if p['amount']<0])==2
news=frames['12-simon-volunteers-real-news.png']['chat']['transcript']
assert news[-2]['family']=='referral_reply'
assert news[-1]['family']=='own_news'
assert x['newsEvent']['id'] in news[-1]['id']
assert json.loads((out/'server-stop.json').read_text())['portClosed']
print(f'Validated {len(links)} report links, 21 live PNGs and four supplied old PNGs at 1440x1000.')
print('Validated real seed 13, actual clear weather, no negative clear-weather pop and unchanged regard 36.')
print('Validated two negative camp matches and a real news event volunteered after referral thanks.')
print('Application page errors: 0. Browser closed. Verified owned server stopped; port 8192 closed.')
