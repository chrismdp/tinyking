import json
from pathlib import Path
import subprocess
import sys

name, *command = sys.argv[1:]
result = subprocess.run(command, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
Path(__file__).with_name(name + '.txt').write_text(result.stdout)
Path(__file__).with_name(name + '.receipt.json').write_text(json.dumps({'command':command,'exitCode':result.returncode,'output':result.stdout},indent=2))
print(result.stdout, end='')
print('EXIT', result.returncode)
sys.exit(result.returncode)
