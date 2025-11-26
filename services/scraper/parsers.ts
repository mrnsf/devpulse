// Parsers for different source types
import { SourceConfig, ScrapedItem, ContentType } from './types';

// CORS proxy for RSS feeds that don't support CORS
const CORS_PROXY = 'https://api.allorigins.win/raw?url=';

// Generic fetch with timeout and optional CORS proxy
const fetchWithTimeout = async (url: string, options: RequestInit = {}, timeout = 15000, useCorsProxy = false): Promise<Response> => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  const finalUrl = useCorsProxy ? CORS_PROXY + encodeURIComponent(url) : url;

  try {
    const response = await fetch(finalUrl, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

// ============== HUGGINGFACE PARSER ==============
export const parseHuggingFace = async (source: SourceConfig): Promise<ScrapedItem[]> => {
  const response = await fetchWithTimeout(source.url);
  if (!response.ok) throw new Error(`HF API: ${response.status}`);

  const data = await response.json();

  return data.slice(0, 30).map((paper: any) => ({
    sourceId: source.id,
    sourceName: source.name,
    contentType: 'paper' as ContentType,
    title: paper.title || paper.paper?.title || 'Untitled Paper',
    url: `https://huggingface.co/papers/${paper.paper?.id || ''}`,
    date: new Date(paper.publishedAt || Date.now()),
    summary: (paper.paper?.summary || paper.summary || '').substring(0, 300),
    author: paper.paper?.authors?.slice(0, 3).map((a: any) => a.name).join(', '),
    score: paper.paper?.upvotes || 0,
    tags: paper.paper?.ai_keywords?.slice(0, 5) || ['AI', 'Research'],
    raw: paper
  }));
};

// ============== GITHUB PARSER ==============
export const parseGitHub = async (source: SourceConfig): Promise<ScrapedItem[]> => {
  // Build query for AI repos updated in last 7 days
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const dateStr = weekAgo.toISOString().split('T')[0];

  const query = `pushed:>${dateStr}+stars:>50+(topic:llm+OR+topic:ai+OR+topic:machine-learning+OR+topic:gpt+OR+topic:langchain)`;
  const url = `${source.url}?q=${encodeURIComponent(query)}&sort=updated&order=desc&per_page=30`;

  const response = await fetchWithTimeout(url, {
    headers: { 'Accept': 'application/vnd.github.v3+json' }
  });
  if (!response.ok) throw new Error(`GitHub API: ${response.status}`);

  const data = await response.json();

  return (data.items || []).map((repo: any) => ({
    sourceId: source.id,
    sourceName: source.name,
    contentType: 'repo' as ContentType,
    title: `${repo.name}: ${repo.description?.substring(0, 80) || 'AI Repository'}`,
    url: repo.html_url,
    date: new Date(repo.pushed_at || repo.updated_at),
    summary: repo.description || 'Open source AI project',
    author: repo.owner?.login,
    score: repo.stargazers_count || 0,
    tags: [repo.language, 'GitHub', ...(repo.topics?.slice(0, 3) || [])].filter(Boolean),
    raw: repo
  }));
};

// ============== HACKER NEWS PARSER ==============
export const parseHackerNews = async (source: SourceConfig): Promise<ScrapedItem[]> => {
  // Fetch top story IDs
  const topRes = await fetchWithTimeout(`${source.url}/topstories.json`);
  const topIds = await topRes.json();

  // Fetch first 100 stories in parallel
  const storyPromises = topIds.slice(0, 100).map(async (id: number) => {
    try {
      const res = await fetch(`${source.url}/item/${id}.json`);
      return res.json();
    } catch {
      return null;
    }
  });

  const stories = (await Promise.all(storyPromises)).filter(Boolean);

  // Filter for AI-related content
  const keywords = source.filters?.keywords || [];
  const minScore = source.filters?.minScore || 0;

  const filtered = stories.filter((story: any) => {
    if (!story?.title) return false;
    if (story.score < minScore) return false;

    const titleLower = story.title.toLowerCase();
    return keywords.length === 0 || keywords.some(kw => titleLower.includes(kw.toLowerCase()));
  });

  return filtered.slice(0, 30).map((story: any) => ({
    sourceId: source.id,
    sourceName: source.name,
    contentType: 'discussion' as ContentType,
    title: story.title,
    url: story.url || `https://news.ycombinator.com/item?id=${story.id}`,
    date: new Date(story.time * 1000),
    summary: `${story.score} points | ${story.descendants || 0} comments`,
    author: story.by,
    score: story.score || 0,
    commentsCount: story.descendants || 0,
    tags: ['Hacker News', 'Discussion'],
    raw: story
  }));
};

// ============== REDDIT PARSER ==============
export const parseReddit = async (source: SourceConfig): Promise<ScrapedItem[]> => {
  const response = await fetchWithTimeout(source.url, {
    headers: { 'User-Agent': 'DevPulse/1.0' }
  }, 15000, true);  // Enable CORS proxy for Reddit
  if (!response.ok) throw new Error(`Reddit API: ${response.status}`);

  const data = await response.json();
  const posts = data.data?.children || [];
  const minScore = source.filters?.minScore || 0;

  return posts
    .filter((p: any) => (p.data?.score || 0) >= minScore)
    .slice(0, 25)
    .map((post: any) => {
      const p = post.data;
      return {
        sourceId: source.id,
        sourceName: source.name,
        contentType: 'discussion' as ContentType,
        title: p.title,
        url: `https://reddit.com${p.permalink}`,
        date: new Date(p.created_utc * 1000),
        summary: p.selftext?.substring(0, 200) || `${p.score} upvotes | ${p.num_comments} comments`,
        author: p.author,
        score: p.score || 0,
        commentsCount: p.num_comments || 0,
        tags: ['Reddit', `r/${p.subreddit}`],
        raw: p
      };
    });
};

// ============== RSS PARSER ==============
export const parseRSS = async (source: SourceConfig): Promise<ScrapedItem[]> => {
  const response = await fetchWithTimeout(source.url, {}, 15000, true); // Use CORS proxy
  const text = await response.text();

  const parser = new DOMParser();
  const xml = parser.parseFromString(text, 'text/xml');
  const items = xml.querySelectorAll('item');

  const results: ScrapedItem[] = [];
  const keywords = source.filters?.keywords || [];

  items.forEach((item, index) => {
    if (index >= 25) return;

    const title = item.querySelector('title')?.textContent || '';
    const link = item.querySelector('link')?.textContent || '';
    const description = item.querySelector('description')?.textContent || '';
    const pubDate = item.querySelector('pubDate')?.textContent;
    const creator = item.getElementsByTagNameNS('http://purl.org/dc/elements/1.1/', 'creator')[0]?.textContent;

    // Apply keyword filter if present
    if (keywords.length > 0) {
      const titleLower = title.toLowerCase();
      const descLower = description.toLowerCase();
      if (!keywords.some(kw => titleLower.includes(kw) || descLower.includes(kw))) {
        return;
      }
    }

    results.push({
      sourceId: source.id,
      sourceName: source.name,
      contentType: source.contentType,
      title: title.trim(),
      url: link.trim(),
      date: pubDate ? new Date(pubDate) : new Date(),
      summary: description.replace(/<[^>]*>/g, '').substring(0, 250),
      author: creator,
      score: 0,
      tags: [source.contentType, source.name.replace(/^The\s+/i, '').split(' ')[0]].filter(Boolean),
      raw: { title, link, description, pubDate }
    });
  });

  return results;
};

// ============== ATOM PARSER ==============
export const parseAtom = async (source: SourceConfig): Promise<ScrapedItem[]> => {
  const response = await fetchWithTimeout(source.url, {}, 15000, true);
  const text = await response.text();

  const parser = new DOMParser();
  const xml = parser.parseFromString(text, 'text/xml');
  const entries = xml.querySelectorAll('entry');

  const results: ScrapedItem[] = [];
  const keywords = source.filters?.keywords || [];

  entries.forEach((entry, index) => {
    if (index >= 25) return;

    const title = entry.querySelector('title')?.textContent || '';
    const link = entry.querySelector('link')?.getAttribute('href') || '';
    const summary = entry.querySelector('summary')?.textContent ||
                   entry.querySelector('content')?.textContent || '';
    const published = entry.querySelector('published')?.textContent ||
                     entry.querySelector('updated')?.textContent;
    const author = entry.querySelector('author name')?.textContent;

    // Apply keyword filter if present
    if (keywords.length > 0) {
      const titleLower = title.toLowerCase();
      if (!keywords.some(kw => titleLower.includes(kw))) {
        return;
      }
    }

    results.push({
      sourceId: source.id,
      sourceName: source.name,
      contentType: source.contentType,
      title: title.trim(),
      url: link.trim(),
      date: published ? new Date(published) : new Date(),
      summary: summary.replace(/<[^>]*>/g, '').substring(0, 250),
      author,
      score: 0,
      tags: [source.contentType, source.name.replace(/^The\s+/i, '').split(' ')[0]].filter(Boolean),
      raw: { title, link, summary, published }
    });
  });

  return results;
};

// ============== ARXIV PARSER ==============
export const parseArxiv = async (source: SourceConfig): Promise<ScrapedItem[]> => {
  const response = await fetchWithTimeout(source.url, {}, 15000, true);
  const text = await response.text();

  const parser = new DOMParser();
  const xml = parser.parseFromString(text, 'text/xml');
  const items = xml.querySelectorAll('item');

  const results: ScrapedItem[] = [];

  items.forEach((item, index) => {
    if (index >= 30) return;

    const title = item.querySelector('title')?.textContent?.replace(/\s+/g, ' ').trim() || '';
    const link = item.querySelector('link')?.textContent || '';
    const description = item.querySelector('description')?.textContent || '';
    const creator = item.getElementsByTagNameNS('http://purl.org/dc/elements/1.1/', 'creator')[0]?.textContent;

    // Extract arxiv ID
    const arxivId = link.match(/abs\/([^\s]+)/)?.[1] || '';

    results.push({
      sourceId: source.id,
      sourceName: source.name,
      contentType: 'paper' as ContentType,
      title: title.replace(/\(arXiv:.*?\)/, '').trim(),
      url: link,
      date: new Date(),
      summary: description.replace(/<[^>]*>/g, '').substring(0, 300),
      author: creator,
      score: 0,
      tags: ['ArXiv', 'Research', arxivId.split('.')[0] || 'Paper'],
      raw: { title, link, description, arxivId }
    });
  });

  return results;
};

// ============== LMSYS CHATBOT ARENA PARSER ==============
// Fetches LIVE data from the LMSYS Arena leaderboard
export const parseLMSYS = async (source: SourceConfig): Promise<ScrapedItem[]> => {
  try {
    // Fetch live leaderboard data from the LMSYS Chatbot Arena Gradio Space
    // The space has an API endpoint that returns JSON data
    const response = await fetchWithTimeout(
      'https://lmarena-ai-chatbot-arena-leaderboard.hf.space/api/elo_results',
      {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      },
      20000  // 20 second timeout
    );

    if (!response.ok) {
      // Try alternative endpoint - the Gradio component API
      const altResponse = await fetchWithTimeout(
        'https://lmarena-ai-chatbot-arena-leaderboard.hf.space/--replicas/iiv3e/api/predict',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            data: [],
            fn_index: 0
          })
        },
        15000
      );

      if (!altResponse.ok) {
        throw new Error(`LMSYS API error: ${response.status}`);
      }

      const altData = await altResponse.json();
      // Parse Gradio response format
      if (altData?.data?.[0]) {
        const tableData = altData.data[0];
        const models = tableData.slice(0, 15).map((row: any[], index: number) => ({
          rank: index + 1,
          name: row[0] || row[1] || 'Unknown',
          elo: parseInt(row[1]) || parseInt(row[2]) || 0,
          ci: row[3] || '-',
          votes: row[4] || '-'
        }));

        return [{
          sourceId: source.id,
          sourceName: source.name,
          contentType: 'benchmark' as ContentType,
          title: `LMSYS Chatbot Arena - Live Rankings (${new Date().toLocaleDateString()})`,
          url: 'https://lmarena.ai/?leaderboard',
          date: new Date(),
          summary: `Top models by ELO: ${models.slice(0, 3).map((m: any) => `${m.name} (${m.elo})`).join(', ')}`,
          author: 'LMSYS',
          score: 1000,
          tags: ['Benchmark', 'LLM', 'Rankings', 'ELO', 'Live'],
          isBenchmark: true,
          chartData: {
            type: 'table',
            headers: ['Rank', 'Model', 'ELO Score', '95% CI', 'Votes'],
            rows: models.map((m: any) => [m.rank, m.name, m.elo, m.ci, m.votes])
          },
          raw: { models, fetchedAt: new Date().toISOString() }
        }];
      }
    }

    const data = await response.json();

    // Parse the response - format depends on the API version
    let models: { rank: number; name: string; elo: number; ci?: string; votes?: string }[] = [];

    if (Array.isArray(data)) {
      // Array format: parse as leaderboard rows
      models = data.slice(0, 15).map((row: any, index: number) => ({
        rank: index + 1,
        name: row.model || row.Model || row[0] || 'Unknown',
        elo: Math.round(row.elo || row.ELO || row.rating || row[1] || 0),
        ci: row.ci || row.CI || row[2] || '-',
        votes: row.votes || row.num_battles || row[3] || '-'
      }));
    } else if (data.leaderboard) {
      // Object with leaderboard key
      models = data.leaderboard.slice(0, 15).map((row: any, index: number) => ({
        rank: index + 1,
        name: row.model || row.name || 'Unknown',
        elo: Math.round(row.elo || row.rating || 0),
        ci: row.ci || '-',
        votes: row.votes || '-'
      }));
    } else if (data.data) {
      // Gradio data format
      const tableData = data.data;
      models = tableData.slice(0, 15).map((row: any, index: number) => ({
        rank: index + 1,
        name: typeof row === 'object' ? (row.model || row[0]) : row,
        elo: typeof row === 'object' ? (row.elo || row[1] || 0) : 0,
        ci: typeof row === 'object' ? (row.ci || row[2] || '-') : '-',
        votes: typeof row === 'object' ? (row.votes || row[3] || '-') : '-'
      }));
    }

    if (models.length === 0) {
      throw new Error('No models parsed from LMSYS API response');
    }

    return [{
      sourceId: source.id,
      sourceName: source.name,
      contentType: 'benchmark' as ContentType,
      title: `LMSYS Chatbot Arena - Live Rankings (${new Date().toLocaleDateString()})`,
      url: 'https://lmarena.ai/?leaderboard',
      date: new Date(),
      summary: `Top models by ELO: ${models.slice(0, 3).map(m => `${m.name} (${m.elo})`).join(', ')}`,
      author: 'LMSYS',
      score: 1000,
      tags: ['Benchmark', 'LLM', 'Rankings', 'ELO', 'Live'],
      isBenchmark: true,
      chartData: {
        type: 'table',
        headers: ['Rank', 'Model', 'ELO Score', '95% CI', 'Votes'],
        rows: models.map(m => [m.rank, m.name, m.elo, m.ci, m.votes])
      },
      raw: { models, fetchedAt: new Date().toISOString() }
    }];
  } catch (error) {
    console.error('[LMSYS Parser] Live fetch failed:', error);
    // Return error state per user preference - NO fallback data
    return [{
      sourceId: source.id,
      sourceName: source.name,
      contentType: 'benchmark' as ContentType,
      title: 'LMSYS Chatbot Arena - Data Unavailable',
      url: 'https://lmarena.ai/?leaderboard',
      date: new Date(),
      summary: `Unable to fetch live data. Click to view on LMSYS website.`,
      author: 'LMSYS',
      score: 0,
      tags: ['Benchmark', 'Error', 'Retry'],
      isBenchmark: true,
      isError: true,
      chartData: {
        type: 'table',
        headers: ['Status'],
        rows: [['Live data temporarily unavailable. Visit lmarena.ai for current rankings.']]
      },
      raw: { error: String(error), fetchedAt: new Date().toISOString() }
    }];
  }
};

// ============== OPEN LLM LEADERBOARD PARSER ==============
// Fetches LIVE data from the HuggingFace Open LLM Leaderboard
export const parseOpenLLM = async (source: SourceConfig): Promise<ScrapedItem[]> => {
  try {
    // Try fetching from the Open LLM Leaderboard Gradio Space API
    // The leaderboard stores data in a Gradio component that can be queried
    const response = await fetchWithTimeout(
      'https://open-llm-leaderboard-open-llm-leaderboard.hf.space/api/models',
      {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      },
      20000
    );

    if (!response.ok) {
      // Try alternative: Query the Gradio queue API
      const altResponse = await fetchWithTimeout(
        'https://open-llm-leaderboard-open-llm-leaderboard.hf.space/api/predict',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            data: ["", [], [], [], false],
            fn_index: 2
          })
        },
        15000
      );

      if (!altResponse.ok) {
        // Final fallback: try the HuggingFace datasets API for leaderboard results
        const datasetResponse = await fetchWithTimeout(
          'https://huggingface.co/api/datasets/open-llm-leaderboard/contents/latest/leaderboard.json',
          { headers: { 'Accept': 'application/json' } },
          15000
        );

        if (!datasetResponse.ok) {
          throw new Error(`Open LLM API error: ${response.status}`);
        }

        const datasetData = await datasetResponse.json();
        // Parse dataset format
        const models = (datasetData.data || datasetData).slice(0, 15).map((row: any, index: number) => ({
          rank: index + 1,
          name: row.model || row.model_name || row[0] || 'Unknown',
          avg: row.average || row.avg || row[1] || 0,
          ifeval: row.ifeval || row.IFEval || row[2] || '-',
          bbh: row.bbh || row.BBH || row[3] || '-',
          math: row.math || row.MATH || row[4] || '-',
          gpqa: row.gpqa || row.GPQA || row[5] || '-',
          musr: row.musr || row.MUSR || row[6] || '-',
          mmlupro: row.mmlu_pro || row['MMLU-PRO'] || row[7] || '-'
        }));

        return [{
          sourceId: source.id,
          sourceName: source.name,
          contentType: 'benchmark' as ContentType,
          title: `Open LLM Leaderboard - Live Rankings (${new Date().toLocaleDateString()})`,
          url: 'https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard',
          date: new Date(),
          summary: `Top open models: ${models.slice(0, 3).map((m: any) => `${m.name} (${m.avg}%)`).join(', ')}`,
          author: 'HuggingFace',
          score: 800,
          tags: ['Benchmark', 'Open Source', 'LLM', 'Leaderboard', 'Live'],
          isBenchmark: true,
          chartData: {
            type: 'table',
            headers: ['Rank', 'Model', 'Average', 'IFEval', 'BBH', 'MATH', 'GPQA', 'MUSR', 'MMLU-PRO'],
            rows: models.map((m: any) => [m.rank, m.name, `${m.avg}%`, m.ifeval, m.bbh, m.math, m.gpqa, m.musr, m.mmlupro])
          },
          raw: { models, fetchedAt: new Date().toISOString() }
        }];
      }

      const altData = await altResponse.json();
      // Parse Gradio response format
      if (altData?.data?.[0]) {
        const tableData = altData.data[0];
        const models = (Array.isArray(tableData) ? tableData : []).slice(0, 15).map((row: any, index: number) => ({
          rank: index + 1,
          name: row[0] || row.model || 'Unknown',
          avg: parseFloat(row[1]) || row.average || 0,
          ifeval: row[2] || '-',
          bbh: row[3] || '-',
          math: row[4] || '-',
          gpqa: row[5] || '-',
          musr: row[6] || '-',
          mmlupro: row[7] || '-'
        }));

        return [{
          sourceId: source.id,
          sourceName: source.name,
          contentType: 'benchmark' as ContentType,
          title: `Open LLM Leaderboard - Live Rankings (${new Date().toLocaleDateString()})`,
          url: 'https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard',
          date: new Date(),
          summary: `Top open models: ${models.slice(0, 3).map((m: any) => `${m.name} (${m.avg}%)`).join(', ')}`,
          author: 'HuggingFace',
          score: 800,
          tags: ['Benchmark', 'Open Source', 'LLM', 'Leaderboard', 'Live'],
          isBenchmark: true,
          chartData: {
            type: 'table',
            headers: ['Rank', 'Model', 'Average', 'IFEval', 'BBH', 'MATH', 'GPQA', 'MUSR', 'MMLU-PRO'],
            rows: models.map((m: any) => [m.rank, m.name, `${m.avg}%`, m.ifeval, m.bbh, m.math, m.gpqa, m.musr, m.mmlupro])
          },
          raw: { models, fetchedAt: new Date().toISOString() }
        }];
      }
    }

    const data = await response.json();

    // Parse the response - handle multiple formats
    let models: { rank: number; name: string; avg: number; ifeval?: string; bbh?: string; math?: string; gpqa?: string; musr?: string; mmlupro?: string }[] = [];

    if (Array.isArray(data)) {
      models = data.slice(0, 15).map((row: any, index: number) => ({
        rank: index + 1,
        name: row.model || row.model_name || row.Model || row[0] || 'Unknown',
        avg: parseFloat(row.average || row.avg || row.Average || row[1]) || 0,
        ifeval: row.ifeval || row.IFEval || row[2] || '-',
        bbh: row.bbh || row.BBH || row[3] || '-',
        math: row.math || row.MATH || row[4] || '-',
        gpqa: row.gpqa || row.GPQA || row[5] || '-',
        musr: row.musr || row.MUSR || row[6] || '-',
        mmlupro: row.mmlu_pro || row['MMLU-PRO'] || row[7] || '-'
      }));
    } else if (data.leaderboard || data.models) {
      const sourceData = data.leaderboard || data.models;
      models = sourceData.slice(0, 15).map((row: any, index: number) => ({
        rank: index + 1,
        name: row.model || row.model_name || 'Unknown',
        avg: parseFloat(row.average || row.avg) || 0,
        ifeval: row.ifeval || '-',
        bbh: row.bbh || '-',
        math: row.math || '-',
        gpqa: row.gpqa || '-',
        musr: row.musr || '-',
        mmlupro: row.mmlu_pro || '-'
      }));
    } else if (data.data) {
      const tableData = data.data;
      models = tableData.slice(0, 15).map((row: any, index: number) => ({
        rank: index + 1,
        name: typeof row === 'object' ? (row.model || row[0]) : row,
        avg: typeof row === 'object' ? (parseFloat(row.average) || parseFloat(row[1]) || 0) : 0,
        ifeval: typeof row === 'object' ? (row.ifeval || row[2] || '-') : '-',
        bbh: typeof row === 'object' ? (row.bbh || row[3] || '-') : '-',
        math: typeof row === 'object' ? (row.math || row[4] || '-') : '-',
        gpqa: typeof row === 'object' ? (row.gpqa || row[5] || '-') : '-',
        musr: typeof row === 'object' ? (row.musr || row[6] || '-') : '-',
        mmlupro: typeof row === 'object' ? (row.mmlu_pro || row[7] || '-') : '-'
      }));
    }

    if (models.length === 0) {
      throw new Error('No models parsed from Open LLM API response');
    }

    return [{
      sourceId: source.id,
      sourceName: source.name,
      contentType: 'benchmark' as ContentType,
      title: `Open LLM Leaderboard - Live Rankings (${new Date().toLocaleDateString()})`,
      url: 'https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard',
      date: new Date(),
      summary: `Top open models: ${models.slice(0, 3).map(m => `${m.name} (${m.avg}%)`).join(', ')}`,
      author: 'HuggingFace',
      score: 800,
      tags: ['Benchmark', 'Open Source', 'LLM', 'Leaderboard', 'Live'],
      isBenchmark: true,
      chartData: {
        type: 'table',
        headers: ['Rank', 'Model', 'Average', 'IFEval', 'BBH', 'MATH', 'GPQA', 'MUSR', 'MMLU-PRO'],
        rows: models.map(m => [m.rank, m.name, `${m.avg}%`, m.ifeval, m.bbh, m.math, m.gpqa, m.musr, m.mmlupro])
      },
      raw: { models, fetchedAt: new Date().toISOString() }
    }];
  } catch (error) {
    console.error('[OpenLLM Parser] Live fetch failed:', error);
    // Return error state per user preference - NO fallback data
    return [{
      sourceId: source.id,
      sourceName: source.name,
      contentType: 'benchmark' as ContentType,
      title: 'Open LLM Leaderboard - Data Unavailable',
      url: 'https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard',
      date: new Date(),
      summary: `Unable to fetch live data. Click to view on HuggingFace.`,
      author: 'HuggingFace',
      score: 0,
      tags: ['Benchmark', 'Error', 'Retry'],
      isBenchmark: true,
      isError: true,
      chartData: {
        type: 'table',
        headers: ['Status'],
        rows: [['Live data temporarily unavailable. Visit HuggingFace for current rankings.']]
      },
      raw: { error: String(error), fetchedAt: new Date().toISOString() }
    }];
  }
};

// ============== ARTIFICIAL ANALYSIS PARSER ==============
// Fetches LIVE data from Artificial Analysis API performance metrics
export const parseArtificialAnalysis = async (source: SourceConfig): Promise<ScrapedItem[]> => {
  try {
    // Artificial Analysis has multiple endpoints for different data:
    // 1. Main leaderboard page (scrape HTML)
    // 2. API endpoint for provider data

    // Try fetching from their API endpoint first
    const response = await fetchWithTimeout(
      'https://artificialanalysis.ai/api/models',
      {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      },
      15000
    );

    if (!response.ok) {
      // Try scraping the HTML page via CORS proxy
      const proxyResponse = await fetchWithTimeout(
        CORS_PROXY + encodeURIComponent('https://artificialanalysis.ai/leaderboards/providers'),
        {},
        20000
      );

      if (!proxyResponse.ok) {
        throw new Error(`Artificial Analysis error: ${response.status}`);
      }

      const html = await proxyResponse.text();

      // Parse HTML to extract provider data
      // Look for data in JSON-LD or structured table data
      const providers = parseArtificialAnalysisHTML(html);

      if (providers.length === 0) {
        throw new Error('No providers parsed from HTML');
      }

      return [{
        sourceId: source.id,
        sourceName: source.name,
        contentType: 'benchmark' as ContentType,
        title: `AI API Performance Rankings - Live (${new Date().toLocaleDateString()})`,
        url: 'https://artificialanalysis.ai/',
        date: new Date(),
        summary: generateAASummary(providers),
        author: 'Artificial Analysis',
        score: 600,
        tags: ['Benchmark', 'API', 'Pricing', 'Performance', 'Live'],
        isBenchmark: true,
        chartData: {
          type: 'table',
          headers: ['Provider/Model', 'Latency (TTFT)', 'Speed (t/s)', 'Price/1M tokens'],
          rows: providers.slice(0, 12).map(p => [p.name, p.latency, p.speed, p.price])
        },
        raw: { providers, fetchedAt: new Date().toISOString() }
      }];
    }

    const data = await response.json();

    // Parse API response
    let providers: { name: string; latency: string; speed: string; price: string; quality?: string }[] = [];

    if (Array.isArray(data)) {
      providers = data.slice(0, 15).map((item: any) => ({
        name: item.model || item.name || item.provider || 'Unknown',
        latency: formatLatency(item.ttft || item.latency || item.time_to_first_token),
        speed: formatSpeed(item.output_speed || item.throughput || item.tokens_per_second),
        price: formatPrice(item.price || item.cost || item.price_per_million),
        quality: item.quality || item.score || '-'
      }));
    } else if (data.models || data.providers) {
      const sourceData = data.models || data.providers;
      providers = sourceData.slice(0, 15).map((item: any) => ({
        name: item.model || item.name || 'Unknown',
        latency: formatLatency(item.ttft || item.latency),
        speed: formatSpeed(item.output_speed || item.throughput),
        price: formatPrice(item.price || item.cost),
        quality: item.quality || '-'
      }));
    } else if (data.data) {
      providers = data.data.slice(0, 15).map((item: any) => ({
        name: item.model || item[0] || 'Unknown',
        latency: formatLatency(item.latency || item[1]),
        speed: formatSpeed(item.speed || item[2]),
        price: formatPrice(item.price || item[3]),
        quality: item.quality || item[4] || '-'
      }));
    }

    if (providers.length === 0) {
      throw new Error('No providers parsed from API response');
    }

    return [{
      sourceId: source.id,
      sourceName: source.name,
      contentType: 'benchmark' as ContentType,
      title: `AI API Performance Rankings - Live (${new Date().toLocaleDateString()})`,
      url: 'https://artificialanalysis.ai/',
      date: new Date(),
      summary: generateAASummary(providers),
      author: 'Artificial Analysis',
      score: 600,
      tags: ['Benchmark', 'API', 'Pricing', 'Performance', 'Live'],
      isBenchmark: true,
      chartData: {
        type: 'table',
        headers: ['Provider/Model', 'Latency (TTFT)', 'Speed (t/s)', 'Price/1M tokens', 'Quality'],
        rows: providers.slice(0, 12).map(p => [p.name, p.latency, p.speed, p.price, p.quality])
      },
      raw: { providers, fetchedAt: new Date().toISOString() }
    }];
  } catch (error) {
    console.error('[ArtificialAnalysis Parser] Live fetch failed:', error);
    // Return error state per user preference - NO fallback data
    return [{
      sourceId: source.id,
      sourceName: source.name,
      contentType: 'benchmark' as ContentType,
      title: 'Artificial Analysis - Data Unavailable',
      url: 'https://artificialanalysis.ai/',
      date: new Date(),
      summary: `Unable to fetch live data. Click to view on Artificial Analysis website.`,
      author: 'Artificial Analysis',
      score: 0,
      tags: ['Benchmark', 'Error', 'Retry'],
      isBenchmark: true,
      isError: true,
      chartData: {
        type: 'table',
        headers: ['Status'],
        rows: [['Live data temporarily unavailable. Visit artificialanalysis.ai for current metrics.']]
      },
      raw: { error: String(error), fetchedAt: new Date().toISOString() }
    }];
  }
};

// Helper function to parse HTML from Artificial Analysis
const parseArtificialAnalysisHTML = (html: string): { name: string; latency: string; speed: string; price: string }[] => {
  const providers: { name: string; latency: string; speed: string; price: string }[] = [];

  try {
    // Try to extract JSON-LD data first
    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (jsonLdMatch) {
      const jsonLd = JSON.parse(jsonLdMatch[1]);
      if (jsonLd.itemListElement) {
        return jsonLd.itemListElement.slice(0, 15).map((item: any) => ({
          name: item.name || item.item?.name || 'Unknown',
          latency: item.latency || '-',
          speed: item.speed || '-',
          price: item.price || '-'
        }));
      }
    }

    // Try to find data in script tags with __NEXT_DATA__ or similar
    const nextDataMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (nextDataMatch) {
      const nextData = JSON.parse(nextDataMatch[1]);
      const pageProps = nextData?.props?.pageProps;
      if (pageProps?.models || pageProps?.providers) {
        const data = pageProps.models || pageProps.providers;
        return data.slice(0, 15).map((item: any) => ({
          name: item.model || item.name || 'Unknown',
          latency: formatLatency(item.ttft || item.latency),
          speed: formatSpeed(item.output_speed || item.throughput),
          price: formatPrice(item.price || item.cost)
        }));
      }
    }

    // Fallback: Parse HTML table rows
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const rows = doc.querySelectorAll('table tr, [class*="row"], [class*="item"]');

    rows.forEach((row) => {
      const cells = row.querySelectorAll('td, [class*="cell"]');
      if (cells.length >= 3) {
        providers.push({
          name: cells[0]?.textContent?.trim() || 'Unknown',
          latency: cells[1]?.textContent?.trim() || '-',
          speed: cells[2]?.textContent?.trim() || '-',
          price: cells[3]?.textContent?.trim() || '-'
        });
      }
    });
  } catch (parseError) {
    console.error('[ArtificialAnalysis] HTML parsing error:', parseError);
  }

  return providers;
};

// Helper to format latency values
const formatLatency = (value: any): string => {
  if (!value || value === '-') return '-';
  const num = parseFloat(value);
  if (isNaN(num)) return String(value);
  if (num < 1) return `${Math.round(num * 1000)}ms`;
  return `${num.toFixed(2)}s`;
};

// Helper to format speed values
const formatSpeed = (value: any): string => {
  if (!value || value === '-') return '-';
  const num = parseFloat(value);
  if (isNaN(num)) return String(value);
  return `${Math.round(num)} t/s`;
};

// Helper to format price values
const formatPrice = (value: any): string => {
  if (!value || value === '-') return '-';
  const num = parseFloat(value);
  if (isNaN(num)) return String(value);
  if (num < 0.01) return `$${num.toFixed(4)}`;
  if (num < 1) return `$${num.toFixed(3)}`;
  return `$${num.toFixed(2)}`;
};

// Generate a summary for Artificial Analysis data
const generateAASummary = (providers: { name: string; latency: string; speed: string; price: string }[]): string => {
  if (providers.length === 0) return 'No provider data available';

  // Find fastest, cheapest, etc.
  let fastest = providers[0];
  let cheapest = providers[0];

  providers.forEach(p => {
    const lat = parseFloat(p.latency) || 9999;
    const fastestLat = parseFloat(fastest.latency) || 9999;
    if (lat < fastestLat) fastest = p;

    const price = parseFloat(p.price.replace('$', '')) || 9999;
    const cheapestPrice = parseFloat(cheapest.price.replace('$', '')) || 9999;
    if (price < cheapestPrice) cheapest = p;
  });

  return `Fastest: ${fastest.name} (${fastest.latency}). Best value: ${cheapest.name} (${cheapest.price}/M). ${providers.length} providers tracked.`;
};

// ============== PARSER REGISTRY ==============
export const PARSERS: Record<string, (source: SourceConfig) => Promise<ScrapedItem[]>> = {
  huggingface: parseHuggingFace,
  github: parseGitHub,
  hackernews: parseHackerNews,
  reddit: parseReddit,
  rss: parseRSS,
  atom: parseAtom,
  arxiv: parseArxiv,
  lmsys: parseLMSYS,
  openllm: parseOpenLLM,
  artificialanalysis: parseArtificialAnalysis
};

// Get parser for source
export const getParser = (parserName: string) => {
  return PARSERS[parserName] || parseRSS; // Default to RSS parser
};
