// Persistent upvote service with localStorage
// Tracks user upvotes and influences source ranking

const STORAGE_KEY = 'devpulse_upvotes';
const SOURCE_BOOST_KEY = 'devpulse_source_boosts';

interface UpvoteData {
  itemId: string;
  sourceId: string;
  timestamp: number;
}

interface SourceBoost {
  sourceId: string;
  totalUpvotes: number;
  recentUpvotes: number; // Last 7 days
  boostMultiplier: number;
}

// In-memory cache
let upvotesCache: Map<string, UpvoteData> = new Map();
let sourceBoostsCache: Map<string, SourceBoost> = new Map();

// Initialize from localStorage
export const initializeUpvotes = (): void => {
  if (typeof window === 'undefined') return;

  try {
    const storedUpvotes = localStorage.getItem(STORAGE_KEY);
    if (storedUpvotes) {
      const parsed = JSON.parse(storedUpvotes) as UpvoteData[];
      upvotesCache = new Map(parsed.map(u => [u.itemId, u]));
    }

    const storedBoosts = localStorage.getItem(SOURCE_BOOST_KEY);
    if (storedBoosts) {
      const parsed = JSON.parse(storedBoosts) as SourceBoost[];
      sourceBoostsCache = new Map(parsed.map(b => [b.sourceId, b]));
    }

    // Recalculate boosts on init
    recalculateSourceBoosts();
  } catch (error) {
    console.error('Failed to load upvotes from localStorage:', error);
  }
};

// Save to localStorage
const persistUpvotes = (): void => {
  if (typeof window === 'undefined') return;

  try {
    const upvotesArray = Array.from(upvotesCache.values());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(upvotesArray));

    const boostsArray = Array.from(sourceBoostsCache.values());
    localStorage.setItem(SOURCE_BOOST_KEY, JSON.stringify(boostsArray));
  } catch (error) {
    console.error('Failed to persist upvotes:', error);
  }
};

// Check if item is upvoted
export const isUpvoted = (itemId: string): boolean => {
  return upvotesCache.has(itemId);
};

// Toggle upvote
export const toggleUpvote = (itemId: string, sourceId: string): boolean => {
  const wasUpvoted = upvotesCache.has(itemId);

  if (wasUpvoted) {
    upvotesCache.delete(itemId);
  } else {
    upvotesCache.set(itemId, {
      itemId,
      sourceId,
      timestamp: Date.now()
    });
  }

  recalculateSourceBoosts();
  persistUpvotes();

  return !wasUpvoted; // Return new state
};

// Get all upvoted item IDs
export const getUpvotedItems = (): string[] => {
  return Array.from(upvotesCache.keys());
};

// Recalculate source boosts based on upvote history
const recalculateSourceBoosts = (): void => {
  const now = Date.now();
  const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);

  const sourceStats = new Map<string, { total: number; recent: number }>();

  // Aggregate upvotes by source
  for (const upvote of upvotesCache.values()) {
    const current = sourceStats.get(upvote.sourceId) || { total: 0, recent: 0 };
    current.total++;
    if (upvote.timestamp > sevenDaysAgo) {
      current.recent++;
    }
    sourceStats.set(upvote.sourceId, current);
  }

  // Calculate boost multipliers
  sourceBoostsCache.clear();
  for (const [sourceId, stats] of sourceStats) {
    // Boost formula: 1.0 base + 0.1 per recent upvote (max 2.0x)
    const boostMultiplier = Math.min(2.0, 1.0 + (stats.recent * 0.1));

    sourceBoostsCache.set(sourceId, {
      sourceId,
      totalUpvotes: stats.total,
      recentUpvotes: stats.recent,
      boostMultiplier
    });
  }
};

// Get boost multiplier for a source (1.0 = no boost)
export const getSourceBoost = (sourceId: string): number => {
  return sourceBoostsCache.get(sourceId)?.boostMultiplier || 1.0;
};

// Get all source boosts for ranking
export const getAllSourceBoosts = (): Map<string, SourceBoost> => {
  return new Map(sourceBoostsCache);
};

// Apply upvote boost to a score
export const applyUpvoteBoost = (baseScore: number, sourceId: string): number => {
  const boost = getSourceBoost(sourceId);
  return baseScore * boost;
};

// Get upvote count for display (user's personal count + base)
export const getDisplayUpvotes = (itemId: string, baseUpvotes: number): number => {
  return isUpvoted(itemId) ? baseUpvotes + 1 : baseUpvotes;
};

// Clear all upvotes (for testing/reset)
export const clearAllUpvotes = (): void => {
  upvotesCache.clear();
  sourceBoostsCache.clear();
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SOURCE_BOOST_KEY);
  }
};

// Export stats for debugging
export const getUpvoteStats = (): { totalUpvotes: number; sourcesWithBoosts: number } => {
  return {
    totalUpvotes: upvotesCache.size,
    sourcesWithBoosts: sourceBoostsCache.size
  };
};
