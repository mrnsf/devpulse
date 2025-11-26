import React from 'react';
import { NewsItem } from '../types';

interface TopStoriesProps {
  items: NewsItem[];
  onItemClick: (item: NewsItem, index: number) => void;
}

export const TopStories: React.FC<TopStoriesProps> = ({ items, onItemClick }) => {
  if (items.length === 0) return null;

  const topItems = items.slice(0, 5);
  const featured = topItems[0];
  const secondary = topItems.slice(1, 3);
  const tertiary = topItems.slice(3, 5);

  return (
    <section className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" />
          </svg>
          <h2 className="text-lg font-bold text-white">Top Stories of 2025</h2>
        </div>
        <div className="flex-1 h-px bg-gradient-to-r from-orange-500/50 to-transparent" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Featured Story - Large Card */}
        {featured && (
          <div
            onClick={() => onItemClick(featured, 0)}
            className="lg:col-span-2 lg:row-span-2 group cursor-pointer relative overflow-hidden rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-700/50 hover:border-orange-500/50 transition-all"
          >
            {featured.imageUrl ? (
              <div className="absolute inset-0">
                <img
                  src={featured.imageUrl}
                  alt=""
                  className="w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/80 to-transparent" />
              </div>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-cyan-500/5" />
            )}

            <div className="relative p-6 h-full flex flex-col justify-end min-h-[280px]">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-xs font-semibold rounded-full border border-orange-500/30">
                  #1 TRENDING
                </span>
                <span className="text-xs text-zinc-500">{featured.date}</span>
              </div>

              <h3 className="text-xl lg:text-2xl font-bold text-white mb-3 group-hover:text-orange-400 transition-colors line-clamp-3">
                {featured.headline}
              </h3>

              <p className="text-sm text-zinc-400 line-clamp-2 mb-4">
                {featured.summary}
              </p>

              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1 text-orange-400">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                  </svg>
                  <span className="font-medium">{featured.upvotes.toLocaleString()}</span>
                </div>
                {featured.commentsCount !== undefined && (
                  <div className="flex items-center gap-1 text-zinc-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span>{featured.commentsCount.toLocaleString()}</span>
                  </div>
                )}
                {featured.tags.slice(0, 2).map((tag, i) => (
                  <span key={i} className="text-xs text-zinc-500">#{tag}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Secondary Stories - Medium Cards */}
        {secondary.map((item, idx) => (
          <div
            key={item.id}
            onClick={() => onItemClick(item, idx + 1)}
            className="group cursor-pointer relative overflow-hidden rounded-xl bg-zinc-800/50 border border-zinc-700/50 hover:border-cyan-500/50 transition-all p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                idx === 0 ? 'bg-zinc-400 text-black' : 'bg-amber-700 text-white'
              }`}>
                {idx + 2}
              </span>
              <span className="text-xs text-zinc-500">{item.date}</span>
            </div>

            <h3 className="text-base font-semibold text-white mb-2 group-hover:text-cyan-400 transition-colors line-clamp-2">
              {item.headline}
            </h3>

            <p className="text-xs text-zinc-500 line-clamp-2 mb-3">
              {item.summary}
            </p>

            <div className="flex items-center gap-3 text-xs text-zinc-500">
              <div className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                </svg>
                <span>{item.upvotes.toLocaleString()}</span>
              </div>
              {item.tags[0] && <span>#{item.tags[0]}</span>}
            </div>
          </div>
        ))}

        {/* Tertiary Stories - Small Cards */}
        {tertiary.map((item, idx) => (
          <div
            key={item.id}
            onClick={() => onItemClick(item, idx + 3)}
            className="group cursor-pointer flex items-start gap-3 p-3 rounded-lg bg-zinc-800/30 border border-zinc-800 hover:border-zinc-700 transition-all"
          >
            <span className="w-5 h-5 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-medium text-zinc-400 shrink-0">
              {idx + 4}
            </span>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-zinc-300 group-hover:text-white transition-colors line-clamp-2">
                {item.headline}
              </h3>
              <div className="flex items-center gap-2 mt-1 text-xs text-zinc-600">
                <span>{item.date}</span>
                <span>•</span>
                <span className="text-orange-400">{item.upvotes.toLocaleString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TopStories;
