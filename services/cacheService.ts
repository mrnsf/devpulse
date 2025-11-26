import { Category, NewsResponse } from '../types';

const CACHE_KEY = 'devpulse_news_cache_v4'; // New cache key to clear old data

// Category-aware cache durations (in milliseconds)
// Different categories have different update frequencies
const CACHE_DURATIONS: Record<string, number> = {
  // Fast-updating categories (social/news sources)
  'Models': 5 * 60 * 1000,      // 5 minutes - model discussions move fast
  'Tools': 10 * 60 * 1000,      // 10 minutes
  'Business': 10 * 60 * 1000,   // 10 minutes - industry news

  // Medium-updating categories
  'Security': 15 * 60 * 1000,   // 15 minutes
  'Research': 30 * 60 * 1000,   // 30 minutes - papers update less often
  '2025': 30 * 60 * 1000,       // 30 minutes - curated top stories

  // Slow-updating categories (benchmark data changes infrequently)
  'Benchmarks': 60 * 60 * 1000, // 60 minutes - benchmark runs are expensive

  // Default
  'default': 5 * 60 * 1000      // 5 minutes default
};

// Get cache duration for a category
const getCacheDuration = (category: Category): number => {
  return CACHE_DURATIONS[category as string] || CACHE_DURATIONS.default;
};

// Clear old cache versions on module load
try {
  localStorage.removeItem('devpulse_news_cache');
  localStorage.removeItem('devpulse_news_cache_v3');
} catch (e) {
  // ignore
}

interface CacheData {
  [category: string]: {
    data: NewsResponse;
    timestamp: number;
  };
}

const getCache = (): CacheData => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : {};
  } catch {
    return {};
  }
};

const saveCache = (cache: CacheData): void => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (e) {
    console.warn('Failed to save cache to localStorage:', e);
  }
};

export const cacheService = {
  get(category: Category): NewsResponse | null {
    const cache = getCache();
    const entry = cache[category];
    if (!entry) return null;

    const duration = getCacheDuration(category);
    const isExpired = Date.now() - entry.timestamp > duration;
    if (isExpired) return null;

    return entry.data;
  },

  set(category: Category, data: NewsResponse): void {
    const cache = getCache();
    cache[category] = {
      data,
      timestamp: Date.now()
    };
    saveCache(cache);
  },

  isValid(category: Category): boolean {
    const cache = getCache();
    const entry = cache[category];
    if (!entry) return false;
    const duration = getCacheDuration(category);
    return Date.now() - entry.timestamp < duration;
  },

  // Get the cache duration for a category (for display purposes)
  getCacheDuration(category: Category): number {
    return getCacheDuration(category);
  },

  // Get remaining cache time in milliseconds
  getRemainingTime(category: Category): number {
    const cache = getCache();
    const entry = cache[category];
    if (!entry) return 0;
    const duration = getCacheDuration(category);
    const elapsed = Date.now() - entry.timestamp;
    return Math.max(0, duration - elapsed);
  },

  getTimestamp(category: Category): number | null {
    const cache = getCache();
    const entry = cache[category];
    return entry ? entry.timestamp : null;
  },

  clear(): void {
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch (e) {
      console.warn('Failed to clear cache:', e);
    }
  },

  clearCategory(category: Category): void {
    const cache = getCache();
    delete cache[category];
    saveCache(cache);
  }
};
