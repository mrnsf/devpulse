// Source configurations for all data sources
import { SourceConfig } from './types';

export const SOURCES: SourceConfig[] = [
  // ============== MODELS CATEGORY - Model releases, LLM discussions ==============

  {
    id: 'huggingface-papers',
    name: 'HuggingFace Daily Papers',
    type: 'api',
    url: 'https://huggingface.co/api/daily_papers',
    priority: 'high',
    categories: ['Models'],  // Primary: Models
    contentType: 'paper',
    refreshInterval: 30,
    parser: 'huggingface',
    enabled: true
  },

  {
    id: 'reddit-localllama',
    name: 'r/LocalLLaMA',
    type: 'json',
    url: 'https://www.reddit.com/r/LocalLLaMA/hot.json?limit=25',
    priority: 'high',
    categories: ['Models'],  // EXCLUSIVE: Models only
    contentType: 'discussion',
    refreshInterval: 30,
    parser: 'reddit',
    filters: { minScore: 10 },
    enabled: true
  },

  {
    id: 'reddit-openai',
    name: 'r/OpenAI',
    type: 'json',
    url: 'https://www.reddit.com/r/OpenAI/hot.json?limit=20',
    priority: 'high',
    categories: ['Models'],  // EXCLUSIVE: Models only
    contentType: 'discussion',
    refreshInterval: 30,
    parser: 'reddit',
    filters: { minScore: 20 },
    enabled: true
  },

  {
    id: 'reddit-claudeai',
    name: 'r/ClaudeAI',
    type: 'json',
    url: 'https://www.reddit.com/r/ClaudeAI/hot.json?limit=20',
    priority: 'high',
    categories: ['Models'],  // EXCLUSIVE: Models only
    contentType: 'discussion',
    refreshInterval: 30,
    parser: 'reddit',
    filters: { minScore: 10 },
    enabled: true
  },

  {
    id: 'openai-blog',
    name: 'OpenAI Blog',
    type: 'rss',
    url: 'https://openai.com/blog/rss/',
    priority: 'high',
    categories: ['Models'],  // EXCLUSIVE: Models only (announcements)
    contentType: 'announcement',
    refreshInterval: 60,
    parser: 'rss',
    enabled: true
  },

  {
    id: 'anthropic-news',
    name: 'Anthropic News',
    type: 'rss',
    url: 'https://www.anthropic.com/news/rss',
    priority: 'high',
    categories: ['Models'],  // EXCLUSIVE: Models only (announcements)
    contentType: 'announcement',
    refreshInterval: 60,
    parser: 'rss',
    enabled: true
  },

  // ============== TOOLS CATEGORY - Dev tools, GitHub, Copilot ==============

  {
    id: 'github-ai-trending',
    name: 'GitHub AI Repos',
    type: 'api',
    url: 'https://api.github.com/search/repositories',
    priority: 'high',
    categories: ['Tools'],  // EXCLUSIVE: Tools only
    contentType: 'repo',
    refreshInterval: 60,
    rateLimit: { requests: 10, perSeconds: 60 },
    parser: 'github',
    filters: {
      minScore: 50  // Min stars
    },
    enabled: true
  },

  {
    id: 'github-blog',
    name: 'GitHub Blog',
    type: 'rss',
    url: 'https://github.blog/feed/',
    priority: 'high',
    categories: ['Tools'],  // EXCLUSIVE: Tools only
    contentType: 'announcement',
    refreshInterval: 120,
    parser: 'rss',
    filters: {
      keywords: ['ai', 'copilot', 'llm', 'model', 'code', 'developer']
    },
    enabled: true
  },

  {
    id: 'reddit-stablediffusion',
    name: 'r/StableDiffusion',
    type: 'json',
    url: 'https://www.reddit.com/r/StableDiffusion/hot.json?limit=20',
    priority: 'high',
    categories: ['Tools'],  // EXCLUSIVE: Tools only (image gen tools)
    contentType: 'discussion',
    refreshInterval: 60,
    parser: 'reddit',
    filters: { minScore: 30 },
    enabled: true
  },

  {
    id: 'huggingface-blog',
    name: 'HuggingFace Blog',
    type: 'rss',
    url: 'https://huggingface.co/blog/feed.xml',
    priority: 'high',
    categories: ['Tools'],  // EXCLUSIVE: Tools only (platform updates)
    contentType: 'announcement',
    refreshInterval: 60,
    parser: 'atom',
    enabled: true
  },

  // ============== RESEARCH CATEGORY - Papers, academic ==============

  {
    id: 'reddit-machinelearning',
    name: 'r/MachineLearning',
    type: 'json',
    url: 'https://www.reddit.com/r/MachineLearning/hot.json?limit=25',
    priority: 'high',
    categories: ['Research'],  // EXCLUSIVE: Research only
    contentType: 'discussion',
    refreshInterval: 30,
    parser: 'reddit',
    filters: { minScore: 10 },
    enabled: true
  },

  {
    id: 'arxiv-cs-ai',
    name: 'ArXiv CS.AI',
    type: 'rss',
    url: 'http://export.arxiv.org/rss/cs.AI',
    priority: 'high',
    categories: ['Research'],  // EXCLUSIVE: Research only
    contentType: 'paper',
    refreshInterval: 120,
    parser: 'arxiv',
    enabled: true
  },

  {
    id: 'arxiv-cs-lg',
    name: 'ArXiv CS.LG (Machine Learning)',
    type: 'rss',
    url: 'http://export.arxiv.org/rss/cs.LG',
    priority: 'high',
    categories: ['Research'],  // EXCLUSIVE: Research only
    contentType: 'paper',
    refreshInterval: 120,
    parser: 'arxiv',
    enabled: true
  },

  {
    id: 'arxiv-cs-cl',
    name: 'ArXiv CS.CL (NLP)',
    type: 'rss',
    url: 'http://export.arxiv.org/rss/cs.CL',
    priority: 'high',
    categories: ['Research'],  // EXCLUSIVE: Research only
    contentType: 'paper',
    refreshInterval: 120,
    parser: 'arxiv',
    enabled: true
  },

  // ============== BUSINESS CATEGORY - Industry news, startups, funding ==============

  {
    id: 'reddit-artificial',
    name: 'r/artificial',
    type: 'json',
    url: 'https://www.reddit.com/r/artificial/hot.json?limit=25',
    priority: 'high',
    categories: ['Business'],  // EXCLUSIVE: Business only
    contentType: 'discussion',
    refreshInterval: 60,
    parser: 'reddit',
    filters: { minScore: 20 },
    enabled: true
  },

  {
    id: 'reddit-singularity',
    name: 'r/singularity',
    type: 'json',
    url: 'https://www.reddit.com/r/singularity/hot.json?limit=25',
    priority: 'high',
    categories: ['Business'],  // EXCLUSIVE: Business only
    contentType: 'news',
    refreshInterval: 60,
    parser: 'reddit',
    filters: { minScore: 50 },
    enabled: true
  },

  {
    id: 'techcrunch-ai',
    name: 'TechCrunch AI',
    type: 'rss',
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    priority: 'high',
    categories: ['Business'],  // EXCLUSIVE: Business only
    contentType: 'news',
    refreshInterval: 60,
    parser: 'rss',
    enabled: true
  },

  {
    id: 'venturebeat-ai',
    name: 'VentureBeat AI',
    type: 'rss',
    url: 'https://venturebeat.com/category/ai/feed/',
    priority: 'high',
    categories: ['Business'],  // EXCLUSIVE: Business only
    contentType: 'news',
    refreshInterval: 60,
    parser: 'rss',
    enabled: true
  },

  // ============== SECURITY CATEGORY - AI security, risks, policy ==============

  {
    id: 'hackernews-ai',
    name: 'Hacker News AI',
    type: 'api',
    url: 'https://hacker-news.firebaseio.com/v0',
    priority: 'high',
    categories: ['Security'],  // EXCLUSIVE: Security only (HN covers security well)
    contentType: 'discussion',
    refreshInterval: 15,
    parser: 'hackernews',
    filters: {
      keywords: ['ai', 'llm', 'gpt', 'claude', 'openai', 'anthropic', 'mistral',
                 'gemini', 'machine learning', 'neural', 'transformer', 'chatgpt',
                 'deepseek', 'llama', 'copilot', 'agent', 'rag', 'embedding',
                 'security', 'privacy', 'vulnerability', 'attack'],
      minScore: 20
    },
    enabled: true
  },

  {
    id: 'theregister-ai',
    name: 'The Register AI',
    type: 'rss',
    url: 'https://www.theregister.com/software/ai_ml/headlines.atom',
    priority: 'high',
    categories: ['Security'],  // EXCLUSIVE: Security only
    contentType: 'news',
    refreshInterval: 120,
    parser: 'atom',
    enabled: true
  },

  {
    id: 'schneier-security',
    name: 'Schneier on Security',
    type: 'rss',
    url: 'https://www.schneier.com/feed/',
    priority: 'high',
    categories: ['Security'],  // EXCLUSIVE: Security only
    contentType: 'news',
    refreshInterval: 240,
    parser: 'rss',
    filters: {
      keywords: ['ai', 'llm', 'machine learning', 'neural', 'chatgpt', 'model']
    },
    enabled: true
  },

  // ============== GOVERNMENT & POLICY SOURCES ==============

  {
    id: 'nist-ai',
    name: 'NIST AI',
    type: 'rss',
    url: 'https://www.nist.gov/news-events/news/rss.xml',
    priority: 'high',
    categories: ['Security', 'Business'],
    contentType: 'announcement',
    refreshInterval: 120,
    parser: 'rss',
    filters: { keywords: ['artificial intelligence', 'AI', 'machine learning', 'cybersecurity', 'trustworthy'] },
    enabled: true
  },

  {
    id: 'cisa-alerts',
    name: 'CISA Cybersecurity',
    type: 'rss',
    url: 'https://www.cisa.gov/news.xml',
    priority: 'high',
    categories: ['Security'],
    contentType: 'announcement',
    refreshInterval: 60,
    parser: 'rss',
    filters: { keywords: ['AI', 'machine learning', 'vulnerability', 'advisory', 'artificial intelligence'] },
    enabled: true
  },

  {
    id: 'whitehouse-ai',
    name: 'White House AI Policy',
    type: 'rss',
    url: 'https://www.whitehouse.gov/feed/',
    priority: 'medium',
    categories: ['Business'],
    contentType: 'announcement',
    refreshInterval: 240,
    parser: 'rss',
    filters: { keywords: ['artificial intelligence', 'AI', 'executive order', 'technology', 'innovation'] },
    enabled: true
  },

  {
    id: 'eu-ai-act',
    name: 'EU Digital Strategy',
    type: 'rss',
    url: 'https://digital-strategy.ec.europa.eu/en/rss.xml',
    priority: 'medium',
    categories: ['Business', 'Security'],
    contentType: 'news',
    refreshInterval: 240,
    parser: 'rss',
    filters: { keywords: ['artificial intelligence', 'AI Act', 'regulation', 'digital'] },
    enabled: true
  },

  {
    id: 'oecd-ai',
    name: 'OECD AI Policy',
    type: 'rss',
    url: 'https://www.oecd.org/en/rss/all.xml',
    priority: 'low',
    categories: ['Business'],
    contentType: 'news',
    refreshInterval: 360,
    parser: 'rss',
    filters: { keywords: ['artificial intelligence', 'AI', 'digital', 'technology policy'] },
    enabled: true
  },

  // ============== BENCHMARK LEADERBOARDS ==============

  {
    id: 'lmsys-arena',
    name: 'LMSYS Chatbot Arena',
    type: 'api',
    url: 'https://huggingface.co/spaces/lmsys/chatbot-arena-leaderboard',
    priority: 'high',
    categories: ['Models', 'Benchmarks'],
    contentType: 'benchmark',
    refreshInterval: 60,
    parser: 'lmsys',
    enabled: true
  },

  {
    id: 'open-llm-leaderboard',
    name: 'Open LLM Leaderboard',
    type: 'api',
    url: 'https://huggingface.co/api/spaces/open-llm-leaderboard/open_llm_leaderboard',
    priority: 'high',
    categories: ['Models', 'Research', 'Benchmarks'],
    contentType: 'benchmark',
    refreshInterval: 120,
    parser: 'openllm',
    enabled: true
  },

  {
    id: 'artificial-analysis',
    name: 'Artificial Analysis',
    type: 'api',
    url: 'https://artificialanalysis.ai/',
    priority: 'high',
    categories: ['Models', 'Tools', 'Benchmarks'],
    contentType: 'benchmark',
    refreshInterval: 120,
    parser: 'artificialanalysis',
    enabled: true
  },

  // ============== 2025 TOP STORIES (All high-impact sources) ==============

  {
    id: '2025-huggingface',
    name: '2025 HuggingFace Highlights',
    type: 'api',
    url: 'https://huggingface.co/api/daily_papers',
    priority: 'high',
    categories: ['2025'],
    contentType: 'paper',
    refreshInterval: 60,
    parser: 'huggingface',
    enabled: true
  },

  {
    id: '2025-reddit-ml',
    name: '2025 Top AI Discussions',
    type: 'json',
    url: 'https://www.reddit.com/r/MachineLearning/top.json?t=year&limit=30',
    priority: 'high',
    categories: ['2025'],
    contentType: 'discussion',
    refreshInterval: 120,
    parser: 'reddit',
    filters: { minScore: 100 },
    enabled: true
  },

  {
    id: '2025-techcrunch',
    name: '2025 AI Business News',
    type: 'rss',
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    priority: 'high',
    categories: ['2025'],
    contentType: 'news',
    refreshInterval: 120,
    parser: 'rss',
    enabled: true
  },

  // ============== DISABLED ==============

  {
    id: 'producthunt-ai',
    name: 'Product Hunt AI',
    type: 'json',
    url: 'https://www.producthunt.com/frontend/graphql',
    priority: 'low',
    categories: ['Tools', 'Business'],
    contentType: 'release',
    refreshInterval: 120,
    parser: 'producthunt',
    enabled: false  // Requires auth
  }
];

// Get sources by category
export const getSourcesForCategory = (category: string): SourceConfig[] => {
  return SOURCES.filter(s => s.enabled && s.categories.includes(category));
};

// Get all enabled sources
export const getEnabledSources = (): SourceConfig[] => {
  return SOURCES.filter(s => s.enabled);
};

// Get sources by priority
export const getSourcesByPriority = (priority: SourceConfig['priority']): SourceConfig[] => {
  return SOURCES.filter(s => s.enabled && s.priority === priority);
};

// Get source by ID
export const getSourceById = (id: string): SourceConfig | undefined => {
  return SOURCES.find(s => s.id === id);
};
