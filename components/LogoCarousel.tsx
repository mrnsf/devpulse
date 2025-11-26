import React from 'react';

const DATA_SOURCES = [
  // Original sources
  { name: 'HuggingFace', logo: '/logos/huggingface.svg' },
  { name: 'GitHub', logo: '/logos/github.svg' },
  { name: 'Reddit', logo: '/logos/reddit.svg' },
  { name: 'ArXiv', logo: '/logos/arxiv.svg' },
  { name: 'TechCrunch', logo: '/logos/techcrunch.svg' },
  { name: 'VentureBeat', logo: '/logos/venturebeat.svg' },
  { name: 'OpenAI', logo: '/logos/openai.svg' },
  { name: 'Anthropic', logo: '/logos/anthropic.svg' },
  { name: 'Hacker News', logo: '/logos/hackernews.svg' },
  { name: 'The Register', logo: '/logos/theregister.svg' },
  { name: 'Schneier', logo: '/logos/schneier.svg' },
  { name: 'Stable Diffusion', logo: '/logos/stablediffusion.svg' },
  { name: 'r/ML', logo: '/logos/machinelearning.svg' },
  // Government sources
  { name: 'NIST', logo: '/logos/nist.svg' },
  { name: 'CISA', logo: '/logos/cisa.svg' },
  { name: 'White House', logo: '/logos/whitehouse.svg' },
  { name: 'EU AI Act', logo: '/logos/eu.svg' },
  { name: 'OECD AI', logo: '/logos/oecd.svg' },
  // Benchmark sources
  { name: 'LMSYS Arena', logo: '/logos/lmsys.svg' },
  { name: 'Open LLM', logo: '/logos/openllm.svg' },
  { name: 'AI Analysis', logo: '/logos/artificialanalysis.svg' },
];

export const LogoCarousel: React.FC = () => {
  // Duplicate items for seamless infinite scroll
  const items = [...DATA_SOURCES, ...DATA_SOURCES];

  return (
    <div className="relative w-full overflow-hidden py-4 bg-zinc-950/50 border-b border-zinc-800">
      {/* Fade edges */}
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-black to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-black to-transparent z-10" />

      {/* Scrolling container */}
      <div className="flex animate-scroll hover:pause-animation">
        {items.map((source, index) => (
          <div
            key={`${source.name}-${index}`}
            className="flex items-center gap-2 px-6 flex-shrink-0"
          >
            <img
              src={source.logo}
              alt={source.name}
              className="h-6 w-6 object-contain opacity-50 hover:opacity-100 transition-opacity duration-300"
            />
            <span className="text-xs text-zinc-500 whitespace-nowrap">
              {source.name}
            </span>
          </div>
        ))}
      </div>

      {/* CSS for animation */}
      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-scroll {
          animation: scroll 30s linear infinite;
        }
        .animate-scroll:hover {
          animation-play-state: paused;
        }
        .pause-animation {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};
