export type Feed =
  | 'free-proxy-list'
  | 'us-proxy'
  | 'uk-proxy'
  | 'ssl-proxy'
  | 'google-proxy'
  | 'anonymous-proxy'
  | 'socks-proxy';

export interface Proxy {
  ip: string;
  port: number;
  protocol: string;
  country: string | null;
  anonymity: string | null;
  https?: boolean;
  google?: boolean;
  latencyMs: number | null;
  uptimePct: number | null;
  score: number | null;
  lastChecked: string | null;
}

export interface FetchOptions {
  /** Feed to read. Defaults to "free-proxy-list". */
  feed?: Feed;
  /** Custom API URL: site root, /api base, or a full feed .json URL. */
  url?: string;
  /** Maximum number of proxies to return. Omit for all rows in the feed. */
  limit?: number;
  /** Protocol filter: http, https, socks4 or socks5. "https" matches HTTPS-capable proxies. */
  protocol?: string;
  /** ISO 3166-1 alpha-2 country code, e.g. "de" or "US". */
  country?: string;
  /** Anonymity filter: elite, anonymous or transparent. */
  anonymity?: string;
  /** Only proxies that passed an HTTPS (CONNECT) check (HTTP feeds only). */
  https?: boolean;
  /** Only proxies that passed a google.com check (HTTP feeds only). */
  google?: boolean;
  /** Maximum latency in milliseconds; rows without a latency measurement are excluded. */
  maxLatency?: number;
  /** Minimum uptime percentage (0-100); rows without an uptime measurement are excluded. */
  minUptime?: number;
  /** Sort field. Defaults to "score". */
  sort?: 'score' | 'latency' | 'uptime' | 'checked';
  /** Request timeout in milliseconds. Defaults to 20000. */
  timeoutMs?: number;
  /** Custom fetch implementation, mainly for tests. */
  fetch?: typeof fetch;
}

export class FreeProxyListError extends Error {
  /** HTTP status code, or 0 for network, timeout, parse and argument errors. */
  status: number;
  url: string;
  constructor(message: string, options?: { status?: number; url?: string });
}

export const FEEDS: readonly Feed[];
export const DEFAULT_FEED: Feed;
export const DEFAULT_BASE_URL: string;

export function fetchProxies(options?: FetchOptions): Promise<Proxy[]>;
export function fetchProxyLines(options?: FetchOptions): Promise<string[]>;
export function fetchProxyUrls(options?: FetchOptions): Promise<string[]>;
