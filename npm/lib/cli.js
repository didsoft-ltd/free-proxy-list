'use strict';

const pkg = require('../package.json');
const { FreeProxyListError, fetchProxies } = require('./index');

const VALID_PROTOCOLS = ['http', 'https', 'socks4', 'socks5'];
const VALID_ANONYMITY = ['elite', 'anonymous', 'transparent'];
const VALID_SORTS = ['score', 'latency', 'uptime', 'checked'];
const STANDARD_COLUMNS = [
  'ip',
  'port',
  'protocol',
  'country',
  'anonymity',
  'https',
  'google',
  'latencyMs',
  'uptimePct',
  'score',
  'lastChecked',
];

const HELP = `freeproxylist ${pkg.version}

Fetch fresh free proxy lists from free-proxy-list.net.

Usage:
  freeproxylist [options]

Options:
  -p, --protocol <name>    Filter by protocol: http, https, socks4, socks5
  -c, --country <code>     Filter by ISO 3166-1 alpha-2 country code (e.g. de, us)
  -a, --anonymity <level>  Filter by anonymity: elite, anonymous, transparent
      --https              Only proxies that passed an HTTPS (CONNECT) check
      --google             Only proxies that passed a google.com check
      --max-latency <ms>   Maximum latency in milliseconds
      --min-uptime <pct>   Minimum uptime percentage (0-100)
  -s, --sort <field>       Sort by: score (default), latency, uptime, checked
  -n, --limit <count>      Maximum rows to print (default: 20)
      --url <url>          Custom API URL: site root, /api base, or a full feed .json URL
      --json               Print JSON objects instead of ip:port lines
      --csv                Print CSV with a header row
  -h, --help               Show this help
  -v, --version            Show the package version

Output goes to stdout; messages and errors go to stderr.
Exit codes: 0 success, 1 download or parse failure, 2 invalid arguments.

Examples:
  npx freeproxylist
  npx freeproxylist -p socks5 -c de -n 10
  npx freeproxylist --https --max-latency 500 --min-uptime 80 --json
  npx freeproxylist -s latency -n 50 --csv > proxies.csv
`;

class UsageError extends Error {}

function parseArgs(argv) {
  const options = {
    protocol: null,
    country: null,
    anonymity: null,
    https: false,
    google: false,
    maxLatency: null,
    minUptime: null,
    sort: null,
    limit: null,
    url: null,
    json: false,
    csv: false,
  };

  const valueOptions = {
    '-p': 'protocol',
    '--protocol': 'protocol',
    '-c': 'country',
    '--country': 'country',
    '-a': 'anonymity',
    '--anonymity': 'anonymity',
    '--max-latency': 'maxLatency',
    '--min-uptime': 'minUptime',
    '-s': 'sort',
    '--sort': 'sort',
    '-n': 'limit',
    '--limit': 'limit',
    '--url': 'url',
  };
  const flagOptions = {
    '--https': 'https',
    '--google': 'google',
    '--json': 'json',
    '--csv': 'csv',
  };

  for (let i = 0; i < argv.length; i += 1) {
    let arg = argv[i];
    let inlineValue;
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      if (eq > 2) {
        inlineValue = arg.slice(eq + 1);
        arg = arg.slice(0, eq);
      }
    }

    if (Object.prototype.hasOwnProperty.call(valueOptions, arg)) {
      const key = valueOptions[arg];
      let value = inlineValue;
      if (value === undefined) {
        if (i + 1 >= argv.length) throw new UsageError(`Missing value for ${arg}`);
        i += 1;
        value = argv[i];
      }
      options[key] = value;
    } else if (Object.prototype.hasOwnProperty.call(flagOptions, arg)) {
      if (inlineValue !== undefined) {
        throw new UsageError(`Option ${arg} does not take a value`);
      }
      options[flagOptions[arg]] = true;
    } else if (arg.startsWith('-')) {
      throw new UsageError(`Unknown option: ${arg}`);
    } else {
      throw new UsageError(`Unexpected argument: ${arg}`);
    }
  }

  if (options.json && options.csv) {
    throw new UsageError('--json and --csv cannot be combined');
  }

  if (options.protocol !== null) {
    options.protocol = options.protocol.toLowerCase();
    if (!VALID_PROTOCOLS.includes(options.protocol)) {
      throw new UsageError(
        `Invalid protocol "${options.protocol}". Choose one of: ${VALID_PROTOCOLS.join(', ')}`
      );
    }
  }

  if (options.country !== null) {
    if (!/^[A-Za-z]{2}$/.test(options.country)) {
      throw new UsageError(`Invalid country "${options.country}". Use a two-letter ISO code such as de or us`);
    }
    options.country = options.country.toUpperCase();
  }

  if (options.anonymity !== null) {
    options.anonymity = options.anonymity.toLowerCase();
    if (!VALID_ANONYMITY.includes(options.anonymity)) {
      throw new UsageError(
        `Invalid anonymity "${options.anonymity}". Choose one of: ${VALID_ANONYMITY.join(', ')}`
      );
    }
  }

  if (options.sort !== null) {
    options.sort = options.sort.toLowerCase();
    if (!VALID_SORTS.includes(options.sort)) {
      throw new UsageError(`Invalid sort "${options.sort}". Choose one of: ${VALID_SORTS.join(', ')}`);
    }
  } else {
    options.sort = 'score';
  }

  if (options.limit !== null) {
    if (!/^\d+$/.test(options.limit) || Number(options.limit) < 1) {
      throw new UsageError(`Invalid limit "${options.limit}". Use a positive integer`);
    }
    options.limit = Number(options.limit);
  } else {
    options.limit = 20;
  }

  if (options.maxLatency !== null) {
    if (!/^\d+(?:\.\d+)?$/.test(options.maxLatency)) {
      throw new UsageError(`Invalid max latency "${options.maxLatency}". Use a number of milliseconds`);
    }
    options.maxLatency = Number(options.maxLatency);
  }

  if (options.minUptime !== null) {
    if (!/^\d+(?:\.\d+)?$/.test(options.minUptime)) {
      throw new UsageError(`Invalid min uptime "${options.minUptime}". Use a number between 0 and 100`);
    }
    options.minUptime = Number(options.minUptime);
    if (options.minUptime < 0 || options.minUptime > 100) {
      throw new UsageError(`Invalid min uptime "${options.minUptime}". Use a number between 0 and 100`);
    }
  }

  if (options.url !== null && !/^https?:\/\//i.test(options.url)) {
    throw new UsageError(`Invalid url "${options.url}". Must start with http:// or https://`);
  }

  return options;
}

function csvCell(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function toCsv(proxies) {
  const keys = proxies.length > 0 ? Object.keys(proxies[0]) : [];
  const columns = STANDARD_COLUMNS.filter((c) => keys.length === 0 || keys.includes(c));
  for (const key of keys) {
    if (!columns.includes(key)) columns.push(key);
  }
  const lines = [columns.join(',')];
  for (const p of proxies) {
    lines.push(columns.map((c) => csvCell(p[c])).join(','));
  }
  return `${lines.join('\n')}\n`;
}

async function main(argv, io) {
  const args = argv || [];
  const out = (io && io.stdout) || process.stdout;
  const err = (io && io.stderr) || process.stderr;

  if (args.includes('-h') || args.includes('--help')) {
    out.write(HELP);
    return 0;
  }
  if (args.includes('-v') || args.includes('--version')) {
    out.write(`${pkg.version}\n`);
    return 0;
  }

  let options;
  try {
    options = parseArgs(args);
  } catch (exc) {
    if (exc instanceof UsageError) {
      err.write(`freeproxylist: ${exc.message}\nRun "freeproxylist --help" for usage.\n`);
      return 2;
    }
    throw exc;
  }

  try {
    const proxies = await fetchProxies(options);
    if (options.json) {
      out.write(`${JSON.stringify(proxies, null, 2)}\n`);
    } else if (options.csv) {
      out.write(toCsv(proxies));
    } else if (proxies.length > 0) {
      out.write(`${proxies.map((p) => `${p.ip}:${p.port}`).join('\n')}\n`);
    }
    if (proxies.length === 0) {
      err.write('freeproxylist: no proxies matched your filters.\n');
    }
    return 0;
  } catch (exc) {
    if (exc instanceof FreeProxyListError) {
      err.write(`freeproxylist: ${exc.message}\n`);
      return 1;
    }
    err.write(`freeproxylist: ${(exc && exc.message) || String(exc)}\n`);
    return 1;
  }
}

module.exports = { main, parseArgs, UsageError };
