import json
from pathlib import Path
import re
import struct

report = Path('shots/reply-12-report.md')
text = report.read_text()
links = re.findall(r'\]\(([^)]+)\)', text)
for link in links:
    if not link.startswith('http'):
        assert (report.parent / link).is_file(), link
print(f'Validated {len(links)} report links.')
shots = list(Path('shots/reply-12').glob('*.png'))
for shot in shots:
    raw = shot.read_bytes()
    assert raw[:8] == b'\x89PNG\r\n\x1a\n', shot
    assert struct.unpack('>II', raw[16:24]) == (1440, 1000), shot
print(f'Validated {len(shots)} PNG files at 1440x1000.')
evidence = json.loads(Path('shots/reply-12/live-evidence.json').read_text())
assert all(frame['seed'] == 13 for frame in evidence['frames'])
assert not evidence['errors'], evidence['errors']
assert len(evidence['frames']) == len(shots)
assert not any(token in text for token in ['LIVE_TODO', 'FINAL_TODO', 'GATE_OUTPUTS'])
print('Validated seed 13, frame index and no application page errors.')
print('Validated report contains no unfinished placeholders.')
