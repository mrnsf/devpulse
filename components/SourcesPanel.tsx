import React from 'react';
import { SOURCE_REGISTRY, getRegistryStats, getSourcesByCategory, Source } from '../services/sourceRegistry';

interface SourcesPanelProps {
  category?: string;
  onClose: () => void;
}

const regionColors: Record<string, string> = {
  US: 'bg-blue-500',
  CHINA: 'bg-red-500',
  EUROPE: 'bg-yellow-500',
  ASIA: 'bg-green-500',
  GLOBAL: 'bg-zinc-500'
};

const typeLabels: Record<string, string> = {
  model_hub: 'Model Hub',
  code: 'Code',
  research: 'Research',
  news: 'News',
  social: 'Social',
  blog: 'Blog',
  lab: 'AI Lab'
};

export const SourcesPanel: React.FC<SourcesPanelProps> = ({ category, onClose }) => {
  const stats = getRegistryStats();
  const sources = category ? getSourcesByCategory(category) : SOURCE_REGISTRY;

  const groupedByRegion = sources.reduce((acc, source) => {
    if (!acc[source.region]) acc[source.region] = [];
    acc[source.region].push(source);
    return acc;
  }, {} as Record<string, Source[]>);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-4xl max-h-[85vh] overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-zinc-900 border-b border-zinc-800 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Source Registry</h2>
              <p className="text-sm text-zinc-500 mt-1">
                {sources.length} sources {category ? `for ${category}` : 'total'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-zinc-500 hover:text-white transition-colors rounded-lg hover:bg-zinc-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Stats */}
          <div className="flex gap-4 mt-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">High Priority:</span>
              <span className="text-white font-medium">{stats.byPriority.high}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Labs:</span>
              <span className="text-white font-medium">{stats.byType.lab}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Research:</span>
              <span className="text-white font-medium">{stats.byType.research}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-6">
          {/* By Region */}
          {['US', 'CHINA', 'EUROPE', 'ASIA', 'GLOBAL'].map(region => {
            const regionSources = groupedByRegion[region] || [];
            if (regionSources.length === 0) return null;

            return (
              <div key={region}>
                <div className="flex items-center gap-2 mb-3">
                  <span className={`w-2 h-2 rounded-full ${regionColors[region]}`} />
                  <h3 className="text-sm font-medium text-white">{region}</h3>
                  <span className="text-xs text-zinc-500">({regionSources.length})</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {regionSources.map((source, idx) => (
                    <a
                      key={idx}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start gap-3 p-3 bg-zinc-800/50 rounded-lg border border-zinc-800 hover:border-zinc-700 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white group-hover:text-cyan-400 transition-colors truncate">
                            {source.name}
                          </span>
                          {source.priority === 'high' && (
                            <span className="text-[10px] text-cyan-500 bg-cyan-500/10 px-1.5 py-0.5 rounded">
                              HIGH
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5 truncate">
                          {source.description}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-zinc-600">
                            {typeLabels[source.type]}
                          </span>
                        </div>
                      </div>
                      <svg className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-zinc-900 border-t border-zinc-800 p-4">
          <p className="text-xs text-zinc-500 text-center">
            Sources are used to guide AI-generated news aggregation. Click any source to visit directly.
          </p>
        </div>
      </div>
    </div>
  );
};
