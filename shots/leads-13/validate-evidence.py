import json
from pathlib import Path
import re
import struct

root = Path(__file__).resolve().parents[2]
out = root / 'shots/leads-13'
evidence = json.loads((out / 'evidence.json').read_text())
assert evidence['complete']
assert len(evidence['frames']) == 13
assert all(frame['state']['seed'] == 13 for frame in evidence['frames'])
assert len({frame['state']['actor'] for frame in evidence['frames']}) == 1
assert evidence['final']['shelter']['stage'] == 'lean-to'
assert evidence['final']['construction'] is None
assert evidence['final']['energy'] == 100
assert evidence['final']['days'] >= 1.25
assert not evidence['errors']
print('Validated 13 frames from one real seed-13 actor through day 2 dawn.')
for frame in evidence['frames']:
    data = (out / (frame['name'] + '.png')).read_bytes()
    assert data[:8] == b'\x89PNG\r\n\x1a\n'
    assert struct.unpack('>II', data[16:24]) in [(1440, 900), (1280, 800)]
print('Validated 13 PNG files at 1440x900 or 1280x800.')
report = root / 'shots/leads-13-report.md'
links = re.findall(r'\]\(([^)]+)\)', report.read_text())
for link in links:
    assert (report.parent / link).exists(), link
print(f'Validated {len(links)} local report links.')
