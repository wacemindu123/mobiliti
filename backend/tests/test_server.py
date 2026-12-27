import ast
import asyncio
import ipaddress
import runpy
import subprocess
import sys
import threading
from pathlib import Path

import pytest
import uvicorn
from fastapi.testclient import TestClient

MAIN = Path(__file__).parents[1] / "src" / "main.py"
sys.path.insert(0, str(MAIN.parent))
import main  # noqa: E402

client = TestClient(main.app)

# Run whatever text they are sent, with no sign-in. Add nothing here: a new
# route that needs a shell needs a sign-in first.
OPEN_SHELLS = {"execute_command", "execute_command_websocket", "trigger_deploy"}


def shell_functions():
    """Functions in the server that run a command built from a value."""
    found = set()
    for file in MAIN.parent.rglob("*.py"):
        for function in ast.walk(ast.parse(file.read_text())):
            if not isinstance(function, (ast.FunctionDef, ast.AsyncFunctionDef)):
                continue
            for call in ast.walk(function):
                if not isinstance(call, ast.Call):
                    continue
                name = ast.unparse(call.func)
                shell = any(
                    k.arg == "shell" and getattr(k.value, "value", True)
                    for k in call.keywords
                )
                runs = name.endswith(("create_subprocess_shell", "os.system", "os.popen"))
                if (runs or shell) and call.args and not isinstance(call.args[0], ast.Constant):
                    found.add(function.name)
    return found


def test_no_new_route_runs_commands_without_sign_in():
    assert shell_functions() == OPEN_SHELLS


def test_server_only_listens_on_this_computer(monkeypatch):
    started = {}
    monkeypatch.setattr(uvicorn, "run", lambda app, **options: started.update(options))
    runpy.run_path(str(MAIN), run_name="__main__")
    assert ipaddress.ip_address(started["host"]).is_loopback


def test_other_requests_answer_while_system_info_measures(monkeypatch):
    answered = threading.Event()
    in_time = []

    def slow_measure(interval=None):
        in_time.append(answered.wait(timeout=5))
        return 1.0

    monkeypatch.setattr(main.psutil, "cpu_percent", slow_measure)

    async def both():
        info = asyncio.create_task(main.get_system_info())
        await asyncio.sleep(0)
        await main.health_check()
        answered.set()
        await info

    asyncio.run(both())
    assert in_time == [True], "/system-info froze the server"


@pytest.mark.parametrize(
    ("method", "path", "body", "status"),
    [
        ("GET", "/files?path=/no/such/folder", None, 404),
        ("POST", "/execute", {}, 400),
        ("POST", "/execute", {"command": "rm x"}, 403),
        ("POST", "/deploy", {}, 400),
    ],
)
def test_a_bad_request_is_not_reported_as_a_server_crash(method, path, body, status):
    assert client.request(method, path, json=body).status_code == status


def test_git_status_names_the_first_changed_file(tmp_path, monkeypatch):
    def git(*args):
        subprocess.run(
            ["git", "-c", "user.name=t", "-c", "user.email=t@example.com", *args],
            cwd=tmp_path, check=True, capture_output=True,
        )

    (tmp_path / "notes.txt").write_text("one")
    git("init")
    git("add", ".")
    git("commit", "-m", "start")
    (tmp_path / "notes.txt").write_text("two")
    monkeypatch.chdir(tmp_path)
    assert client.get("/git/status").json() == [
        {"path": "notes.txt", "status": "M", "staged": False}
    ]


def test_git_status_outside_a_repository(tmp_path, monkeypatch):
    monkeypatch.setenv("GIT_CEILING_DIRECTORIES", str(tmp_path.parent))
    monkeypatch.chdir(tmp_path)
    assert client.get("/git/status").status_code == 400
