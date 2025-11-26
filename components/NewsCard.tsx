
import React, { useState, useMemo } from 'react';
import { NewsItem } from '../types';

interface NewsCardProps {
  item: NewsItem;
  onClick: (item: NewsItem) => void;
  onUpvote: (id: string) => void;
  featured?: boolean;
}

const sourceColors: Record<string, string> = {
  HF: 'bg-yellow-500',
  GITHUB: 'bg-purple-500',
  PAPER: 'bg-cyan-500',
  STARTUP: 'bg-emerald-500',
  NEWS: 'bg-zinc-500',
  BENCHMARK: 'bg-orange-500'
};

const sourceLabels: Record<string, string> = {
  HF: 'Model',
  GITHUB: 'GitHub',
  PAPER: 'Paper',
  STARTUP: 'Business',
  NEWS: 'News',
  BENCHMARK: 'Benchmark'
};

// Get freshness color based on item date
const getFreshnessIndicator = (dateStr: string): { color: string; label: string } => {
  // Parse the date string (format: "Nov 25" or similar)
  const now = new Date();
  const currentYear = now.getFullYear();

  // Try to parse the date
  const parsed = new Date(`${dateStr}, ${currentYear}`);
  if (isNaN(parsed.getTime())) {
    // If parsing fails, assume it's recent
    return { color: 'border-l-green-500', label: 'Fresh' };
  }

  const ageMs = now.getTime() - parsed.getTime();
  const ageHours = ageMs / (1000 * 60 * 60);

  if (ageHours < 6) {
    return { color: 'border-l-green-500', label: 'Fresh' };
  } else if (ageHours < 24) {
    return { color: 'border-l-green-400', label: 'Today' };
  } else if (ageHours < 48) {
    return { color: 'border-l-yellow-500', label: 'Yesterday' };
  } else if (ageHours < 168) { // 7 days
    return { color: 'border-l-yellow-400', label: `${Math.floor(ageHours / 24)}d ago` };
  } else {
    return { color: 'border-l-red-500', label: 'Old' };
  }
};

export const NewsCard: React.FC<NewsCardProps> = ({ item, onClick, onUpvote, featured = false }) => {
  const [hasUpvoted, setHasUpvoted] = useState(false);

  const handleUpvoteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasUpvoted) {
      onUpvote(item.id);
      setHasUpvoted(true);
    }
  };

  const accentColor = sourceColors[item.sourceType || 'NEWS'] || sourceColors.NEWS;

  // Calculate freshness indicator
  const freshness = useMemo(() => getFreshnessIndicator(item.date), [item.date]);

  // Check if this is an error item
  const isError = item.isError === true;

  return (
    <div
      onClick={() => onClick(item)}
      className={`group relative flex flex-col h-full bg-zinc-900 rounded-xl cursor-pointer transition-all border border-zinc-800 hover:border-zinc-700 overflow-hidden border-l-4 ${
        isError ? 'border-l-red-500' : freshness.color
      } ${
        featured ? 'min-h-[280px]' : 'min-h-[220px]'
      } ${isError ? 'opacity-75' : ''}`}
    >
      {/* Error overlay indicator */}
      {isError && (
        <div className="absolute top-2 right-2 bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded-full border border-red-500/30 flex items-center gap-1">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          Data Error
        </div>
      )}

      <div className="flex flex-col h-full p-5 pl-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className={`w-2 h-2 rounded-full ${accentColor}`} />
            <span>{sourceLabels[item.sourceType || 'NEWS']}</span>
            <span className="text-zinc-700">·</span>
            <span>{item.date}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className={`font-semibold text-white leading-tight mb-2 group-hover:text-cyan-400 transition-colors ${
          featured ? 'text-xl' : 'text-base'
        }`}>
          {item.headline}
        </h3>

        {/* Summary */}
        <p className={`text-zinc-400 leading-relaxed flex-1 ${
          featured ? 'text-sm line-clamp-4' : 'text-sm line-clamp-3'
        }`}>
          {item.summary}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-800">
          {/* Tags */}
          <div className="flex items-center gap-2 overflow-hidden">
            {item.tags.slice(0, 2).map((tag, idx) => (
              <span
                key={idx}
                className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded truncate"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {/* External link */}
            {item.link && (
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 px-2 py-1 text-zinc-500 hover:text-cyan-400 transition-colors"
                title="Open source"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}

            {/* Upvote */}
            <button
              onClick={handleUpvoteClick}
              className={`flex items-center gap-1.5 px-2 py-1 rounded transition-colors ${
                hasUpvoted
                  ? 'text-cyan-400'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
              </svg>
              <span className="text-xs font-medium">{item.upvotes > 0 ? item.upvotes.toLocaleString() : '0'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
