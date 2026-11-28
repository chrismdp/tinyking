import json
from pathlib import Path
import subprocess
import sys

label, *command = sys.argv[1:]
result = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
Path(f'shots/reply-12/{label}.log').write_text(result.stdout)
receipt = {'command': command, 'exitCode': result.returncode, 'output': result.stdout}
Path(f'shots/reply-12/{label}.json').write_text(json.dumps(receipt, indent=2) + '\n')
print(result.stdout, end='')
print(f'EXIT {result.returncode}')
sys.exit(result.returncode)
