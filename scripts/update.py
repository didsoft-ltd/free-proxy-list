#!/usr/bin/env python3
"""Mirror the Free Proxy List (free-proxy-list.net) public feeds into this repository.

Fetches the plain-text, JSON and CSV feeds of the seven free proxy lists, writes
them to proxies/, and refreshes the stats block in README.md. Standard
library only. Run by .github/workflows/update.yml every 30 minutes.
"""

import json
import os
import re
import statistics
import sys
import time
import urllib.request

BASE = "https://free-proxy-list.net"
UA = "didsoft-free-proxy-list-mirror/1.0 (+https://free-proxy-list.net/)"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "proxies")

# feed name -> short description shown in README
FEEDS = [
    ("free-proxy-list", "All free proxies, latest 300 by check time"),
    ("us-proxy", "United States proxies, latest 200"),
    ("uk-proxy", "United Kingdom proxies, latest 100"),
    ("ssl-proxy", "HTTP proxies that passed an HTTPS check, latest 100"),
    ("google-proxy", "Proxies that passed a google.com check, latest 100"),
    ("anonymous-proxy", "Elite and anonymous proxies, latest 200"),
    ("socks-proxy", "SOCKS4 and SOCKS5 proxies, latest 300"),
]
SUFFIXES = (".txt", "-protocol.txt", ".json", ".csv")


def fetch(url, retries=3):
    last = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.read()
        except Exception as exc:  # network hiccup or transient HTTP error
            last = exc
            if attempt + 1 < retries:
                time.sleep(2 * (attempt + 1))
    raise RuntimeError("failed to fetch %s: %s" % (url, last))


def parse_json(name, raw):
    try:
        data = json.loads(raw.decode("utf-8"))
    except ValueError as exc:
        raise RuntimeError("%s.json is not valid JSON: %s" % (name, exc))
    proxies = data.get("proxies")
    if not isinstance(proxies, list) or data.get("count") != len(proxies):
        raise RuntimeError("%s.json count mismatch" % name)
    if not proxies:
        raise RuntimeError("%s.json is empty" % name)
    return data


def check_text(name, suffix, raw, expected):
    lines = [ln for ln in raw.decode("utf-8").splitlines() if ln.strip()]
    if len(lines) != expected:
        raise RuntimeError(
            "%s%s has %d lines, json says %d" % (name, suffix, len(lines), expected)
        )


def check_csv(name, raw, expected):
    lines = [ln for ln in raw.decode("utf-8").splitlines() if ln.strip()]
    if len(lines) - 1 != expected:
        raise RuntimeError(
            "%s.csv has %d rows, json says %d" % (name, max(len(lines) - 1, 0), expected)
        )


def build_stats(datas):
    main = datas["free-proxy-list"]
    proxies = main["proxies"]
    countries = {}
    latencies = []
    uptimes = []
    for p in proxies:
        code = (p.get("country") or "").upper()
        if code:
            countries[code] = countries.get(code, 0) + 1
        if p.get("latencyMs") is not None:
            latencies.append(p["latencyMs"])
        if p.get("uptimePct") is not None:
            uptimes.append(p["uptimePct"])
    top = sorted(countries.items(), key=lambda kv: (-kv[1], kv[0]))[:10]

    updated = main["updatedAt"].replace("T", " ").replace("Z", " UTC")[:16] + " UTC"
    # "2026-12-27T02:43:04Z" -> "2026-12-27 02:43 UTC"
    parts = ["**%d free proxies**" % len(proxies)]
    parts.append("%d countries" % len(countries))
    if latencies:
        parts.append("median latency %d ms" % int(round(statistics.median(latencies))))
    if uptimes:
        parts.append("median uptime %d%%" % int(round(statistics.median(uptimes))))
    parts.append("updated **%s**" % updated)
    lines = [" · ".join(parts), ""]

    lines.append("| Feed | Proxies | Files | What it is |")
    lines.append("|---|---|---|---|")
    for name, desc in FEEDS:
        files = " · ".join(
            "[%s](proxies/%s%s)" % (label, name, suffix)
            for label, suffix in (
                ("txt", ".txt"),
                ("protocol", "-protocol.txt"),
                ("json", ".json"),
                ("csv", ".csv"),
            )
        )
        lines.append(
            "| %s | %d | %s | %s |"
            % (name, datas[name]["count"], files, desc)
        )
    lines.append("")
    lines.append(
        "Top countries (free proxy list): "
        + " · ".join("%s (%d)" % (code, n) for code, n in top)
    )
    return "\n".join(lines)


def update_readme(datas):
    path = os.path.join(ROOT, "README.md")
    with open(path, "r", encoding="utf-8") as fh:
        text = fh.read()
    stats = build_stats(datas)
    new_text, n = re.subn(
        r"(<!-- stats:start -->).*?(<!-- stats:end -->)",
        lambda m: m.group(1) + "\n" + stats + "\n" + m.group(2),
        text,
        flags=re.S,
    )
    if n != 1:
        raise RuntimeError("README stats markers not found")
    if new_text != text:
        with open(path, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(new_text)


def main():
    os.makedirs(OUT, exist_ok=True)

    raw = {}
    datas = {}
    for name, _ in FEEDS:
        for suffix in SUFFIXES:
            raw[name + suffix] = fetch("%s/api/%s%s" % (BASE, name, suffix))
        data = parse_json(name, raw[name + ".json"])
        check_text(name, ".txt", raw[name + ".txt"], data["count"])
        check_text(name, "-protocol.txt", raw[name + "-protocol.txt"], data["count"])
        check_csv(name, raw[name + ".csv"], data["count"])
        datas[name] = data

    for name, _ in FEEDS:
        for suffix in SUFFIXES:
            path = os.path.join(OUT, name + suffix)
            with open(path, "wb") as fh:
                fh.write(raw[name + suffix])

    update_readme(datas)

    main_data = datas["free-proxy-list"]
    stamp = main_data["updatedAt"][:16].replace("T", " ")
    message = "%d free proxies — %s UTC" % (main_data["count"], stamp)
    with open(os.path.join(ROOT, ".commit-msg"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(message + "\n")
    print(message)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("update failed: %s" % exc, file=sys.stderr)
        sys.exit(1)
