---
license: cc-by-4.0
pretty_name: Free Proxy List open dataset
tags:
  - proxy
  - proxy-list
  - free-proxy-list
  - free-proxies
  - networking
  - web-scraping
size_categories:
  - n<1K
configs:
  - config_name: free-proxy-list
    data_files:
      - split: train
        path: proxies/free-proxy-list.csv
  - config_name: us-proxy
    data_files:
      - split: train
        path: proxies/us-proxy.csv
  - config_name: uk-proxy
    data_files:
      - split: train
        path: proxies/uk-proxy.csv
  - config_name: ssl-proxy
    data_files:
      - split: train
        path: proxies/ssl-proxy.csv
  - config_name: google-proxy
    data_files:
      - split: train
        path: proxies/google-proxy.csv
  - config_name: anonymous-proxy
    data_files:
      - split: train
        path: proxies/anonymous-proxy.csv
  - config_name: socks-proxy
    data_files:
      - split: train
        path: proxies/socks-proxy.csv
---

# Free Proxy List: free proxies checked every minute

This dataset mirrors the seven public proxy lists published by [Free Proxy List](https://free-proxy-list.net/). Every proxy is a public proxy server found on the internet and tested from our servers before it joins a list. The site rebuilds its lists every minute and drops proxies that stop answering on the next pass. The files here are refreshed every 30 minutes by GitHub Actions from the mirror repository [didsoft-ltd/free-proxy-list](https://github.com/didsoft-ltd/free-proxy-list), which is archived on Zenodo.

<!-- stats:start -->
<!-- stats:end -->

## Use it

Each feed is a separate dataset config with the same name as the feed:

```python
from datasets import load_dataset

# every free proxy, latest 300 by check time
ds = load_dataset("didsoft-ltd/free-proxy-list", "free-proxy-list", split="train")
print(ds[0])

# SOCKS4 and SOCKS5 proxies, latest 300
socks = load_dataset("didsoft-ltd/free-proxy-list", "socks-proxy", split="train")
```

Configs: `free-proxy-list`, `us-proxy`, `uk-proxy`, `ssl-proxy`, `google-proxy`, `anonymous-proxy`, `socks-proxy`.

The same feeds are in `proxies/` in four formats:

- `<feed>.txt`: one `ip:port` per line, no header
- `<feed>-protocol.txt`: one `protocol://ip:port` per line (`http://`, `socks4://`, `socks5://`)
- `<feed>.json`: the same rows plus country, anonymity, latency, uptime, score and last check time
- `<feed>.csv`: the same rows as a table with a header row. Columns match the JSON fields; `socks-proxy` has no `https` / `google` columns, and unmeasured cells are empty.

Plain files on Hugging Face:

```bash
# raw plain list from this dataset
curl -s https://huggingface.co/datasets/didsoft-ltd/free-proxy-list/resolve/main/proxies/free-proxy-list.txt

# CSV from this dataset
curl -s https://huggingface.co/datasets/didsoft-ltd/free-proxy-list/resolve/main/proxies/free-proxy-list.csv
```

The site publishes the same files at `/api/<feed>.txt`, `/api/<feed>-protocol.txt`, `/api/<feed>.json` and `/api/<feed>.csv`, rebuilt every minute, so the site API is fresher than this mirror.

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

`latencyMs`, `uptimePct` and `score` are empty for rows our checker has not measured yet, which is when the site shows a dash. We never estimate missing values.

## Where these come from

The proxies are public servers run by strangers; we do not own or operate any of them. Every entry passed a check from our servers, and entries that stop answering are dropped on the next pass. The lists cover HTTP, HTTPS, SOCKS4 and SOCKS5 proxies worldwide.

## Warning

Free proxies are slow, short-lived and sometimes run by bad actors that log or tamper with traffic. Use them for testing and research only, and never send logged-in or sensitive traffic through a free proxy. Our checks only confirm that a proxy forwards traffic and measure its latency and uptime. We do not audit or endorse any of the proxies listed.

For proxies that stay up, the site also lists paid proxy services.

## Licence

Published under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/); see the `LICENSE` file in this repository. You may republish these files, ship them inside a product or train on them; the only condition is credit:

```
Proxy data from Free Proxy List (https://free-proxy-list.net/), source repository https://github.com/didsoft-ltd/free-proxy-list, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
```

The proxies themselves belong to their operators. The licence covers this compilation: the selection, the check results and the measured fields.

## Citation

Every release of the mirror repository is archived on Zenodo and minted a DOI. The concept DOI below always resolves to the latest release:

```
Free Proxy List (Didsoft). Free Proxy List open dataset. Zenodo. https://doi.org/10.5281/zenodo.25679763
```

## Links

- Website: https://free-proxy-list.net/
- GitHub mirror: https://github.com/didsoft-ltd/free-proxy-list
- Zenodo archive: https://doi.org/10.5281/zenodo.25679763

---

*Synced automatically every 30 minutes from Free Proxy List, a Didsoft site.*
