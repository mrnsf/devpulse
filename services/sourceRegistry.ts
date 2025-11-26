// Master Source Registry for DevPulse
// Defines all sources the AI should reference when generating news

export interface Source {
  name: string;
  url: string;
  type: 'model_hub' | 'code' | 'research' | 'news' | 'social' | 'blog' | 'lab';
  region: 'US' | 'CHINA' | 'EUROPE' | 'ASIA' | 'GLOBAL';
  categories: string[];
  priority: 'high' | 'medium' | 'low';
  description: string;
}

export const SOURCE_REGISTRY: Source[] = [
  // === MODEL HUBS ===
  {
    name: 'Hugging Face',
    url: 'https://huggingface.co',
    type: 'model_hub',
    region: 'GLOBAL',
    categories: ['Models', 'Tools', 'Research'],
    priority: 'high',
    description: 'Daily papers, new model releases, spaces, datasets'
  },
  {
    name: 'Hugging Face Daily Papers',
    url: 'https://huggingface.co/papers',
    type: 'research',
    region: 'GLOBAL',
    categories: ['Research', 'Models'],
    priority: 'high',
    description: 'Curated daily AI research papers'
  },

  // === CODE REPOSITORIES ===
  {
    name: 'GitHub Trending',
    url: 'https://github.com/trending',
    type: 'code',
    region: 'GLOBAL',
    categories: ['Tools'],
    priority: 'high',
    description: 'Trending repositories, especially AI/ML projects'
  },
  {
    name: 'GitHub Topics - LLM',
    url: 'https://github.com/topics/llm',
    type: 'code',
    region: 'GLOBAL',
    categories: ['Tools', 'Models'],
    priority: 'medium',
    description: 'LLM-tagged repositories'
  },
  {
    name: 'GitHub Topics - AI Agents',
    url: 'https://github.com/topics/ai-agents',
    type: 'code',
    region: 'GLOBAL',
    categories: ['Tools'],
    priority: 'medium',
    description: 'AI agent frameworks and tools'
  },

  // === RESEARCH ===
  {
    name: 'ArXiv CS.AI',
    url: 'https://arxiv.org/list/cs.AI/recent',
    type: 'research',
    region: 'GLOBAL',
    categories: ['Research'],
    priority: 'high',
    description: 'AI research papers'
  },
  {
    name: 'ArXiv CS.LG',
    url: 'https://arxiv.org/list/cs.LG/recent',
    type: 'research',
    region: 'GLOBAL',
    categories: ['Research'],
    priority: 'high',
    description: 'Machine learning papers'
  },
  {
    name: 'ArXiv CS.CL',
    url: 'https://arxiv.org/list/cs.CL/recent',
    type: 'research',
    region: 'GLOBAL',
    categories: ['Research', 'Models'],
    priority: 'high',
    description: 'Computational linguistics / NLP papers'
  },
  {
    name: 'Semantic Scholar AI',
    url: 'https://www.semanticscholar.org/search?q=large%20language%20model&sort=pub-date',
    type: 'research',
    region: 'GLOBAL',
    categories: ['Research'],
    priority: 'medium',
    description: 'Academic paper search'
  },
  {
    name: 'Papers With Code',
    url: 'https://paperswithcode.com',
    type: 'research',
    region: 'GLOBAL',
    categories: ['Research', 'Tools'],
    priority: 'high',
    description: 'Papers with implementation code, SOTA benchmarks'
  },

  // === US LABS ===
  {
    name: 'OpenAI Blog',
    url: 'https://openai.com/blog',
    type: 'lab',
    region: 'US',
    categories: ['Models', 'Research', 'Business'],
    priority: 'high',
    description: 'GPT releases, API updates, research'
  },
  {
    name: 'Anthropic News',
    url: 'https://www.anthropic.com/news',
    type: 'lab',
    region: 'US',
    categories: ['Models', 'Research', 'Security'],
    priority: 'high',
    description: 'Claude releases, safety research'
  },
  {
    name: 'Google DeepMind Blog',
    url: 'https://deepmind.google/discover/blog',
    type: 'lab',
    region: 'US',
    categories: ['Models', 'Research'],
    priority: 'high',
    description: 'Gemini, research breakthroughs'
  },
  {
    name: 'Meta AI Blog',
    url: 'https://ai.meta.com/blog',
    type: 'lab',
    region: 'US',
    categories: ['Models', 'Research', 'Tools'],
    priority: 'high',
    description: 'Llama releases, FAIR research'
  },
  {
    name: 'xAI',
    url: 'https://x.ai',
    type: 'lab',
    region: 'US',
    categories: ['Models'],
    priority: 'medium',
    description: 'Grok releases'
  },
  {
    name: 'Cohere Blog',
    url: 'https://cohere.com/blog',
    type: 'lab',
    region: 'US',
    categories: ['Models', 'Tools'],
    priority: 'medium',
    description: 'Enterprise LLM, Command models'
  },

  // === CHINESE LABS ===
  {
    name: 'DeepSeek',
    url: 'https://www.deepseek.com',
    type: 'lab',
    region: 'CHINA',
    categories: ['Models', 'Research'],
    priority: 'high',
    description: 'DeepSeek models, MoE research'
  },
  {
    name: 'Alibaba Qwen (GitHub)',
    url: 'https://github.com/QwenLM',
    type: 'lab',
    region: 'CHINA',
    categories: ['Models', 'Tools'],
    priority: 'high',
    description: 'Qwen model releases'
  },
  {
    name: 'Baidu ERNIE',
    url: 'https://yiyan.baidu.com',
    type: 'lab',
    region: 'CHINA',
    categories: ['Models'],
    priority: 'medium',
    description: 'ERNIE models'
  },
  {
    name: '01.AI (Yi)',
    url: 'https://www.01.ai',
    type: 'lab',
    region: 'CHINA',
    categories: ['Models'],
    priority: 'medium',
    description: 'Yi model series'
  },
  {
    name: 'Zhipu AI (GLM)',
    url: 'https://www.zhipuai.cn',
    type: 'lab',
    region: 'CHINA',
    categories: ['Models', 'Business'],
    priority: 'medium',
    description: 'GLM/ChatGLM models'
  },
  {
    name: 'Moonshot AI (Kimi)',
    url: 'https://www.moonshot.cn',
    type: 'lab',
    region: 'CHINA',
    categories: ['Models', 'Business'],
    priority: 'medium',
    description: 'Kimi long-context models'
  },
  {
    name: 'Tsinghua KEG',
    url: 'https://keg.cs.tsinghua.edu.cn',
    type: 'research',
    region: 'CHINA',
    categories: ['Research'],
    priority: 'medium',
    description: 'Academic research, knowledge graphs'
  },
  {
    name: 'BAAI (Beijing Academy)',
    url: 'https://www.baai.ac.cn',
    type: 'research',
    region: 'CHINA',
    categories: ['Research', 'Models'],
    priority: 'medium',
    description: 'Aquila models, FlagOpen'
  },

  // === EUROPEAN LABS ===
  {
    name: 'Mistral AI',
    url: 'https://mistral.ai/news',
    type: 'lab',
    region: 'EUROPE',
    categories: ['Models', 'Business'],
    priority: 'high',
    description: 'Mistral/Mixtral models'
  },
  {
    name: 'Stability AI',
    url: 'https://stability.ai/news',
    type: 'lab',
    region: 'EUROPE',
    categories: ['Models', 'Tools'],
    priority: 'medium',
    description: 'Stable Diffusion, image models'
  },
  {
    name: 'Aleph Alpha',
    url: 'https://www.aleph-alpha.com/blog',
    type: 'lab',
    region: 'EUROPE',
    categories: ['Models', 'Business'],
    priority: 'low',
    description: 'European enterprise AI'
  },

  // === ASIAN LABS ===
  {
    name: 'Sakana AI',
    url: 'https://sakana.ai/blog',
    type: 'lab',
    region: 'ASIA',
    categories: ['Research', 'Models'],
    priority: 'medium',
    description: 'Japanese AI lab, novel architectures'
  },
  {
    name: 'Upstage',
    url: 'https://www.upstage.ai/blog',
    type: 'lab',
    region: 'ASIA',
    categories: ['Models', 'Tools'],
    priority: 'medium',
    description: 'Korean AI, Solar models'
  },

  // === NEWS & MEDIA ===
  {
    name: 'The Verge AI',
    url: 'https://www.theverge.com/ai-artificial-intelligence',
    type: 'news',
    region: 'GLOBAL',
    categories: ['Business', 'Models'],
    priority: 'medium',
    description: 'Tech news, AI coverage'
  },
  {
    name: 'TechCrunch AI',
    url: 'https://techcrunch.com/category/artificial-intelligence',
    type: 'news',
    region: 'GLOBAL',
    categories: ['Business', 'Models'],
    priority: 'medium',
    description: 'Startup funding, product launches'
  },
  {
    name: 'VentureBeat AI',
    url: 'https://venturebeat.com/ai',
    type: 'news',
    region: 'GLOBAL',
    categories: ['Business', 'Models'],
    priority: 'medium',
    description: 'Enterprise AI news'
  },
  {
    name: 'The Information',
    url: 'https://www.theinformation.com',
    type: 'news',
    region: 'GLOBAL',
    categories: ['Business'],
    priority: 'medium',
    description: 'Exclusive tech/AI business news'
  },
  {
    name: 'Semafor Tech',
    url: 'https://www.semafor.com/tech',
    type: 'news',
    region: 'GLOBAL',
    categories: ['Business'],
    priority: 'low',
    description: 'Tech business news'
  },

  // === VC / INVESTOR BLOGS ===
  {
    name: 'a16z AI Blog',
    url: 'https://a16z.com/ai',
    type: 'blog',
    region: 'US',
    categories: ['Business', 'Tools'],
    priority: 'medium',
    description: 'AI investment trends, company news'
  },
  {
    name: 'Sequoia Capital',
    url: 'https://www.sequoiacap.com/article',
    type: 'blog',
    region: 'US',
    categories: ['Business'],
    priority: 'low',
    description: 'AI startup landscape'
  },

  // === SOCIAL / COMMUNITY ===
  {
    name: 'X/Twitter AI Community',
    url: 'https://x.com',
    type: 'social',
    region: 'GLOBAL',
    categories: ['Models', 'Tools', 'Research', 'Business'],
    priority: 'high',
    description: 'Real-time announcements from labs and researchers'
  },
  {
    name: 'Reddit r/MachineLearning',
    url: 'https://reddit.com/r/MachineLearning',
    type: 'social',
    region: 'GLOBAL',
    categories: ['Research', 'Tools'],
    priority: 'medium',
    description: 'ML community discussions'
  },
  {
    name: 'Reddit r/LocalLLaMA',
    url: 'https://reddit.com/r/LocalLLaMA',
    type: 'social',
    region: 'GLOBAL',
    categories: ['Tools', 'Models'],
    priority: 'medium',
    description: 'Local LLM community, quantization, inference'
  },
  {
    name: 'Hacker News',
    url: 'https://news.ycombinator.com',
    type: 'social',
    region: 'GLOBAL',
    categories: ['Tools', 'Business'],
    priority: 'medium',
    description: 'Tech community, YC launches'
  },

  // === SECURITY ===
  {
    name: 'OWASP LLM Top 10',
    url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications',
    type: 'research',
    region: 'GLOBAL',
    categories: ['Security'],
    priority: 'high',
    description: 'LLM security vulnerabilities'
  },
  {
    name: 'AI Incident Database',
    url: 'https://incidentdatabase.ai',
    type: 'news',
    region: 'GLOBAL',
    categories: ['Security'],
    priority: 'medium',
    description: 'AI failures and incidents'
  },
  {
    name: 'ML Commons Safety',
    url: 'https://mlcommons.org/ai-safety',
    type: 'research',
    region: 'GLOBAL',
    categories: ['Security'],
    priority: 'medium',
    description: 'AI safety benchmarks'
  },

  // === BENCHMARKS ===
  {
    name: 'Open LLM Leaderboard',
    url: 'https://huggingface.co/spaces/HuggingFaceH4/open_llm_leaderboard',
    type: 'model_hub',
    region: 'GLOBAL',
    categories: ['Models', 'Benchmarks'],
    priority: 'high',
    description: 'Open model benchmarks'
  },
  {
    name: 'LMSYS Chatbot Arena',
    url: 'https://chat.lmsys.org/?leaderboard',
    type: 'model_hub',
    region: 'GLOBAL',
    categories: ['Models', 'Benchmarks'],
    priority: 'high',
    description: 'Human preference rankings'
  },
  {
    name: 'Artificial Analysis',
    url: 'https://artificialanalysis.ai',
    type: 'model_hub',
    region: 'GLOBAL',
    categories: ['Models', 'Benchmarks'],
    priority: 'high',
    description: 'API performance benchmarks'
  },
  {
    name: 'Papers With Code SOTA',
    url: 'https://paperswithcode.com/sota',
    type: 'research',
    region: 'GLOBAL',
    categories: ['Research', 'Benchmarks'],
    priority: 'high',
    description: 'State of the art benchmarks across ML tasks'
  },

  // === 2025 TRENDING (High-impact sources for top stories) ===
  {
    name: '2025 AI Highlights',
    url: 'https://huggingface.co/papers',
    type: 'research',
    region: 'GLOBAL',
    categories: ['2025', 'Research', 'Models'],
    priority: 'high',
    description: 'Most impactful AI developments of 2025'
  },
];

// Helper functions
export const getSourcesByCategory = (category: string): Source[] => {
  return SOURCE_REGISTRY.filter(s => s.categories.includes(category));
};

export const getSourcesByRegion = (region: string): Source[] => {
  return SOURCE_REGISTRY.filter(s => s.region === region || s.region === 'GLOBAL');
};

export const getSourcesByPriority = (priority: 'high' | 'medium' | 'low'): Source[] => {
  return SOURCE_REGISTRY.filter(s => s.priority === priority);
};

export const getHighPrioritySources = (): Source[] => {
  return SOURCE_REGISTRY.filter(s => s.priority === 'high');
};

// Generate prompt context for DeepSeek
export const generateSourceContext = (category: string): string => {
  const sources = getSourcesByCategory(category);
  const highPriority = sources.filter(s => s.priority === 'high');
  const byRegion = {
    US: sources.filter(s => s.region === 'US'),
    CHINA: sources.filter(s => s.region === 'CHINA'),
    EUROPE: sources.filter(s => s.region === 'EUROPE'),
    ASIA: sources.filter(s => s.region === 'ASIA'),
    GLOBAL: sources.filter(s => s.region === 'GLOBAL')
  };

  return `
PRIMARY SOURCES (High Priority):
${highPriority.map(s => `- ${s.name}: ${s.description}`).join('\n')}

BY REGION:
US: ${byRegion.US.map(s => s.name).join(', ')}
CHINA: ${byRegion.CHINA.map(s => s.name).join(', ')}
EUROPE: ${byRegion.EUROPE.map(s => s.name).join(', ')}
ASIA: ${byRegion.ASIA.map(s => s.name).join(', ')}
GLOBAL: ${byRegion.GLOBAL.map(s => s.name).join(', ')}
`;
};

// Stats
export const getRegistryStats = () => {
  return {
    total: SOURCE_REGISTRY.length,
    byType: {
      model_hub: SOURCE_REGISTRY.filter(s => s.type === 'model_hub').length,
      code: SOURCE_REGISTRY.filter(s => s.type === 'code').length,
      research: SOURCE_REGISTRY.filter(s => s.type === 'research').length,
      news: SOURCE_REGISTRY.filter(s => s.type === 'news').length,
      social: SOURCE_REGISTRY.filter(s => s.type === 'social').length,
      blog: SOURCE_REGISTRY.filter(s => s.type === 'blog').length,
      lab: SOURCE_REGISTRY.filter(s => s.type === 'lab').length
    },
    byRegion: {
      US: SOURCE_REGISTRY.filter(s => s.region === 'US').length,
      CHINA: SOURCE_REGISTRY.filter(s => s.region === 'CHINA').length,
      EUROPE: SOURCE_REGISTRY.filter(s => s.region === 'EUROPE').length,
      ASIA: SOURCE_REGISTRY.filter(s => s.region === 'ASIA').length,
      GLOBAL: SOURCE_REGISTRY.filter(s => s.region === 'GLOBAL').length
    },
    byPriority: {
      high: SOURCE_REGISTRY.filter(s => s.priority === 'high').length,
      medium: SOURCE_REGISTRY.filter(s => s.priority === 'medium').length,
      low: SOURCE_REGISTRY.filter(s => s.priority === 'low').length
    }
  };
};
