// Main scraper orchestration
import { SourceConfig, ScrapedItem, ScrapeResult, ScraperState, SourceFreshness, FreshnessStatus } from './types';
import { SOURCES, getSourcesForCategory, getEnabledSources } from './sources';
import { getParser } from './parsers';
import { NewsItem, Category, NewsResponse } from '../../types';

// Scraper state
const state: ScraperState = {
  sources: new Map(),
  isRunning: false,
  lastFullRun: null
};

// Initialize state for all sources
const initializeState = () => {
  SOURCES.forEach(source => {
    if (!state.sources.has(source.id)) {
      state.sources.set(source.id, {
        lastFetch: null,
        lastSuccess: true,
        consecutiveFailures: 0,
        totalItems: 0
      });
    }
  });
};

// Check if source needs refresh
const needsRefresh = (source: SourceConfig): boolean => {
  const sourceState = state.sources.get(source.id);
  if (!sourceState?.lastFetch) return true;

  const elapsed = Date.now() - sourceState.lastFetch.getTime();
  const intervalMs = source.refreshInterval * 60 * 1000;

  // Back off on consecutive failures
  const backoffMultiplier = Math.min(sourceState.consecutiveFailures + 1, 5);

  return elapsed >= intervalMs * backoffMultiplier;
};

// Calculate freshness status for a source
const calculateFreshnessStatus = (source: SourceConfig): FreshnessStatus => {
  const sourceState = state.sources.get(source.id);
  if (!sourceState?.lastFetch) return 'error';
  if (!sourceState.lastSuccess) return 'error';

  const ageMinutes = Math.floor((Date.now() - sourceState.lastFetch.getTime()) / 60000);

  // Fresh if within 2x the refresh interval
  if (ageMinutes <= source.refreshInterval * 2) return 'fresh';
  // Stale if within 5x the refresh interval
  if (ageMinutes <= source.refreshInterval * 5) return 'stale';
  // Error if way too old
  return 'error';
};

// Get freshness data for sources
const getSourceFreshness = (sources: SourceConfig[]): SourceFreshness[] => {
  return sources.map(source => {
    const sourceState = state.sources.get(source.id);
    const lastFetched = sourceState?.lastFetch || null;
    const ageMinutes = lastFetched
      ? Math.floor((Date.now() - lastFetched.getTime()) / 60000)
      : 999;

    return {
      sourceId: source.id,
      sourceName: source.name,
      lastFetched,
      ageMinutes,
      status: calculateFreshnessStatus(source)
    };
  });
};

// Scrape a single source
const scrapeSource = async (source: SourceConfig): Promise<ScrapeResult> => {
  const startTime = Date.now();
  const sourceState = state.sources.get(source.id)!;

  console.log(`[Scraper] Fetching ${source.name}...`);

  try {
    const parser = getParser(source.parser);
    const items = await parser(source);

    // Update state
    sourceState.lastFetch = new Date();
    sourceState.lastSuccess = true;
    sourceState.consecutiveFailures = 0;
    sourceState.totalItems = items.length;

    console.log(`[Scraper] ${source.name}: ${items.length} items in ${Date.now() - startTime}ms`);

    return {
      sourceId: source.id,
      success: true,
      items,
      fetchedAt: new Date(),
      duration: Date.now() - startTime
    };
  } catch (error) {
    // Update state on failure
    sourceState.lastFetch = new Date();
    sourceState.lastSuccess = false;
    sourceState.consecutiveFailures++;

    console.error(`[Scraper] ${source.name} failed:`, error);

    return {
      sourceId: source.id,
      success: false,
      items: [],
      error: (error as Error).message,
      fetchedAt: new Date(),
      duration: Date.now() - startTime
    };
  }
};

// Source icon mapping
const sourceIconMap: Record<string, string> = {
  'huggingface-papers': '/logos/huggingface.svg',
  'github-ai-trending': '/logos/github.svg',
  'reddit-machinelearning': '/logos/machinelearning.svg',
  'reddit-localllama': '/logos/reddit.svg',
  'reddit-artificial': '/logos/reddit.svg',
  'reddit-singularity': '/logos/reddit.svg',
  'reddit-openai': '/logos/openai.svg',
  'reddit-claudeai': '/logos/anthropic.svg',
  'reddit-stablediffusion': '/logos/stablediffusion.svg',
  'arxiv-cs-ai': '/logos/arxiv.svg',
  'arxiv-cs-lg': '/logos/arxiv.svg',
  'arxiv-cs-cl': '/logos/arxiv.svg',
  'techcrunch-ai': '/logos/techcrunch.svg',
  'venturebeat-ai': '/logos/venturebeat.svg',
  'theregister-ai': '/logos/theregister.svg',
  'schneier-security': '/logos/schneier.svg',
  'hackernews-ai': '/logos/hackernews.svg',
  'openai-blog': '/logos/openai.svg',
  'anthropic-news': '/logos/anthropic.svg',
  'github-blog': '/logos/github.svg',
  'huggingface-blog': '/logos/huggingface.svg',
  // Government sources
  'nist-ai': '/logos/nist.svg',
  'cisa-alerts': '/logos/cisa.svg',
  'whitehouse-ai': '/logos/whitehouse.svg',
  'eu-ai-act': '/logos/eu.svg',
  'oecd-ai': '/logos/oecd.svg',
  // Benchmark sources
  'lmsys-arena': '/logos/lmsys.svg',
  'open-llm-leaderboard': '/logos/openllm.svg',
  'artificial-analysis': '/logos/artificialanalysis.svg',
};

// Convert ScrapedItem to NewsItem
const toNewsItem = (item: ScrapedItem, index: number): NewsItem => {
  const sourceTypeMap: Record<string, NewsItem['sourceType']> = {
    paper: 'PAPER',
    repo: 'GITHUB',
    news: 'NEWS',
    discussion: 'NEWS',
    release: 'STARTUP',
    announcement: 'NEWS',
    benchmark: 'BENCHMARK'
  };

  // Estimate read time (words per minute ~200, assume avg 5 chars per word)
  const wordCount = (item.summary?.length || 0) / 5;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  return {
    id: `${item.sourceId}-${index}-${Date.now()}`,
    headline: item.title,
    date: item.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    summary: item.summary || 'Click to read more',
    details: item.summary || '',
    background: item.author ? `By ${item.author} via ${item.sourceName}` : `Via ${item.sourceName}`,
    impact: `Score: ${item.score.toLocaleString()} | Source: ${item.sourceName}`,
    tags: item.tags.slice(0, 4),
    sourceType: sourceTypeMap[item.contentType] || 'NEWS',
    upvotes: item.score,
    link: item.url,
    // New fields
    author: item.author,
    sourceName: item.sourceName,
    sourceIcon: sourceIconMap[item.sourceId] || '/logos/hackernews.svg',
    commentsCount: item.commentsCount,
    readTime,
    // Benchmark-specific fields
    imageUrl: item.imageUrl,
    chartData: item.chartData,
    isBenchmark: item.isBenchmark || item.contentType === 'benchmark'
  };
};

// Main scrape function for a category
export const scrapeCategory = async (category: Category): Promise<NewsResponse> => {
  initializeState();

  const categoryStr = category as string;
  const sources = getSourcesForCategory(categoryStr);

  console.log(`[Scraper] ========== Scraping ${category} (${sources.length} sources) ==========`);

  // Filter sources that need refresh
  let sourcesToFetch = sources.filter(s => needsRefresh(s));

  // If nothing needs refresh, force refresh the oldest-fetched sources for this category
  // This ensures category switching always shows fresh, category-specific content
  if (sourcesToFetch.length === 0) {
    // Sort by last fetch time (oldest first) to ensure we rotate through sources
    const sortedByLastFetch = [...sources].sort((a, b) => {
      const aState = state.sources.get(a.id);
      const bState = state.sources.get(b.id);
      const aTime = aState?.lastFetch?.getTime() || 0;
      const bTime = bState?.lastFetch?.getTime() || 0;
      return aTime - bTime; // Oldest first
    });

    // Always refresh at least 2-3 sources to ensure fresh content
    sourcesToFetch = sortedByLastFetch.slice(0, Math.min(3, sources.length));

    console.log(`[Scraper] Force refreshing ${sourcesToFetch.length} oldest sources for ${category}`);
  }

  // Scrape all sources in parallel
  const results = await Promise.allSettled(
    sourcesToFetch.map(source => scrapeSource(source))
  );

  // Collect all items
  let allItems: ScrapedItem[] = [];

  results.forEach((result, i) => {
    if (result.status === 'fulfilled' && result.value.success) {
      allItems.push(...result.value.items);
    } else {
      console.warn(`[Scraper] Source ${sourcesToFetch[i]?.name} failed`);
    }
  });

  // Deduplicate by title (first 50 chars)
  const seen = new Set<string>();
  const uniqueItems = allItems.filter(item => {
    const key = item.title.toLowerCase().substring(0, 50);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Sort by score (engagement) and recency
  const sortedItems = uniqueItems.sort((a, b) => {
    // Prioritize recent items with high scores
    const scoreWeight = 0.7;
    const recencyWeight = 0.3;

    const aRecency = (Date.now() - a.date.getTime()) / (1000 * 60 * 60); // Hours old
    const bRecency = (Date.now() - b.date.getTime()) / (1000 * 60 * 60);

    const aScore = (a.score * scoreWeight) - (aRecency * recencyWeight * 10);
    const bScore = (b.score * scoreWeight) - (bRecency * recencyWeight * 10);

    return bScore - aScore;
  });

  // Convert to NewsItems (increased from 40 to 50)
  const newsItems = sortedItems.slice(0, 50).map((item, i) => toNewsItem(item, i));

  console.log(`[Scraper] ========== Returning ${newsItems.length} items for ${category} ==========`);

  state.lastFullRun = new Date();

  // Calculate freshness for all sources in this category
  const freshness = getSourceFreshness(sources);

  // Find oldest and newest sources
  const sortedFreshness = [...freshness].sort((a, b) => b.ageMinutes - a.ageMinutes);
  const oldestSource = sortedFreshness[0]?.sourceName;
  const newestSource = sortedFreshness[sortedFreshness.length - 1]?.sourceName;

  return {
    items: newsItems,
    sources: newsItems.map(item => ({
      uri: item.link || '#',
      title: item.headline.substring(0, 50)
    })),
    freshness,
    oldestSource,
    newestSource
  };
};

// Get scraper status
export const getScraperStatus = () => {
  const sourceStatuses: Record<string, any> = {};

  state.sources.forEach((status, id) => {
    sourceStatuses[id] = {
      lastFetch: status.lastFetch?.toISOString(),
      success: status.lastSuccess,
      failures: status.consecutiveFailures,
      items: status.totalItems
    };
  });

  return {
    isRunning: state.isRunning,
    lastFullRun: state.lastFullRun?.toISOString(),
    sources: sourceStatuses,
    enabledCount: getEnabledSources().length,
    totalSources: SOURCES.length
  };
};

// Force refresh all sources for a category (soft refresh - oldest sources)
export const forceRefreshCategory = async (category: Category): Promise<NewsResponse> => {
  // Clear state to force refresh
  const sources = getSourcesForCategory(category as string);
  sources.forEach(source => {
    const sourceState = state.sources.get(source.id);
    if (sourceState) {
      sourceState.lastFetch = null;
    }
  });

  return scrapeCategory(category);
};

// HARD refresh - truly refresh ALL sources for a category, resetting backoff
export const forceRefreshAll = async (category: Category): Promise<NewsResponse> => {
  initializeState();

  const categoryStr = category as string;
  const sources = getSourcesForCategory(categoryStr);

  console.log(`[Scraper] ========== HARD REFRESH: ${category} (${sources.length} sources) ==========`);

  // Reset ALL source states - force fresh fetch and reset backoff
  sources.forEach(source => {
    const sourceState = state.sources.get(source.id);
    if (sourceState) {
      sourceState.lastFetch = null;
      sourceState.consecutiveFailures = 0; // Reset backoff
    }
  });

  // Scrape ALL sources in parallel (not just the ones that "need" refresh)
  const results = await Promise.allSettled(
    sources.map(source => scrapeSource(source))
  );

  // Collect all items
  let allItems: ScrapedItem[] = [];

  results.forEach((result, i) => {
    if (result.status === 'fulfilled' && result.value.success) {
      allItems.push(...result.value.items);
    } else {
      console.warn(`[Scraper] Source ${sources[i]?.name} failed during hard refresh`);
    }
  });

  // Deduplicate by title (first 50 chars)
  const seen = new Set<string>();
  const uniqueItems = allItems.filter(item => {
    const key = item.title.toLowerCase().substring(0, 50);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Sort by score (engagement) and recency
  const sortedItems = uniqueItems.sort((a, b) => {
    const scoreWeight = 0.7;
    const recencyWeight = 0.3;
    const aRecency = (Date.now() - a.date.getTime()) / (1000 * 60 * 60);
    const bRecency = (Date.now() - b.date.getTime()) / (1000 * 60 * 60);
    const aScore = (a.score * scoreWeight) - (aRecency * recencyWeight * 10);
    const bScore = (b.score * scoreWeight) - (bRecency * recencyWeight * 10);
    return bScore - aScore;
  });

  const newsItems = sortedItems.slice(0, 50).map((item, i) => toNewsItem(item, i));

  console.log(`[Scraper] ========== HARD REFRESH Complete: ${newsItems.length} items ==========`);

  state.lastFullRun = new Date();

  // Calculate freshness for all sources
  const freshness = getSourceFreshness(sources);
  const sortedFreshness = [...freshness].sort((a, b) => b.ageMinutes - a.ageMinutes);
  const oldestSource = sortedFreshness[0]?.sourceName;
  const newestSource = sortedFreshness[sortedFreshness.length - 1]?.sourceName;

  return {
    items: newsItems,
    sources: newsItems.map(item => ({
      uri: item.link || '#',
      title: item.headline.substring(0, 50)
    })),
    freshness,
    oldestSource,
    newestSource
  };
};
