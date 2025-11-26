import React, { useEffect, useCallback } from 'react';
import { NewsItem, GroundingSource } from '../types';
import { BenchmarkTable } from './BenchmarkTable';

interface NewsDetailModalProps {
  item: NewsItem;
  onClose: () => void;
  allSources: GroundingSource[];
  onPrev?: () => void;
  onNext?: () => void;
  currentIndex?: number;
  totalItems?: number;
}

const sourceLabels: Record<string, string> = {
  HF: 'Model Release',
  GITHUB: 'GitHub',
  PAPER: 'Research Paper',
  STARTUP: 'Business',
  NEWS: 'News',
  BENCHMARK: 'Benchmark'
};

const sourceColors: Record<string, string> = {
  HF: 'bg-yellow-500',
  GITHUB: 'bg-purple-500',
  PAPER: 'bg-cyan-500',
  STARTUP: 'bg-emerald-500',
  NEWS: 'bg-zinc-500',
  BENCHMARK: 'bg-orange-500'
};

const sourceIcons: Record<string, string> = {
  HF: '/logos/huggingface.svg',
  GITHUB: '/logos/github.svg',
  PAPER: '/logos/arxiv.svg',
  STARTUP: '/logos/techcrunch.svg',
  NEWS: '/logos/hackernews.svg',
  BENCHMARK: '/logos/lmsys.svg'
};

export const NewsDetailModal: React.FC<NewsDetailModalProps> = ({
  item,
  onClose,
  onPrev,
  onNext,
  currentIndex = 0,
  totalItems = 0
}) => {
  const getSourceLink = () => {
    return item.link || `https://www.google.com/search?q=${encodeURIComponent(item.headline)}`;
  };

  // Keyboard navigation
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft' && onPrev && currentIndex > 0) onPrev();
    if (e.key === 'ArrowRight' && onNext && currentIndex < totalItems - 1) onNext();
  }, [onClose, onPrev, onNext, currentIndex, totalItems]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [handleKeyDown]);

  // Estimate read time based on content length
  const readTime = item.readTime || Math.max(1, Math.ceil((item.summary.length + (item.details?.length || 0)) / 1000));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/90 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-hidden bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl flex flex-col">
        {/* Header with Source Branding */}
        <div className="sticky top-0 bg-zinc-900/95 backdrop-blur border-b border-zinc-800 p-5 z-10">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              {/* Source Info Row */}
              <div className="flex items-center gap-3 mb-3">
                {/* Source Icon */}
                <div className={`w-8 h-8 rounded-lg ${sourceColors[item.sourceType || 'NEWS']} flex items-center justify-center p-1.5`}>
                  <img
                    src={item.sourceIcon || sourceIcons[item.sourceType || 'NEWS']}
                    alt=""
                    className="w-full h-full object-contain filter brightness-0 invert"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-white">
                    {item.sourceName || sourceLabels[item.sourceType || 'NEWS']}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <span>{item.date}</span>
                    <span className="text-zinc-700">•</span>
                    <span>{readTime} min read</span>
                  </div>
                </div>
              </div>

              {/* Headline */}
              <h2 className="text-2xl font-bold text-white leading-tight">
                {item.headline}
              </h2>

              {/* Engagement Bar */}
              <div className="flex items-center gap-4 mt-3 text-sm">
                {item.author && (
                  <span className="text-zinc-400">
                    by <span className="text-cyan-400">{item.author}</span>
                  </span>
                )}
                <div className="flex items-center gap-1 text-zinc-500">
                  <svg className="w-4 h-4 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                  </svg>
                  <span>{item.upvotes.toLocaleString()}</span>
                </div>
                {item.commentsCount !== undefined && (
                  <div className="flex items-center gap-1 text-zinc-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span>{item.commentsCount.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 text-zinc-500 hover:text-white transition-colors rounded-lg hover:bg-zinc-800"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Benchmark Badge */}
          {item.isBenchmark && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-orange-500/20 border border-orange-500/30 rounded-lg">
              <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span className="text-sm font-medium text-orange-400">Live Benchmark Data</span>
            </div>
          )}

          {/* Summary */}
          <div>
            <p className="text-lg text-zinc-200 leading-relaxed">
              {item.summary}
            </p>
          </div>

          {/* Benchmark Chart Data */}
          {item.isBenchmark && item.chartData && item.chartData.type === 'table' && (
            <div className="bg-zinc-800/50 rounded-xl p-5 border border-zinc-700">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <h3 className="text-sm font-semibold text-orange-400 uppercase tracking-wide">
                  Benchmark Rankings
                </h3>
              </div>
              <BenchmarkTable data={item.chartData} />
            </div>
          )}

          {/* Image Preview */}
          {item.imageUrl && (
            <div className="rounded-lg overflow-hidden border border-zinc-700">
              <img
                src={item.imageUrl}
                alt={item.headline}
                className="w-full h-auto object-cover"
              />
            </div>
          )}

          {/* Key Details Box */}
          {item.details && (
            <div className="bg-gradient-to-br from-zinc-800/80 to-zinc-800/40 rounded-xl p-5 border border-zinc-700/50">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wide">
                  Key Details
                </h3>
              </div>
              <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                {item.details}
              </div>
            </div>
          )}

          {/* Background Context */}
          {item.background && (
            <div className="border-l-2 border-zinc-700 pl-4">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Background
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {item.background}
              </p>
            </div>
          )}

          {/* Impact / Why This Matters */}
          {item.impact && (
            <div className="bg-gradient-to-r from-cyan-500/10 to-transparent rounded-xl p-5 border border-cyan-500/20">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wide">
                  Why This Matters
                </h3>
              </div>
              <p className="text-sm text-zinc-200 leading-relaxed">
                {item.impact}
              </p>
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag, idx) => (
              <span
                key={idx}
                className="text-xs text-zinc-400 bg-zinc-800 px-3 py-1.5 rounded-full border border-zinc-700/50 hover:border-cyan-500/50 hover:text-cyan-400 transition-colors cursor-default"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Footer with Navigation */}
        <div className="sticky bottom-0 bg-zinc-900/95 backdrop-blur border-t border-zinc-800 p-4">
          <div className="flex items-center justify-between">
            {/* Navigation */}
            <div className="flex items-center gap-2">
              <button
                onClick={onPrev}
                disabled={currentIndex <= 0}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentIndex <= 0
                    ? 'text-zinc-600 cursor-not-allowed'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Prev
              </button>
              <span className="text-xs text-zinc-600 px-2">
                {currentIndex + 1} / {totalItems}
              </span>
              <button
                onClick={onNext}
                disabled={currentIndex >= totalItems - 1}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentIndex >= totalItems - 1
                    ? 'text-zinc-600 cursor-not-allowed'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                Next
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Read Original Button */}
            <a
              href={getSourceLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2.5 bg-cyan-600 text-white rounded-lg text-sm font-medium hover:bg-cyan-500 transition-colors"
            >
              Read Original
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>

          {/* Keyboard hint */}
          <div className="flex items-center justify-center gap-4 mt-3 text-xs text-zinc-600">
            <span>← → Navigate</span>
            <span>ESC Close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
