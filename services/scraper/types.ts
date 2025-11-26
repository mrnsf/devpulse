// Scraping system types

export type SourceType = 'api' | 'rss' | 'html' | 'json';
export type SourcePriority = 'high' | 'medium' | 'low';
export type ContentType = 'paper' | 'repo' | 'news' | 'discussion' | 'release' | 'announcement' | 'benchmark';

export interface SourceConfig {
  id: string;
  name: string;
  type: SourceType;
  url: string;
  priority: SourcePriority;
  categories: string[];          // Which app categories this feeds into
  contentType: ContentType;
  refreshInterval: number;       // Minutes between fetches
  rateLimit?: {
    requests: number;
    perSeconds: number;
  };
  parser: string;                // Parser function name to use
  transform?: {                  // Field mappings
    title: string;
    date: string;
    url: string;
    summary?: string;
    author?: string;
    score?: string;
    tags?: string;
  };
  filters?: {
    keywords?: string[];         // Must contain one of these
    excludeKeywords?: string[];  // Must not contain these
    minScore?: number;           // Minimum engagement score
    maxAge?: number;             // Max age in hours
  };
  enabled: boolean;
}

export interface ScrapedItem {
  sourceId: string;
  sourceName: string;
  contentType: ContentType;
  title: string;
  url: string;
  date: Date;
  summary: string;
  author?: string;
  score: number;
  commentsCount?: number;        // Comments for Reddit/HN
  tags: string[];
  raw?: any;                     // Original data for debugging
  imageUrl?: string;             // Preview image/chart for benchmarks
  chartData?: {                  // For benchmark visualizations
    type: 'bar' | 'line' | 'table';
    headers?: string[];
    rows?: (string | number)[][];
    data?: any;
  };
  isBenchmark?: boolean;         // Flag for special rendering
  isError?: boolean;             // Flag for error state (data fetch failed)
}

// Source freshness tracking for per-source data age visibility
export type FreshnessStatus = 'fresh' | 'stale' | 'error';

export interface SourceFreshness {
  sourceId: string;
  sourceName: string;
  lastFetched: Date | null;
  ageMinutes: number;
  status: FreshnessStatus;
}

export interface ScrapeResult {
  sourceId: string;
  success: boolean;
  items: ScrapedItem[];
  error?: string;
  fetchedAt: Date;
  duration: number;              // Milliseconds
}

export interface ScraperState {
  sources: Map<string, {
    lastFetch: Date | null;
    lastSuccess: boolean;
    consecutiveFailures: number;
    totalItems: number;
  }>;
  isRunning: boolean;
  lastFullRun: Date | null;
}
