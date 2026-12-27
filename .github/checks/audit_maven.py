"""Compare OSV matches for the Maven dependency tree against reviewed versions."""
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

# Source-only review in SECURITY.md. Reassess applicability when a feature changes.
REVIEWED = {
    "org.springframework.boot:spring-boot-autoconfigure:3.5.16": {"GHSA-qrf8-rpgm-gx6r"},
    "org.springframework.security:spring-security-web:6.5.11": {
        "GHSA-jvvm-h938-83p5", "GHSA-vj7f-9q44-g5xv",
    },
    "org.springframework.security:spring-security-core:6.5.11": {"GHSA-vj7f-9q44-g5xv"},
    "org.springframework:spring-beans:6.2.19": {"GHSA-96vf-qc2m-7q49"},
    "org.springframework:spring-web:6.2.19": {"GHSA-549f-4rpc-3rw9", "GHSA-53cv-4frm-9p27"},
    "org.springframework:spring-webmvc:6.2.19": {
        "GHSA-cqhh-73qg-8434", "GHSA-j9f9-w8pj-32f8", "GHSA-pc63-qcmh-9cmg",
    },
}

coordinates = set()
for line in Path(sys.argv[1]).read_text().splitlines()[1:]:
    match = re.search(r"([\w.-]+:[\w.-]+):jar:(?:[^:\s]+:)?([^:\s]+):\w+$", line)
    if not match:
        raise SystemExit("Unexpected dependency tree format")
    coordinates.add(match.groups())
if not coordinates:
    raise SystemExit("No dependencies found")
queries = [
    {"package": {"name": name, "ecosystem": "Maven"}, "version": version}
    for name, version in sorted(coordinates)
]
request = urllib.request.Request(
    "https://api.osv.dev/v1/querybatch",
    json.dumps({"queries": queries}).encode(),
    {"Content-Type": "application/json"},
)
for attempt in range(3):
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            results = json.load(response)["results"]
        break
    except OSError:
        if attempt == 2:
            raise
        time.sleep(3)

unknown = set()
for (name, version), result in zip(sorted(coordinates), results, strict=True):
    if result.get("next_page_token"):
        raise SystemExit("Incomplete OSV response")
    for finding in result.get("vulns", []):
        key = f"{name}:{version}"
        advisory = finding["id"]
        if advisory not in REVIEWED.get(key, set()):
            unknown.add(advisory)
        print(key, advisory, "needs review" if advisory in unknown else "reviewed")
print(f"Checked {len(queries)} Maven components via OSV")
if unknown:
    raise SystemExit("Review new OSV matches before integration")
