# Test cases for rules/python.yml, not code to run. `semgrep --test --config rules/ fixtures/`
import os, pickle, random, secrets, subprocess, ssl
import requests, yaml
from flask import Flask

app = Flask(__name__)


def run(user):
    # ruleid: bvt-py-shell-command
    subprocess.run(f"git log {user}", shell=True)
    # ruleid: bvt-py-shell-command
    os.system("ls " + user)
    # ok: bvt-py-shell-command
    subprocess.run(["git", "log", user])
    # ruleid: bvt-py-eval-exec
    eval(user)
    # ok: bvt-py-eval-exec
    eval("1 + 1")


def load(blob, text):
    # ruleid: bvt-py-unsafe-deserialization
    obj = pickle.loads(blob)
    # ruleid: bvt-py-unsafe-deserialization
    cfg = yaml.load(text)
    # ok: bvt-py-unsafe-deserialization
    safe = yaml.safe_load(text)
    return obj, cfg, safe


def fetch(url):
    # ruleid: bvt-py-tls-check-off
    return requests.get(url, verify=False, timeout=10)


def keys():
    # ruleid: bvt-py-weak-random-secret
    api_token = "".join(random.choice("abcdef0123456789") for _ in range(32))
    # ok: bvt-py-weak-random-secret
    delay = random.uniform(0.5, 1.5)
    good_token = secrets.token_hex(32)
    return api_token, delay, good_token


if __name__ == "__main__":
    # ruleid: bvt-py-flask-debug
    app.run(debug=True)
    # ruleid: bvt-py-bind-all-interfaces
    app.run(host="0.0.0.0", port=8080)
