import json
from pathlib import Path
import subprocess
import sys
import time

label, *command = sys.argv[1:]
started = time.monotonic()
result = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
receipt = {'command': command, 'exitCode': result.returncode, 'seconds': time.monotonic()-started, 'output': result.stdout}
Path(f'shots/reply-12b/{label}.log').write_text(result.stdout)
Path(f'shots/reply-12b/{label}.json').write_text(json.dumps(receipt, indent=2)+'\n')
print(result.stdout, end='')
print(f'EXIT {result.returncode}')
sys.exit(result.returncode)
