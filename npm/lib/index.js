'use strict';

const FEEDS = Object.freeze([
  'free-proxy-list',
  'us-proxy',
  'uk-proxy',
  'ssl-proxy',
  'google-proxy',
  'anonymous-proxy',
  'socks-proxy',
]);

const DEFAULT_FEED = 'free-proxy-list';
const DEFAULT_BASE_URL = 'https://free-proxy-list.net/api';
const DEFAULT_TIMEOUT_MS = 20000;
const USER_AGENT = 'freeproxylist-cli/1.0.0 (+https://free-proxy-list.net/)';
const VALID_SORTS = ['score', 'latency', 'uptime', 'checked'];

class FreeProxyListError extends Error {
  constructor(message, options) {
    const opts = options || {};
    super(message);
    this.name = 'FreeProxyListError';
    this.status = typeof opts.status === 'number' ? opts.status : 0;
    this.url = opts.url || '';
  }
}

function resolveFeedUrl(options) {
  const opts = options || {};
  const feed = opts.feed || DEFAULT_FEED;
  if (!FEEDS.includes(feed)) {
    throw new FreeProxyListError(
      `Unknown feed "${feed}". Supported feeds: ${FEEDS.join(', ')}`,
      { status: 0 }
    );
  }
  const input = String(opts.url || opts.baseUrl || DEFAULT_BASE_URL).trim();
  if (!/^https?:\/\//i.test(input)) {
    throw new FreeProxyListError(
      `Invalid URL "${input}": must start with http:// or https://`,
      { status: 0 }
    );
  }
  if (/\.json(?:$|[?#])/i.test(input)) {
    return { url: input, feed };
  }
  const base = input.replace(/\/+$/, '');
  const url = /\/api$/i.test(base) ? `${base}/${feed}.json` : `${base}/api/${feed}.json`;
  return { url, feed };
}

async function fetchFeed(options) {
  const opts = options || {};
  const { url } = resolveFeedUrl(opts);
  const timeoutMs = opts.timeoutMs == null ? DEFAULT_TIMEOUT_MS : opts.timeoutMs;
  const fetchImpl = opts.fetch || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    throw new FreeProxyListError(
      'No fetch implementation available: freeproxylist requires Node.js 18 or later',
      { status: 0, url }
    );
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let response;
    try {
      response = await fetchImpl(url, {
        headers: {
          'user-agent': USER_AGENT,
          accept: 'application/json',
        },
        signal: controller.signal,
      });
    } catch (err) {
      const reason = err && err.name === 'AbortError'
        ? `request timed out after ${timeoutMs} ms`
        : (err && err.message) || String(err);
      throw new FreeProxyListError(`Failed to download ${url}: ${reason}`, { status: 0, url });
    }
    if (!response.ok) {
      const statusText = response.statusText ? ` ${response.statusText}` : '';
      throw new FreeProxyListError(
        `Failed to download ${url}: HTTP ${response.status}${statusText}`,
        { status: response.status, url }
      );
    }
    let data;
    try {
      data = await response.json();
    } catch (err) {
      const aborted = err && err.name === 'AbortError';
      const reason = aborted ? `request timed out after ${timeoutMs} ms` : (err && err.message) || String(err);
      throw new FreeProxyListError(`Failed to parse JSON from ${url}: ${reason}`, {
        status: aborted ? 0 : response.status,
        url,
      });
    }
    if (!data || !Array.isArray(data.proxies)) {
      throw new FreeProxyListError(`Unexpected response from ${url}: missing "proxies" array`, {
        status: response.status,
        url,
      });
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function applyFilters(proxies, options) {
  const opts = options || {};
  const protocol = opts.protocol ? String(opts.protocol).toLowerCase() : '';
  const country = opts.country ? String(opts.country).toUpperCase() : '';
  const anonymity = opts.anonymity ? String(opts.anonymity).toLowerCase() : '';
  const requireHttps = opts.https === true || protocol === 'https';
  const requireGoogle = opts.google === true;
  const maxLatency = typeof opts.maxLatency === 'number' ? opts.maxLatency : null;
  const minUptime = typeof opts.minUptime === 'number' ? opts.minUptime : null;

  return proxies.filter((p) => {
    if (protocol && protocol !== 'https' && String(p.protocol || '').toLowerCase() !== protocol) {
      return false;
    }
    if (country && String(p.country || '').toUpperCase() !== country) return false;
    if (anonymity && String(p.anonymity || '').toLowerCase() !== anonymity) return false;
    if (requireHttps && p.https !== true) return false;
    if (requireGoogle && p.google !== true) return false;
    if (maxLatency !== null && (typeof p.latencyMs !== 'number' || p.latencyMs > maxLatency)) {
      return false;
    }
    if (minUptime !== null && (typeof p.uptimePct !== 'number' || p.uptimePct < minUptime)) {
      return false;
    }
    return true;
  });
}

function compareNumber(a, b, descending) {
  const aOk = typeof a === 'number' && Number.isFinite(a);
  const bOk = typeof b === 'number' && Number.isFinite(b);
  if (!aOk && !bOk) return 0;
  if (!aOk) return 1;
  if (!bOk) return -1;
  if (a === b) return 0;
  return descending ? b - a : a - b;
}

function compareChecked(a, b) {
  const av = a || '';
  const bv = b || '';
  if (!av && !bv) return 0;
  if (!av) return 1;
  if (!bv) return -1;
  if (av === bv) return 0;
  return av < bv ? 1 : -1;
}

function sortProxies(proxies, sort) {
  const mode = sort || 'score';
  if (!VALID_SORTS.includes(mode)) {
    throw new FreeProxyListError(
      `Unknown sort "${mode}". Supported: ${VALID_SORTS.join(', ')}`,
      { status: 0 }
    );
  }
  const keyed = proxies.map((p, index) => ({ p, index }));
  keyed.sort((x, y) => {
    let c = 0;
    if (mode === 'score') c = compareNumber(x.p.score, y.p.score, true);
    else if (mode === 'latency') c = compareNumber(x.p.latencyMs, y.p.latencyMs, false);
    else if (mode === 'uptime') c = compareNumber(x.p.uptimePct, y.p.uptimePct, true);
    else if (mode === 'checked') c = compareChecked(x.p.lastChecked, y.p.lastChecked);
    return c !== 0 ? c : x.index - y.index;
  });
  return keyed.map((k) => k.p);
}

function selectProxies(data, options) {
  const opts = options || {};
  let rows = applyFilters(data.proxies, opts);
  rows = sortProxies(rows, opts.sort);
  if (opts.limit != null) {
    rows = rows.slice(0, opts.limit);
  }
  return rows;
}

async function fetchProxies(options) {
  const data = await fetchFeed(options);
  return selectProxies(data, options);
}

async function fetchProxyLines(options) {
  const proxies = await fetchProxies(options);
  return proxies.map((p) => `${p.ip}:${p.port}`);
}

async function fetchProxyUrls(options) {
  const proxies = await fetchProxies(options);
  return proxies.map(
    (p) => `${String(p.protocol || 'http').toLowerCase()}://${p.ip}:${p.port}`
  );
}

module.exports = {
  FEEDS,
  DEFAULT_FEED,
  DEFAULT_BASE_URL,
  FreeProxyListError,
  fetchProxies,
  fetchProxyLines,
  fetchProxyUrls,
};
