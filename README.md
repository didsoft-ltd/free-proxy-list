# Free Proxy List — checked every minute

<!-- stats:start -->
**300 free proxies** · 56 countries · median latency 342 ms · median uptime 84% · updated **2026-12-27 02:45 UTC**

| Feed | Files | Proxies | What it is |
|---|---|---|---|
| free-proxy-list | [txt](proxies/free-proxy-list.txt) · [-protocol.txt](proxies/free-proxy-list-protocol.txt) · [json](proxies/free-proxy-list.json) | 300 | All free proxies, latest 300 by check time |
| us-proxy | [txt](proxies/us-proxy.txt) · [-protocol.txt](proxies/us-proxy-protocol.txt) · [json](proxies/us-proxy.json) | 200 | United States proxies, latest 200 |
| uk-proxy | [txt](proxies/uk-proxy.txt) · [-protocol.txt](proxies/uk-proxy-protocol.txt) · [json](proxies/uk-proxy.json) | 100 | United Kingdom proxies, latest 100 |
| ssl-proxy | [txt](proxies/ssl-proxy.txt) · [-protocol.txt](proxies/ssl-proxy-protocol.txt) · [json](proxies/ssl-proxy.json) | 100 | HTTP proxies that passed an HTTPS check, latest 100 |
| google-proxy | [txt](proxies/google-proxy.txt) · [-protocol.txt](proxies/google-proxy-protocol.txt) · [json](proxies/google-proxy.json) | 100 | Proxies that passed a google.com check, latest 100 |
| anonymous-proxy | [txt](proxies/anonymous-proxy.txt) · [-protocol.txt](proxies/anonymous-proxy-protocol.txt) · [json](proxies/anonymous-proxy.json) | 200 | Elite and anonymous proxies, latest 200 |
| socks-proxy | [txt](proxies/socks-proxy.txt) · [-protocol.txt](proxies/socks-proxy-protocol.txt) · [json](proxies/socks-proxy.json) | 300 | SOCKS4 and SOCKS5 proxies, latest 300 |

Top countries (free proxy list): ID (63) · US (28) · CO (27) · BR (23) · EC (15) · BD (13) · IN (12) · MX (10) · CL (7) · AR (6)
<!-- stats:end -->

**Browse it live: <https://free-proxy-list.net/>** — the same lists as sortable tables with protocol, country, anonymity and uptime filters, a page per country, and TXT / CSV / JSON downloads. This repository is their raw-file mirror.

Every proxy on the site is a public proxy server found on the internet and tested from our servers before it enters the list. The lists are rebuilt every minute and dead proxies are dropped on the next pass. This repository mirrors the seven public lists — plain text, `protocol://` text and JSON with the measured fields — every 30 minutes through GitHub Actions.

## Files

For every feed listed above:

| File | Format |
|---|---|
| `proxies/<feed>.txt` | one `ip:port` per line, no header |
| `proxies/<feed>-protocol.txt` | one `protocol://ip:port` per line (`http://`, `socks4://`, `socks5://`) |
| `proxies/<feed>.json` | the same rows plus country, anonymity, latency, uptime, score and last check time |

The files are copies of the site's public API (`https://free-proxy-list.net/api/<feed>.txt` and `<feed>.json`). That API is rebuilt every minute and is always fresher than this mirror.

## Use it

```bash
# raw file on GitHub
curl -s https://raw.githubusercontent.com/didsoft-ltd/free-proxy-list/main/proxies/free-proxy-list.txt

# or the live API on the site
curl -s https://free-proxy-list.net/api/free-proxy-list.txt

# JSON with the measured fields
curl -s https://free-proxy-list.net/api/free-proxy-list.json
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

**We do not own or operate these proxy servers.** They are public proxies run by strangers. Every entry passed a real check from our servers; entries that stop answering are dropped on the next pass. The lists cover HTTP, HTTPS, SOCKS4 and SOCKS5 proxies worldwide and can be filtered on <https://free-proxy-list.net/> by protocol, port, anonymity, country and uptime.

## Warning

Free proxies are slow, short-lived and sometimes run by bad actors that log or tamper with traffic. Use them for testing and research only. **Never send logged-in or sensitive traffic through a free proxy.** We verify that a proxy forwards traffic and measure its latency and uptime — nothing more. We do not audit or endorse any of them.

Needing proxies that stay up is a different problem: see the paid services on <https://free-proxy-list.net/proxy-services.html>.

## Licence

Published under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) — see [`LICENSE`](LICENSE). You may republish these files, ship them inside a product or train on them; the only condition is credit:

```markdown
Proxy data from [Free Proxy List](https://free-proxy-list.net/) ([source](https://github.com/didsoft-ltd/free-proxy-list)), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
```

The proxies themselves belong to their operators. What is licensed is this compilation: the selection, the check results and the measured fields.

---

*Mirrored automatically every 30 minutes by [Free Proxy List](https://free-proxy-list.net/), a Didsoft site.*
