'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { execFile } = require('node:child_process');
const {
  FEEDS,
  FreeProxyListError,
  fetchProxies,
  fetchProxyLines,
  fetchProxyUrls,
} = require('../lib/index');
const { parseArgs } = require('../lib/cli');

const BIN = path.join(__dirname, '..', 'bin', 'freeproxylist.js');

function samplePayload() {
  return {
    feed: 'free-proxy-list',
    source: 'https://free-proxy-list.net/',
    api: 'https://free-proxy-list.net/api/free-proxy-list.txt',
    updatedAt: '2026-12-28T02:28:03Z',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    count: 4,
    proxies: [
      {
        ip: '1.1.1.1',
        port: 80,
        protocol: 'http',
        country: 'US',
        anonymity: 'elite',
        https: true,
        google: true,
        latencyMs: 120,
        uptimePct: 95,
        score: 88,
        lastChecked: '2026-12-28T02:20:00Z',
      },
      {
        ip: '2.2.2.2',
        port: 1080,
        protocol: 'socks5',
        country: 'DE',
        anonymity: 'elite',
        https: false,
        google: false,
        latencyMs: 50,
        uptimePct: 80,
        score: 70,
        lastChecked: '2026-12-28T02:25:00Z',
      },
      {
        ip: '3.3.3.3',
        port: 3128,
        protocol: 'http',
        country: 'DE',
        anonymity: 'transparent',
        https: false,
        google: true,
        latencyMs: null,
        uptimePct: null,
        score: null,
        lastChecked: '2026-12-28T01:00:00Z',
      },
      {
        ip: '4.4.4.4',
        port: 8080,
        protocol: 'socks4',
        country: 'US',
        anonymity: 'elite',
        https: false,
        google: false,
        latencyMs: 300,
        uptimePct: 99,
        score: 60,
        lastChecked: '2026-12-28T02:15:00Z',
      },
    ],
  };
}

function socksPayload() {
  return {
    feed: 'socks-proxy',
    count: 2,
    proxies: [
      {
        ip: '5.5.5.5',
        port: 1080,
        protocol: 'socks5',
        country: 'DE',
        anonymity: 'elite',
        latencyMs: 100,
        uptimePct: 50,
        score: 40,
        lastChecked: '2026-12-28T02:10:00Z',
      },
      {
        ip: '6.6.6.6',
        port: 1080,
        protocol: 'socks4',
        country: 'US',
        anonymity: 'elite',
        latencyMs: null,
        uptimePct: null,
        score: null,
        lastChecked: '2026-12-28T02:00:00Z',
      },
    ],
  };
}

function mockFetch(payload, opts = {}) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init });
    if (opts.error) throw opts.error;
    return {
      ok: opts.status ? opts.status >= 200 && opts.status < 300 : true,
      status: opts.status || 200,
      statusText: opts.statusText || 'OK',
      json: async () => payload,
    };
  };
  fn.calls = calls;
  return fn;
}

test('FEEDS lists the seven feeds', () => {
  assert.deepEqual([...FEEDS], [
    'free-proxy-list',
    'us-proxy',
    'uk-proxy',
    'ssl-proxy',
    'google-proxy',
    'anonymous-proxy',
    'socks-proxy',
  ]);
});

test('fetchProxies sorts by score descending with missing values last', async () => {
  const fetch = mockFetch(samplePayload());
  const rows = await fetchProxies({ fetch });
  assert.deepEqual(rows.map((p) => p.ip), ['1.1.1.1', '2.2.2.2', '4.4.4.4', '3.3.3.3']);
  assert.equal(fetch.calls.length, 1);
  assert.equal(fetch.calls[0].url, 'https://free-proxy-list.net/api/free-proxy-list.json');
  assert.match(fetch.calls[0].init.headers['user-agent'], /freeproxylist-cli/);
});

test('filters work on protocol, https, country, anonymity, google, latency and uptime', async () => {
  const fetch = mockFetch(samplePayload());
  assert.deepEqual(
    (await fetchProxies({ fetch, protocol: 'socks5', country: 'de' })).map((p) => p.ip),
    ['2.2.2.2']
  );
  assert.deepEqual((await fetchProxies({ fetch, protocol: 'https' })).map((p) => p.ip), ['1.1.1.1']);
  assert.deepEqual((await fetchProxies({ fetch, https: true })).map((p) => p.ip), ['1.1.1.1']);
  assert.deepEqual((await fetchProxies({ fetch, google: true })).map((p) => p.ip), ['1.1.1.1', '3.3.3.3']);
  assert.deepEqual(
    (await fetchProxies({ fetch, anonymity: 'transparent' })).map((p) => p.ip),
    ['3.3.3.3']
  );
  assert.deepEqual(
    (await fetchProxies({ fetch, maxLatency: 150 })).map((p) => p.ip),
    ['1.1.1.1', '2.2.2.2']
  );
  assert.deepEqual(
    (await fetchProxies({ fetch, minUptime: 90 })).map((p) => p.ip),
    ['1.1.1.1', '4.4.4.4']
  );
});

test('sort options and limit', async () => {
  const fetch = mockFetch(samplePayload());
  assert.deepEqual(
    (await fetchProxies({ fetch, sort: 'latency' })).map((p) => p.ip),
    ['2.2.2.2', '1.1.1.1', '4.4.4.4', '3.3.3.3']
  );
  assert.deepEqual(
    (await fetchProxies({ fetch, sort: 'uptime' })).map((p) => p.ip),
    ['4.4.4.4', '1.1.1.1', '2.2.2.2', '3.3.3.3']
  );
  assert.deepEqual(
    (await fetchProxies({ fetch, sort: 'checked' })).map((p) => p.ip),
    ['2.2.2.2', '1.1.1.1', '4.4.4.4', '3.3.3.3']
  );
  assert.deepEqual(
    (await fetchProxies({ fetch, limit: 2 })).map((p) => p.ip),
    ['1.1.1.1', '2.2.2.2']
  );
});

test('fetchProxyLines and fetchProxyUrls format output', async () => {
  const fetch = mockFetch(samplePayload());
  assert.deepEqual(await fetchProxyLines({ fetch, limit: 2 }), ['1.1.1.1:80', '2.2.2.2:1080']);
  assert.deepEqual(await fetchProxyUrls({ fetch, limit: 2 }), [
    'http://1.1.1.1:80',
    'socks5://2.2.2.2:1080',
  ]);
});

test('url resolution supports site root, /api base and full feed URL', async () => {
  const fetch = mockFetch(samplePayload());
  await fetchProxies({ fetch, url: 'https://example.test' });
  assert.equal(fetch.calls[0].url, 'https://example.test/api/free-proxy-list.json');
  await fetchProxies({ fetch, url: 'https://example.test/api', feed: 'us-proxy' });
  assert.equal(fetch.calls[1].url, 'https://example.test/api/us-proxy.json');
  await fetchProxies({ fetch, url: 'https://example.test/proxies/socks-proxy.json' });
  assert.equal(fetch.calls[2].url, 'https://example.test/proxies/socks-proxy.json');
});

test('errors carry status and url', async () => {
  await assert.rejects(fetchProxies({ fetch: mockFetch(null, { status: 502 }) }), (err) => {
    assert.ok(err instanceof FreeProxyListError);
    assert.equal(err.status, 502);
    assert.equal(err.url, 'https://free-proxy-list.net/api/free-proxy-list.json');
    return true;
  });
  await assert.rejects(
    fetchProxies({ fetch: mockFetch(null, { error: new Error('dns failure') }) }),
    (err) => {
      assert.ok(err instanceof FreeProxyListError);
      assert.equal(err.status, 0);
      return true;
    }
  );
  await assert.rejects(fetchProxies({ fetch: mockFetch({ proxies: 'nope' }) }), (err) => {
    assert.ok(err instanceof FreeProxyListError);
    return true;
  });
  await assert.rejects(fetchProxies({ feed: 'nope', fetch: mockFetch(samplePayload()) }), (err) => {
    assert.ok(err instanceof FreeProxyListError);
    assert.equal(err.status, 0);
    return true;
  });
});

test('parseArgs handles inline values and rejects bad input', () => {
  const args = parseArgs(['-p', 'SOCKS5', '--country=de', '-n', '5', '--json', '--max-latency', '500']);
  assert.equal(args.protocol, 'socks5');
  assert.equal(args.country, 'DE');
  assert.equal(args.limit, 5);
  assert.equal(args.json, true);
  assert.equal(args.maxLatency, 500);
  assert.throws(() => parseArgs(['--json', '--csv']));
  assert.throws(() => parseArgs(['--sort', 'best']));
  assert.throws(() => parseArgs(['--limit', '0']));
  assert.throws(() => parseArgs(['--https=1']));
  assert.throws(() => parseArgs(['--unknown']));
  assert.throws(() => parseArgs(['extra']));
  assert.throws(() => parseArgs(['--country', 'usa']));
});

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      if (req.url === '/api/free-proxy-list.json') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(samplePayload()));
      } else if (req.url === '/api/socks-proxy.json') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(socksPayload()));
      } else if (req.url === '/api/broken.json') {
        res.writeHead(500, { 'content-type': 'text/plain' });
        res.end('boom');
      } else {
        res.writeHead(404);
        res.end('not found');
      }
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function closeServer(server) {
  return new Promise((resolve) => server.close(resolve));
}

function runCli(args) {
  const env = { ...process.env };
  delete env.HTTP_PROXY;
  delete env.HTTPS_PROXY;
  delete env.NODE_USE_ENV_PROXY;
  return new Promise((resolve) => {
    execFile(process.execPath, [BIN, ...args], { encoding: 'utf8', env }, (error, stdout, stderr) => {
      const status = error && typeof error.code === 'number' ? error.code : 0;
      resolve({ status, stdout, stderr });
    });
  });
}

test('CLI prints top proxy lines sorted by score and applies filters', async () => {
  const server = await startServer();
  const url = `http://127.0.0.1:${server.address().port}/api`;
  try {
    const result = await runCli(['--url', url]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.1.1.1:80\n2.2.2.2:1080\n4.4.4.4:8080\n3.3.3.3:3128\n');
    assert.equal(result.stderr, '');

    const filtered = await runCli(['--url', url, '-p', 'socks5', '-c', 'de', '-n', '1']);
    assert.equal(filtered.status, 0);
    assert.equal(filtered.stdout, '2.2.2.2:1080\n');

    const empty = await runCli(['--url', url, '-c', 'fr']);
    assert.equal(empty.status, 0);
    assert.equal(empty.stdout, '');
    assert.match(empty.stderr, /no proxies matched/i);
  } finally {
    await closeServer(server);
  }
});

test('CLI prints JSON and CSV', async () => {
  const server = await startServer();
  const url = `http://127.0.0.1:${server.address().port}/api`;
  try {
    const jsonResult = await runCli(['--url', url, '--json', '-n', '1']);
    assert.equal(jsonResult.status, 0);
    const parsed = JSON.parse(jsonResult.stdout);
    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].ip, '1.1.1.1');
    assert.equal(parsed[0].score, 88);

    const csvResult = await runCli(['--url', url, '--csv', '-n', '1']);
    assert.equal(csvResult.status, 0);
    const csvLines = csvResult.stdout.trim().split('\n');
    assert.equal(
      csvLines[0],
      'ip,port,protocol,country,anonymity,https,google,latencyMs,uptimePct,score,lastChecked'
    );
    assert.equal(csvLines[1], '1.1.1.1,80,http,US,elite,true,true,120,95,88,2026-12-28T02:20:00Z');

    const socksResult = await runCli(['--url', `${url}/socks-proxy.json`, '--csv']);
    assert.equal(socksResult.status, 0);
    const socksLines = socksResult.stdout.trim().split('\n');
    assert.equal(socksLines[0], 'ip,port,protocol,country,anonymity,latencyMs,uptimePct,score,lastChecked');
    assert.equal(socksLines[1], '5.5.5.5,1080,socks5,DE,elite,100,50,40,2026-12-28T02:10:00Z');
    assert.equal(socksLines[2], '6.6.6.6,1080,socks4,US,elite,,,,2026-12-28T02:00:00Z');
  } finally {
    await closeServer(server);
  }
});

test('CLI exits 2 on invalid arguments and 0 on help/version', async () => {
  const help = await runCli(['--help']);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /^freeproxylist 1\.0\.0/);

  const version = await runCli(['--version']);
  assert.equal(version.status, 0);
  assert.equal(version.stdout.trim(), '1.0.0');

  const badProtocol = await runCli(['-p', 'ftp']);
  assert.equal(badProtocol.status, 2);
  assert.match(badProtocol.stderr, /Invalid protocol/);

  assert.equal((await runCli(['--json', '--csv'])).status, 2);
  assert.equal((await runCli(['--nope'])).status, 2);
  assert.equal((await runCli(['-n', '0'])).status, 2);
});

test('CLI exits 1 on download failure', async () => {
  const server = await startServer();
  const port = server.address().port;
  try {
    const result = await runCli(['--url', `http://127.0.0.1:${port}/api/broken.json`]);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /HTTP 500/);
  } finally {
    await closeServer(server);
  }
});
