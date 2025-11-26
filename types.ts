
export enum Category {
  MODELS = 'Models',
  TOOLS = 'Tools',
  RESEARCH = 'Research',
  BUSINESS = 'Business',
  SECURITY = 'Security',
  BENCHMARKS = 'Benchmarks',
  TOP_2025 = '2025'
}

export interface NewsItem {
  id: string;
  headline: string;
  summary: string;
  impact: string;
  details: string; // Long form content for the modal
  background: string; // Sequential history/past news
  tags: string[];
  sourceType?: 'HF' | 'GITHUB' | 'PAPER' | 'NEWS' | 'STARTUP' | 'BENCHMARK';
  date: string;
  upvotes: number;
  link?: string; // URL to the original source
  // New fields for enhanced modal
  author?: string;
  sourceName?: string; // e.g., "r/MachineLearning", "TechCrunch"
  sourceIcon?: string; // Logo path
  commentsCount?: number; // For Reddit/HN
  readTime?: number; // Estimated read time in minutes
  // Benchmark-specific fields
  imageUrl?: string; // Preview image/chart
  chartData?: {
    type: 'bar' | 'line' | 'table';
    headers?: string[];
    rows?: (string | number)[][];
    data?: any;
  };
  isBenchmark?: boolean; // Flag for special rendering
  isError?: boolean; // Flag for error state (data fetch failed)
}

// Source freshness tracking
export type FreshnessStatus = 'fresh' | 'stale' | 'error';

export interface SourceFreshness {
  sourceId: string;
  sourceName: string;
  lastFetched: Date | null;
  ageMinutes: number;
  status: FreshnessStatus;
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface NewsResponse {
  items: NewsItem[];
  sources: GroundingSource[];
  freshness?: SourceFreshness[]; // Per-source freshness data
  oldestSource?: string; // Name of oldest source
  newestSource?: string; // Name of freshest source
}

export interface CacheEntry {
  timestamp: number;
  data: NewsResponse;
}

export type NewsCache = Partial<Record<Category, CacheEntry>>;

export type ViewState = 'feed' | 'api-playground';
