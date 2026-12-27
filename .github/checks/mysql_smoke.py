"""Exercise a packaged server backed by a disposable MySQL database."""
import json
import secrets
import time
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:8080/api"


def call(method, path, status, token=None, data=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    body = None if data is None else json.dumps(data).encode()
    request = urllib.request.Request(BASE + path, body, headers, method=method)
    try:
        response = urllib.request.urlopen(request, timeout=10)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        if response.code != status:
            raise SystemExit(f"{method} {path}: expected {status}, got {response.code}")
        if status < 300:
            return json.loads(response.read() or b"null")


def account():
    credentials = {
        "email": secrets.token_hex(12) + "@example.invalid",
        "password": secrets.token_hex(24),
    }
    call("POST", "/auth/register", 201, data={"name": "Example", **credentials})
    return call("POST", "/auth/login", 200, data=credentials)["token"]


def check(condition, reason):
    if not condition:
        raise SystemExit(reason)


for attempt in range(90):
    try:
        call("GET", "/contacts", 401)
        break
    except urllib.error.URLError:
        time.sleep(1)
else:
    raise SystemExit("API unavailable")

owner, other = account(), account()
row = "/contact-imports/" + secrets.token_hex(32)
for _ in range(2):
    call("PUT", row + "/1", 204, owner, {"name": "Alex"})
check(call("GET", row, 200, owner) == [1], "Receipt missing")
check(call("GET", row, 200, other) == [], "Receipt isolation failed")
contacts = call("GET", "/contacts", 200, owner)
check(len(contacts) == 1, "Replay created an extra contact")
contact = contacts[0]
path = "/contacts/" + str(contact["id"])
call("GET", path, 404, other)
update = {"name": "Taylor", "version": contact["version"]}
call("PUT", path, 200, owner, update)
call("PUT", path, 409, owner, {**update, "name": "Stale"})
check(call("GET", path, 200, owner)["name"] == "Taylor", "Stale write")
call("POST", "/auth/logout", 204, owner)
call("GET", path, 401, owner)
print("MySQL smoke test passed")
