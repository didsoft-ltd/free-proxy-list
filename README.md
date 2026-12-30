# Free Proxy List: proxies checked every minute

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25679763.svg)](https://doi.org/10.5281/zenodo.25679763)

Also on Hugging Face Datasets: [didsoft-ltd/free-proxy-list](https://huggingface.co/datasets/didsoft-ltd/free-proxy-list)

<!-- stats:start -->
**300 free proxies** · 57 countries · median latency 367 ms · median uptime 90% · updated **2026-12-30 02:47 UTC**

| Feed | Proxies | Files | What it is |
|---|---|---|---|
| free-proxy-list | 300 | [txt](proxies/free-proxy-list.txt) · [protocol](proxies/free-proxy-list-protocol.txt) · [json](proxies/free-proxy-list.json) · [csv](proxies/free-proxy-list.csv) | All free proxies, latest 300 by check time |
| us-proxy | 200 | [txt](proxies/us-proxy.txt) · [protocol](proxies/us-proxy-protocol.txt) · [json](proxies/us-proxy.json) · [csv](proxies/us-proxy.csv) | United States proxies, latest 200 |
| uk-proxy | 100 | [txt](proxies/uk-proxy.txt) · [protocol](proxies/uk-proxy-protocol.txt) · [json](proxies/uk-proxy.json) · [csv](proxies/uk-proxy.csv) | United Kingdom proxies, latest 100 |
| ssl-proxy | 100 | [txt](proxies/ssl-proxy.txt) · [protocol](proxies/ssl-proxy-protocol.txt) · [json](proxies/ssl-proxy.json) · [csv](proxies/ssl-proxy.csv) | HTTP proxies that passed an HTTPS check, latest 100 |
| google-proxy | 100 | [txt](proxies/google-proxy.txt) · [protocol](proxies/google-proxy-protocol.txt) · [json](proxies/google-proxy.json) · [csv](proxies/google-proxy.csv) | Proxies that passed a google.com check, latest 100 |
| anonymous-proxy | 200 | [txt](proxies/anonymous-proxy.txt) · [protocol](proxies/anonymous-proxy-protocol.txt) · [json](proxies/anonymous-proxy.json) · [csv](proxies/anonymous-proxy.csv) | Elite and anonymous proxies, latest 200 |
| socks-proxy | 300 | [txt](proxies/socks-proxy.txt) · [protocol](proxies/socks-proxy-protocol.txt) · [json](proxies/socks-proxy.json) · [csv](proxies/socks-proxy.csv) | SOCKS4 and SOCKS5 proxies, latest 300 |

Top countries (free proxy list): US (49) · ID (23) · IN (19) · RU (19) · MX (15) · UA (15) · BD (14) · VN (12) · PK (11) · BR (10)
<!-- stats:end -->

The same lists are on https://free-proxy-list.net/ as sortable tables you can filter by protocol, port, country, anonymity and uptime, with a page per country and TXT / CSV / JSON downloads. This repository is the raw-file mirror of those lists.

Every proxy on the site is a public proxy server found on the internet and tested from our servers before it joins the list. The site rebuilds its lists every minute and drops proxies that stop answering on the next pass. This repository mirrors the seven public lists in plain text, `protocol://` text, JSON and CSV with the measured fields, refreshed every 30 minutes by GitHub Actions.

## Files

Each feed is published as four files in `proxies/`:

- `<feed>.txt`: one `ip:port` per line, no header
- `<feed>-protocol.txt`: one `protocol://ip:port` per line (`http://`, `socks4://`, `socks5://`)
- `<feed>.json`: the same rows plus country, anonymity, latency, uptime, score and last check time
- `<feed>.csv`: the same rows as a table with a header row. Columns match the JSON fields; `socks-proxy` has no `https` / `google` columns, and unmeasured cells are empty.

The site publishes the same files at `/api/<feed>.txt`, `/api/<feed>-protocol.txt`, `/api/<feed>.json` and `/api/<feed>.csv`. Those files are rebuilt every minute, so the site API is fresher than this mirror.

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

## CLI (npm / Snap)

A zero-dependency Node.js client and CLI live in [`npm/`](npm/). They read the live JSON feed from the site and filter and sort locally:

```bash
# print 20 freshly checked proxies, best score first
npx freeproxylist

# SOCKS5 proxies in Germany, top 10 by score
npx freeproxylist -p socks5 -c de -n 10
```

Run `npx freeproxylist --help` for all options. The CLI code is MIT licensed; the proxy data stays CC BY 4.0.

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
| `uptimePct` | share of our checks this proxy has passed, 0 to 100 |
| `score` | 0 to 100: 60% uptime + 40% latency; 300 ms or less gets the full latency share, and each extra 47 ms costs one point |
| `lastChecked` | UTC time of the last check |

`latencyMs`, `uptimePct` and `score` are `null` for rows our checker has not measured yet, which is when the site shows a dash. We never estimate missing values.

## Where these come from

The proxies are public servers run by strangers; we do not own or operate any of them. Every entry passed a check from our servers, and entries that stop answering are dropped on the next pass. The lists cover HTTP, HTTPS, SOCKS4 and SOCKS5 proxies worldwide.

## Warning

Free proxies are slow, short-lived and sometimes run by bad actors that log or tamper with traffic. Use them for testing and research only, and never send logged-in or sensitive traffic through a free proxy. Our checks only confirm that a proxy forwards traffic and measure its latency and uptime. We do not audit or endorse any of the proxies listed.

For proxies that stay up, the site also lists paid proxy services.

## Licence

Published under CC BY 4.0; see the `LICENSE` file in this repository. You may republish these files, ship them inside a product or train on them; the only condition is credit:

```
Proxy data from Free Proxy List (https://free-proxy-list.net/), source repository https://github.com/didsoft-ltd/free-proxy-list, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
```

The proxies themselves belong to their operators. The licence covers this compilation: the selection, the check results and the measured fields.

The Node.js client and CLI in `npm/` is licensed under the MIT License (see `npm/LICENSE`). The proxy data it downloads remains CC BY 4.0.

## Citation

Every release of this repository is archived on Zenodo and minted a DOI. The concept DOI below always resolves to the latest release:

```
Free Proxy List (Didsoft). Free Proxy List open dataset. Zenodo. https://doi.org/10.5281/zenodo.25679763
```

---

*Mirrored automatically every 30 minutes from Free Proxy List, a Didsoft site.*
