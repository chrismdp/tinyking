"""One frozen artifact, three consecutive playtests and one storyboard. No retries."""
import hashlib
import json
import os
from pathlib import Path
import signal
import socket
import subprocess
import time
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "shots/drivers-14"
URL = "http://localhost:8194/"
ENV = dict(os.environ, CHROME="/usr/bin/google-chrome", TMPDIR=str(ROOT / ".cache/tmp"))
Path(ENV["TMPDIR"]).mkdir(parents=True, exist_ok=True)


def stamp():
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


def save(name, value):
    (OUT / name).write_text(json.dumps(value, indent=2) + "\n")


def manifest():
    paths = []
    for directory in ("src", "scripts", "dist", "worlds"):
        paths += [p for p in (ROOT / directory).rglob("*") if p.is_file()]
    return {str(p.relative_to(ROOT)): hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(paths)}


def run(name, command, env):
    start = time.monotonic()
    receipt = {"name": name, "command": command, "started": stamp()}
    with (OUT / (name + ".log")).open("w") as log:
        process = subprocess.Popen(command, cwd=ROOT, env=env, stdout=log, stderr=subprocess.STDOUT)
        receipt["pid"] = process.pid
        save(name + "-running.json", receipt)
        receipt["exit"] = process.wait()  # No process timeout or retry.
    receipt.update(finished=stamp(), seconds=round(time.monotonic() - start, 3))
    receipt["failLines"] = [line for line in (OUT / (name + ".log")).read_text().splitlines() if line.startswith("FAIL ")]
    (OUT / (name + ".exit")).write_text(str(receipt["exit"]) + "\n")
    save(name + "-receipt.json", receipt)
    print(json.dumps(receipt), flush=True)
    return receipt


with socket.socket() as probe:
    probe.bind(("127.0.0.1", 8194))

frozen = manifest()
save("freeze-before.json", frozen)
results = []
server_command = ["python3", "scripts/serve-frozen.py", "dist", "--port", "8194"]
with (OUT / "server.log").open("w") as server_log:
    server = subprocess.Popen(server_command, cwd=ROOT, stdout=server_log, stderr=subprocess.STDOUT)
    save("server.json", {"pid": server.pid, "command": server_command, "cwd": str(ROOT), "started": stamp()})
    try:
        for attempt in range(100):
            if server.poll() is not None:
                raise RuntimeError("Owned frozen server exited before readiness")
            try:
                with urlopen(URL + "COMMITHASH") as response:
                    artifact_commit = response.read().decode().strip()
                break
            except OSError:
                time.sleep(.1)
        else:
            raise RuntimeError("Owned frozen server did not become ready")
        save("artifact.json", {"commit": artifact_commit, "url": URL})
        for number in range(1, 4):
            name = "playtest-" + str(number)
            env = dict(ENV, PLAYTEST_OUT=str(OUT / name))
            results.append(run(name, ["flock", "-w", "7200", "/tmp/27agents-gate.lock", "npm", "run", "playtest", "--", URL], env))
            if manifest() != frozen:
                raise RuntimeError("Frozen source or artifact changed during " + name)
        results.append(run("storyboard", ["flock", "-w", "7200", "/tmp/27agents-gate.lock", "npm", "run", "storyboard", "--", URL, "shots/drivers-14/storyboard"], ENV))
        if manifest() != frozen:
            raise RuntimeError("Frozen source or artifact changed during storyboard")
        save("freeze-after.json", manifest())
        save("results.json", results)
    finally:
        proc = Path("/proc") / str(server.pid)
        cleanup = {"pid": server.pid, "time": stamp(), "alreadyExited": server.poll()}
        if server.poll() is None:
            cleanup.update(cwd=os.readlink(proc / "cwd"), command=(proc / "cmdline").read_bytes().decode().split("\0")[:-1])
            if cleanup["cwd"] != str(ROOT) or cleanup["command"] != server_command:
                raise RuntimeError("Refused to stop a PID that no longer identifies the owned server")
            server.send_signal(signal.SIGTERM)
            cleanup["signal"] = "SIGTERM"
        cleanup["exit"] = server.wait()
        save("cleanup.json", cleanup)

raise SystemExit(0 if all(result["exit"] == 0 for result in results) else 1)
