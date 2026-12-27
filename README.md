# Free Proxy List — checked every minute

<!-- stats:start -->
**300 free proxies** · 58 countries · median latency 363 ms · median uptime 91% · updated **2026-12-27 03:26 UTC**

| Feed | Proxies | Files | What it is |
|---|---|---|---|
| free-proxy-list | 300 | [txt](proxies/free-proxy-list.txt) · [protocol](proxies/free-proxy-list-protocol.txt) · [json](proxies/free-proxy-list.json) · [csv](proxies/free-proxy-list.csv) | All free proxies, latest 300 by check time |
| us-proxy | 200 | [txt](proxies/us-proxy.txt) · [protocol](proxies/us-proxy-protocol.txt) · [json](proxies/us-proxy.json) · [csv](proxies/us-proxy.csv) | United States proxies, latest 200 |
| uk-proxy | 100 | [txt](proxies/uk-proxy.txt) · [protocol](proxies/uk-proxy-protocol.txt) · [json](proxies/uk-proxy.json) · [csv](proxies/uk-proxy.csv) | United Kingdom proxies, latest 100 |
| ssl-proxy | 100 | [txt](proxies/ssl-proxy.txt) · [protocol](proxies/ssl-proxy-protocol.txt) · [json](proxies/ssl-proxy.json) · [csv](proxies/ssl-proxy.csv) | HTTP proxies that passed an HTTPS check, latest 100 |
| google-proxy | 100 | [txt](proxies/google-proxy.txt) · [protocol](proxies/google-proxy-protocol.txt) · [json](proxies/google-proxy.json) · [csv](proxies/google-proxy.csv) | Proxies that passed a google.com check, latest 100 |
| anonymous-proxy | 200 | [txt](proxies/anonymous-proxy.txt) · [protocol](proxies/anonymous-proxy-protocol.txt) · [json](proxies/anonymous-proxy.json) · [csv](proxies/anonymous-proxy.csv) | Elite and anonymous proxies, latest 200 |
| socks-proxy | 300 | [txt](proxies/socks-proxy.txt) · [protocol](proxies/socks-proxy-protocol.txt) · [json](proxies/socks-proxy.json) · [csv](proxies/socks-proxy.csv) | SOCKS4 and SOCKS5 proxies, latest 300 |

Top countries (free proxy list): US (38) · CO (34) · BR (25) · ID (25) · IN (19) · BD (16) · EC (11) · MX (10) · DE (8) · ES (8)
<!-- stats:end -->

The same lists live at **https://free-proxy-list.net/** — sortable tables with protocol, country, anonymity and uptime filters, a page per country, and TXT / CSV / JSON downloads. This repository is their raw-file mirror.

Every proxy on the site is a public proxy server found on the internet and tested from our servers before it enters the list. The lists are rebuilt every minute and dead proxies are dropped on the next pass. This repository mirrors the seven public lists — plain text, `protocol://` text, JSON and CSV with the measured fields — every 30 minutes through GitHub Actions.

## Files

Each feed in the table above comes in four files under `proxies/`:

- `<feed>.txt` — one `ip:port` per line, no header
- `<feed>-protocol.txt` — one `protocol://ip:port` per line (`http://`, `socks4://`, `socks5://`)
- `<feed>.json` — the same rows plus country, anonymity, latency, uptime, score and last check time
- `<feed>.csv` — the same rows as a table with a header row; columns match the JSON fields, `socks-proxy` has no `https` / `google` columns, and unmeasured cells are empty

The site publishes the same files under its API path `/api/<feed>.txt`, `/api/<feed>-protocol.txt`, `/api/<feed>.json` and `/api/<feed>.csv`. That API is rebuilt every minute and is always fresher than this mirror.

## Use it

```bash
# raw plain list from this repository
curl -s https://raw.githubusercontent.com/didsoft-ltd/free-proxy-list/main/proxies/free-proxy-list.txt

# live TXT API on the site (rebuilt every minute)
curl -s https://free-proxy-list.net/api/free-proxy-list.txt

# JSON with the measured fields from this repository
curl -s https://raw.githubusercontent.com/didsoft-ltd/free-proxy-list/main/proxies/free-proxy-list.json

# CSV from this repository
curl -s https://raw.githubusercontent.com/didsoft-ltd/free-proxy-list/main/proxies/free-proxy-list.csv
```

## Fields in `proxies/*.json`

| Field | Meaning |
|---|---|
| `ip`, `port` | proxy address |
| `protocol` | `http`, `socks4` or `socks5` |
| `country` | ISO 3166-1 alpha-2 code |
| `anonymity` | `elite`, `anonymous` or `transparent` as measured by our checker; SOCKS proxies are reported as `elite`, as on the site |
| `https` | the HTTP proxy passed an HTTPS (CONNECT) check (HTTP feeds only) |
| `google` | the proxy passed a google.com check (HTTP feeds only) |
| `latencyMs` | round-trip time on the last successful check, in milliseconds |
| `uptimePct` | share of our checks this proxy has passed, 0–100 |
| `score` | 0–100: 60% uptime + 40% latency; 300 ms or less gets the full latency share and each extra 47 ms costs one point |
| `lastChecked` | UTC time of the last check |

`latencyMs`, `uptimePct` and `score` are `null` for rows our checker has not measured yet — the same case where the site shows a dash. Values are never estimated.

## Where these come from

**We do not own or operate these proxy servers.** They are public proxies run by strangers. Every entry passed a real check from our servers; entries that stop answering are dropped on the next pass. The lists cover HTTP, HTTPS, SOCKS4 and SOCKS5 proxies worldwide and can be filtered on the site by protocol, port, anonymity, country and uptime.

## Warning

Free proxies are slow, short-lived and sometimes run by bad actors that log or tamper with traffic. Use them for testing and research only. **Never send logged-in or sensitive traffic through a free proxy.** We verify that a proxy forwards traffic and measure its latency and uptime — nothing more. We do not audit or endorse any of them.

Needing proxies that stay up is a different problem: the site also lists paid proxy services for that.

## Licence

Published under CC BY 4.0 — see the `LICENSE` file in this repository. You may republish these files, ship them inside a product or train on them; the only condition is credit:

```
Proxy data from Free Proxy List (https://free-proxy-list.net/), source repository https://github.com/didsoft-ltd/free-proxy-list, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
```

The proxies themselves belong to their operators. What is licensed is this compilation: the selection, the check results and the measured fields.

---

*Mirrored automatically every 30 minutes from Free Proxy List, a Didsoft site.*
