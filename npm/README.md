# freeproxylist

Zero-dependency Node.js client and CLI for the free proxy lists published by [Free Proxy List](https://free-proxy-list.net/).

It downloads the live JSON feed from `https://free-proxy-list.net/api/<feed>.json` and filters and sorts the rows on your machine. No API key, no server-side parameters, no dependencies. Requires Node.js 18 or later (it uses the built-in `fetch`).

```bash
# print 20 freshly checked proxies, best score first
npx freeproxylist

# SOCKS5 proxies in Germany, top 10 by score
npx freeproxylist -p socks5 -c de -n 10
```

## CLI

```
freeproxylist [options]
```

| Option | Description |
|---|---|
| `-p, --protocol <name>` | Filter by protocol: `http`, `https`, `socks4`, `socks5`. `https` keeps every proxy that passed an HTTPS (CONNECT) check. |
| `-c, --country <code>` | Filter by ISO 3166-1 alpha-2 country code, e.g. `de` or `us`. |
| `-a, --anonymity <level>` | Filter by anonymity: `elite`, `anonymous`, `transparent`. |
| `--https` | Only proxies that passed an HTTPS (CONNECT) check. |
| `--google` | Only proxies that passed a google.com check. |
| `--max-latency <ms>` | Maximum latency in milliseconds. Rows without a measurement are excluded. |
| `--min-uptime <pct>` | Minimum uptime percentage, 0-100. Rows without a measurement are excluded. |
| `-s, --sort <field>` | Sort by `score` (default), `latency`, `uptime` or `checked`. Missing values always sort last. |
| `-n, --limit <count>` | Maximum rows to print. Default: `20`. |
| `--url <url>` | Custom API URL: a site root (`https://free-proxy-list.net`), an `/api` base, or a full feed `.json` URL such as `https://free-proxy-list.net/api/socks-proxy.json`. |
| `--json` | Print the selected rows as a JSON array with all fields. |
| `--csv` | Print the selected rows as CSV with a header row. |
| `-h, --help` | Show usage. |
| `-v, --version` | Show the package version. |

Proxy lines go to stdout, messages and errors go to stderr. Exit codes: `0` success, `1` download or parse failure, `2` invalid arguments.

### Examples

```bash
# plain ip:port lines
npx freeproxylist

# filters combined
npx freeproxylist -p socks5 -c de -n 10
npx freeproxylist --https --max-latency 500 --min-uptime 80 -n 50

# best uptime first, save as CSV
npx freeproxylist -s uptime -n 50 --csv > proxies.csv

# JSON with all measured fields
npx freeproxylist -a elite --json

# use another feed or a mirror
npx freeproxylist --url https://free-proxy-list.net/api/socks-proxy.json -c us
```

## Library

```js
const {
  fetchProxies,
  fetchProxyLines,
  fetchProxyUrls,
} = require('freeproxylist');

// all rows from the default feed, sorted by score
const proxies = await fetchProxies();

// only elite HTTPS proxies in the United States, fastest first, top 10
const lines = await fetchProxyLines({
  protocol: 'http',
  country: 'US',
  anonymity: 'elite',
  https: true,
  sort: 'latency',
  limit: 10,
});
// ["203.0.113.10:3128", ...]

// protocol://ip:port URLs from the SOCKS feed
const urls = await fetchProxyUrls({ feed: 'socks-proxy', limit: 20 });
// ["socks5://203.0.113.10:1080", ...]

// full objects with every measured field
const rows = await fetchProxies({ feed: 'ssl-proxy' });
```

`fetchProxies(options)` returns an array of proxy objects. `fetchProxyLines(options)` returns `ip:port` strings and `fetchProxyUrls(options)` returns `protocol://ip:port` strings. All three accept the same options:

| Option | Description |
|---|---|
| `feed` | One of the seven feeds below. Default: `free-proxy-list`. |
| `url` | Custom API URL: site root, `/api` base, or a full feed `.json` URL. |
| `limit` | Maximum rows to return. Omit for all rows. |
| `protocol`, `country`, `anonymity`, `https`, `google`, `maxLatency`, `minUptime` | Same filters as the CLI. |
| `sort` | `score` (default), `latency`, `uptime` or `checked`. |
| `timeoutMs` | Request timeout in milliseconds. Default: `20000`. |
| `fetch` | Custom `fetch` implementation, mainly for tests. |

Errors are instances of `FreeProxyListError` with a `status` property: the HTTP status code when the server answered, or `0` for network, timeout, parse and argument errors. The requested URL is on `error.url`.

```js
const { fetchProxies, FreeProxyListError } = require('freeproxylist');

try {
  const proxies = await fetchProxies({ feed: 'socks-proxy' });
} catch (err) {
  if (err instanceof FreeProxyListError) {
    console.error(err.status, err.url, err.message);
  }
}
```

TypeScript definitions are included.

## Feeds

| Feed | What it is |
|---|---|
| `free-proxy-list` | All free proxies, latest 300 by check time (default) |
| `us-proxy` | United States proxies, latest 200 |
| `uk-proxy` | United Kingdom proxies, latest 100 |
| `ssl-proxy` | HTTP proxies that passed an HTTPS check, latest 100 |
| `google-proxy` | Proxies that passed a google.com check, latest 100 |
| `anonymous-proxy` | Elite and anonymous proxies, latest 200 |
| `socks-proxy` | SOCKS4 and SOCKS5 proxies, latest 300 (no `https` / `google` fields) |

The site rebuilds these files every minute. The CLI always reads the live file from the site; it does not change any server-side state.

## Data fields

| Field | Meaning |
|---|---|
| `ip`, `port` | proxy address |
| `protocol` | `http`, `socks4` or `socks5` |
| `country` | ISO 3166-1 alpha-2 code |
| `anonymity` | `elite`, `anonymous` or `transparent` |
| `https` | passed an HTTPS (CONNECT) check (HTTP feeds only) |
| `google` | passed a google.com check (HTTP feeds only) |
| `latencyMs` | round-trip time on the last successful check, in milliseconds |
| `uptimePct` | share of checks passed, 0 to 100 |
| `score` | 0 to 100: 60% uptime + 40% latency |
| `lastChecked` | UTC time of the last check |

`latencyMs`, `uptimePct` and `score` are `null` when the proxy has not been measured yet. The published lists are the same as the TXT, JSON and CSV files at `https://free-proxy-list.net/api/` and the raw mirror at [didsoft-ltd/free-proxy-list](https://github.com/didsoft-ltd/free-proxy-list).

## Warning

Free proxies are public servers run by strangers. Many are slow or short-lived, and some are operated by bad actors that log or tamper with traffic. Use them for testing and research only. Never send login credentials, payment details, or other sensitive traffic through a free proxy. Our checks only confirm that a proxy forwards traffic and measure its latency and uptime; we do not audit or endorse any listed proxy.

## Licence

The source code in this package is licensed under the MIT License (see `LICENSE`). The proxy data downloaded from free-proxy-list.net is published under CC BY 4.0. If you redistribute the data, give credit:

```
Proxy data from Free Proxy List (https://free-proxy-list.net/), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
```

The proxies themselves belong to their operators. The data licence covers the compilation: the selection, the check results and the measured fields.
