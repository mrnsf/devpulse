
import React, { useState, useEffect, useCallback } from 'react';
import { Category, NewsResponse, ViewState, NewsItem, SourceFreshness } from './types';
import { fetchAiNews, checkRateLimit } from './services/deepseekService';
import { forceRefreshAll } from './services/scraper/scraper';
import { cacheService } from './services/cacheService';
import { NewsCard } from './components/NewsCard';
import { ApiPlayground } from './components/ApiPlayground';
import { NewsDetailModal } from './components/NewsDetailModal';
import { SourcesPanel } from './components/SourcesPanel';
import { LogoCarousel } from './components/LogoCarousel';
import { TopStories } from './components/TopStories';
import { getSourcesByCategory } from './services/sourceRegistry';
import { initializeUpvotes, toggleUpvote, isUpvoted, getDisplayUpvotes } from './services/upvoteService';

// Category icons
const categoryIcons: Record<Category, React.ReactNode> = {
  [Category.MODELS]: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  ),
  [Category.TOOLS]: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  [Category.RESEARCH]: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  [Category.BUSINESS]: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  ),
  [Category.SECURITY]: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  [Category.BENCHMARKS]: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  [Category.TOP_2025]: (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
    </svg>
  )
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('feed');
  const [activeCategory, setActiveCategory] = useState<Category>(Category.MODELS);
  const [newsData, setNewsData] = useState<NewsResponse>({ items: [], sources: [] });
  const [loading, setLoading] = useState<boolean>(true);
  const [hardRefreshing, setHardRefreshing] = useState<boolean>(false);
  const [lastRefreshed, setLastRefreshed] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<NewsItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSources, setShowSources] = useState(false);
  const [upvotedItems, setUpvotedItems] = useState<Set<string>>(new Set());
  const [isCached, setIsCached] = useState(false);

  // Initialize upvote service on mount
  useEffect(() => {
    initializeUpvotes();
  }, []);

  const loadNews = useCallback(async (forceRefresh = false) => {
    setError(null);

    // Check localStorage cache first (unless force refresh)
    if (!forceRefresh) {
      const cached = cacheService.get(activeCategory);
      if (cached) {
        setNewsData(cached);
        setIsCached(true);
        const timestamp = cacheService.getTimestamp(activeCategory);
        if (timestamp) {
          setLastRefreshed(new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
        setLoading(false);
        return;
      }
    }
    setIsCached(false);

    // Check rate limit before making request
    const rateCheck = checkRateLimit();
    if (!rateCheck.allowed) {
      setError(`Rate limited. Wait ${Math.ceil(rateCheck.waitTime / 1000)}s`);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const data = await fetchAiNews(activeCategory);
      setNewsData(data);
      setLastRefreshed(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

      // Save to localStorage cache
      cacheService.set(activeCategory, data);
    } catch (err) {
      setError((err as Error).message);
    }

    setLoading(false);
  }, [activeCategory]);

  const handleUpvote = (id: string) => {
    // Find the item to get its sourceId
    const item = newsData.items.find(i => i.id === id);
    if (!item) return;

    // Toggle in persistent service
    const newUpvotedState = toggleUpvote(id, item.sourceName || 'unknown');

    // Update local state
    setUpvotedItems(prev => {
      const next = new Set(prev);
      if (newUpvotedState) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });

    // Update display count (optimistic)
    setNewsData(prev => ({
      ...prev,
      items: prev.items.map(i =>
        i.id === id ? { ...i, upvotes: newUpvotedState ? i.upvotes + 1 : Math.max(0, i.upvotes - 1) } : i
      )
    }));
  };

  // Get top stories (sorted by upvotes)
  const topStories = [...newsData.items].sort((a, b) => b.upvotes - a.upvotes).slice(0, 5);

  const handleTopStoryClick = (item: NewsItem, index: number) => {
    setSelectedItem(item);
  };

  const handleClearCache = () => {
    cacheService.clear();
    loadNews(true);
  };

  // Hard refresh - refresh ALL sources for this category
  const handleHardRefresh = async () => {
    setHardRefreshing(true);
    setError(null);

    try {
      // Clear cache for this category
      cacheService.clearCategory(activeCategory);

      // Force refresh all sources
      const data = await forceRefreshAll(activeCategory);
      setNewsData(data);
      setLastRefreshed(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setIsCached(false);

      // Save to cache
      cacheService.set(activeCategory, data);
    } catch (err) {
      setError((err as Error).message);
    }

    setHardRefreshing(false);
  };

  // Navigation for modal
  const handlePrevItem = () => {
    if (!selectedItem) return;
    const currentIndex = newsData.items.findIndex(item => item.id === selectedItem.id);
    if (currentIndex > 0) {
      setSelectedItem(newsData.items[currentIndex - 1]);
    }
  };

  const handleNextItem = () => {
    if (!selectedItem) return;
    const currentIndex = newsData.items.findIndex(item => item.id === selectedItem.id);
    if (currentIndex < newsData.items.length - 1) {
      setSelectedItem(newsData.items[currentIndex + 1]);
    }
  };

  const getCurrentIndex = () => {
    if (!selectedItem) return -1;
    return newsData.items.findIndex(item => item.id === selectedItem.id);
  };

  useEffect(() => {
    if (view === 'feed') {
      loadNews();
    }
  }, [activeCategory, view, loadNews]);

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      {/* Nav */}
      <nav className="sticky top-0 z-40 bg-black/95 backdrop-blur border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-cyan-500 flex items-center justify-center">
                <span className="text-black font-bold text-sm">D</span>
              </div>
              <span className="font-semibold text-lg text-white">DevPulse</span>
            </div>

            {/* View Toggle */}
            <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg">
              <button
                onClick={() => setView('feed')}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  view === 'feed'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Feed
              </button>
              <button
                onClick={() => setView('api-playground')}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  view === 'api-playground'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Terminal
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {view === 'feed' && (
                <>
                  <button
                    onClick={handleClearCache}
                    className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
                    title="Clear cache"
                  >
                    Clear cache
                  </button>
                  <button
                    onClick={handleHardRefresh}
                    disabled={loading || hardRefreshing}
                    className="text-xs text-orange-500 hover:text-orange-400 transition-colors disabled:opacity-50"
                    title="Hard refresh all sources"
                  >
                    {hardRefreshing ? 'Refreshing...' : 'Hard Refresh'}
                  </button>
                  <button
                    onClick={() => loadNews(true)}
                    disabled={loading || hardRefreshing}
                    className="p-2 text-zinc-500 hover:text-cyan-400 transition-colors rounded-lg hover:bg-zinc-900"
                    title="Refresh"
                  >
                    <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {view === 'feed' ? (
          <>
            {/* Logo Carousel */}
            <LogoCarousel />

            {/* Category Tabs */}
            <div className="flex items-center gap-6 mb-6 mt-6 border-b border-zinc-800 overflow-x-auto">
              {Object.values(Category).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`flex items-center gap-2 pb-3 px-1 text-sm font-medium transition-colors whitespace-nowrap border-b-2 -mb-px ${
                    activeCategory === cat
                      ? 'text-white border-cyan-500'
                      : 'text-zinc-500 border-transparent hover:text-zinc-300'
                  }`}
                >
                  {categoryIcons[cat]}
                  {cat}
                </button>
              ))}
            </div>

            {/* Status Bar */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-semibold text-white">{activeCategory}</h1>
                {isCached && (
                  <span className="text-xs text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    cached
                  </span>
                )}
                <button
                  onClick={() => setShowSources(true)}
                  className="text-xs text-zinc-500 hover:text-cyan-400 transition-colors flex items-center gap-1"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {getSourcesByCategory(activeCategory).length} sources
                </button>
              </div>
              <div className="flex items-center gap-2 text-sm text-zinc-500">
                {error && <span className="text-red-400">{error}</span>}
                {lastRefreshed && !error && (
                  <span className="font-mono">{lastRefreshed}</span>
                )}
              </div>
            </div>

            {/* Freshness Indicators */}
            {newsData.freshness && newsData.freshness.length > 0 && (
              <div className="mb-6 p-3 bg-zinc-900/50 rounded-lg border border-zinc-800">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-zinc-400 font-medium">Source Freshness</span>
                  {newsData.oldestSource && (
                    <span className="text-xs text-zinc-600">
                      Oldest: {newsData.oldestSource}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {newsData.freshness.slice(0, 8).map((f: SourceFreshness) => (
                    <span
                      key={f.sourceId}
                      className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${
                        f.status === 'fresh'
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                          : f.status === 'stale'
                          ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        f.status === 'fresh' ? 'bg-green-400' :
                        f.status === 'stale' ? 'bg-yellow-400' : 'bg-red-400'
                      }`} />
                      {f.sourceName.split(' ')[0]}: {f.ageMinutes < 60 ? `${f.ageMinutes}m` : `${Math.floor(f.ageMinutes / 60)}h`}
                    </span>
                  ))}
                  {newsData.freshness.length > 8 && (
                    <span className="text-xs text-zinc-500">
                      +{newsData.freshness.length - 8} more
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Top Stories Section - Only show on 2025 tab */}
            {activeCategory === Category.TOP_2025 && topStories.length > 0 && !loading && (
              <TopStories items={topStories} onItemClick={handleTopStoryClick} />
            )}

            {/* News Grid */}
            {loading && newsData.items.length === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="col-span-full md:col-span-2 h-72 rounded-xl border border-zinc-800 bg-zinc-900/50 animate-pulse" />
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-56 rounded-xl border border-zinc-800 bg-zinc-900/50 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {newsData.items.length > 0 ? (
                  <>
                    <div className="col-span-full md:col-span-2">
                      <NewsCard
                        item={newsData.items[0]}
                        onClick={setSelectedItem}
                        onUpvote={handleUpvote}
                        featured
                      />
                    </div>
                    {newsData.items.slice(1).map((item) => (
                      <NewsCard
                        key={item.id}
                        item={item}
                        onClick={setSelectedItem}
                        onUpvote={handleUpvote}
                      />
                    ))}
                  </>
                ) : (
                  <div className="col-span-full py-20 flex flex-col items-center justify-center text-zinc-600 border border-dashed border-zinc-800 rounded-xl">
                    <svg className="w-12 h-12 mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    <p className="text-sm">No updates available</p>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <ApiPlayground />
        )}
      </main>

      {/* Modal */}
      {selectedItem && (
        <NewsDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          allSources={newsData.sources}
          onPrev={handlePrevItem}
          onNext={handleNextItem}
          currentIndex={getCurrentIndex()}
          totalItems={newsData.items.length}
        />
      )}

      {/* Sources Panel */}
      {showSources && (
        <SourcesPanel
          category={activeCategory}
          onClose={() => setShowSources(false)}
        />
      )}
    </div>
  );
};

export default App;
