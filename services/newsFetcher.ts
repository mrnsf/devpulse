// Real news fetching from multiple APIs
// Fetches actual current news and returns formatted NewsItems

import { NewsItem, Category, NewsResponse } from '../types';

// Fetch HuggingFace daily papers (works without CORS proxy - CORS enabled)
export const fetchHuggingFacePapers = async (): Promise<NewsItem[]> => {
  try {
    console.log('[HF Papers] Fetching...');
    const response = await fetch('https://huggingface.co/api/daily_papers', {
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error(`HF API failed: ${response.status}`);

    const data = await response.json();
    console.log('[HF Papers] Got', data.length, 'papers');

    return data.slice(0, 20).map((paper: any, index: number) => {
      const title = paper.title || paper.paper?.title || 'Research Paper';
      const summary = paper.paper?.summary || paper.summary || '';
      const paperId = paper.paper?.id || '';
      const publishedAt = paper.publishedAt || paper.paper?.publishedAt;

      return {
        id: `hf-${paperId}-${index}`,
        headline: title,
        date: publishedAt ? new Date(publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Today',
        summary: summary.substring(0, 250) + (summary.length > 250 ? '...' : '') || 'Click to read more about this research.',
        details: summary || 'Research paper from Hugging Face daily papers.',
        background: `Authors: ${paper.paper?.authors?.slice(0, 3).map((a: any) => a.name).join(', ') || 'Various researchers'}`,
        impact: `ArXiv ID: ${paperId}. Published on Hugging Face Papers.`,
        tags: paper.paper?.ai_keywords?.slice(0, 4) || ['AI', 'Research', 'ML', 'Paper'],
        sourceType: 'PAPER' as const,
        upvotes: paper.paper?.upvotes || 0,
        link: `https://huggingface.co/papers/${paperId}`
      };
    });
  } catch (error) {
    console.error('[HF Papers] Failed:', error);
    return [];
  }
};

// Fetch GitHub trending AI repos (works without CORS proxy - CORS enabled)
export const fetchGitHubTrending = async (): Promise<NewsItem[]> => {
  try {
    console.log('[GitHub] Fetching...');
    // Get repos with AI topics, sorted by stars, recently updated
    const response = await fetch(
      `https://api.github.com/search/repositories?q=topic:llm+OR+topic:ai+OR+topic:machine-learning+OR+topic:chatgpt+pushed:>2024-01-01&sort=updated&order=desc&per_page=20`,
      {
        headers: { 'Accept': 'application/vnd.github.v3+json' },
        signal: AbortSignal.timeout(15000)
      }
    );

    if (!response.ok) throw new Error(`GitHub API failed: ${response.status}`);

    const data = await response.json();
    console.log('[GitHub] Got', data.items?.length, 'repos');

    return (data.items || []).slice(0, 20).map((repo: any, index: number) => ({
      id: `gh-${repo.id}-${index}`,
      headline: `${repo.name}: ${repo.description?.substring(0, 100) || 'Open source AI project'}`,
      date: new Date(repo.pushed_at || repo.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      summary: repo.description || 'An open-source AI/ML project on GitHub.',
      details: `${repo.full_name} - ${repo.description || 'No description'}.\n\nLanguage: ${repo.language || 'Multiple'}.\nStars: ${repo.stargazers_count?.toLocaleString() || 0}.\nForks: ${repo.forks_count?.toLocaleString() || 0}.\nLast updated: ${new Date(repo.pushed_at).toLocaleDateString()}`,
      background: `Created by ${repo.owner?.login}. License: ${repo.license?.name || 'Not specified'}.`,
      impact: `${repo.stargazers_count?.toLocaleString() || 0} stars, ${repo.forks_count?.toLocaleString() || 0} forks, ${repo.open_issues_count || 0} open issues.`,
      tags: [repo.language || 'Code', 'GitHub', ...(repo.topics?.slice(0, 2) || ['Open Source'])].filter(Boolean).slice(0, 4),
      sourceType: 'GITHUB' as const,
      upvotes: repo.stargazers_count || 0,
      link: repo.html_url
    }));
  } catch (error) {
    console.error('[GitHub] Failed:', error);
    return [];
  }
};

// Fetch Hacker News AI stories (works without CORS proxy - CORS enabled)
export const fetchHackerNews = async (): Promise<NewsItem[]> => {
  try {
    console.log('[HN] Fetching...');
    // Get top stories
    const topStoriesRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json', {
      signal: AbortSignal.timeout(10000)
    });
    const topStoryIds = await topStoriesRes.json();

    // Fetch first 100 stories to filter for AI content
    const storyPromises = topStoryIds.slice(0, 100).map(async (id: number) => {
      try {
        const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
        return res.json();
      } catch {
        return null;
      }
    });

    const stories = await Promise.all(storyPromises);

    // Filter for AI-related stories with broader keywords
    const aiKeywords = ['ai', 'llm', 'gpt', 'claude', 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini',
                        'machine learning', 'neural', 'transformer', 'model', 'chatgpt', 'copilot', 'agent',
                        'diffusion', 'stable', 'midjourney', 'llama', 'hugging', 'pytorch', 'tensorflow',
                        'nvidia', 'cuda', 'gpu', 'inference', 'training', 'fine-tun', 'rag', 'embedding',
                        'vector', 'langchain', 'autogen', 'crewai', 'agi', 'artificial'];

    const aiStories = stories.filter((story: any) => {
      if (!story || !story.title) return false;
      const titleLower = story.title.toLowerCase();
      return aiKeywords.some(kw => titleLower.includes(kw));
    });

    console.log('[HN] Found', aiStories.length, 'AI stories out of', stories.length);

    return aiStories.slice(0, 15).map((story: any, index: number) => ({
      id: `hn-${story.id}-${index}`,
      headline: story.title,
      date: new Date(story.time * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      summary: `${story.score} points | ${story.descendants || 0} comments on Hacker News`,
      details: story.text ? story.text.replace(/<[^>]*>/g, '') : `A popular discussion on Hacker News with ${story.score} points and ${story.descendants || 0} comments.`,
      background: `Posted by ${story.by} on Hacker News`,
      impact: `${story.score} upvotes from the HN community. ${story.descendants || 0} comments.`,
      tags: ['Hacker News', 'Discussion', 'Tech'],
      sourceType: 'NEWS' as const,
      upvotes: story.score || 0,
      link: story.url || `https://news.ycombinator.com/item?id=${story.id}`
    }));
  } catch (error) {
    console.error('[HN] Failed:', error);
    return [];
  }
};

// Fetch Reddit AI posts (works without CORS proxy for .json endpoints)
export const fetchRedditAI = async (): Promise<NewsItem[]> => {
  try {
    console.log('[Reddit] Fetching...');
    const response = await fetch('https://www.reddit.com/r/MachineLearning/hot.json?limit=20', {
      headers: { 'User-Agent': 'DevPulse/1.0' },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) throw new Error(`Reddit API failed: ${response.status}`);

    const data = await response.json();
    const posts = data.data?.children || [];

    console.log('[Reddit] Got', posts.length, 'posts');

    return posts.slice(0, 15).map((post: any, index: number) => {
      const p = post.data;
      return {
        id: `reddit-${p.id}-${index}`,
        headline: p.title,
        date: new Date(p.created_utc * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        summary: `${p.score} upvotes | ${p.num_comments} comments on r/${p.subreddit}`,
        details: p.selftext?.substring(0, 500) || `Discussion on r/${p.subreddit} with ${p.score} upvotes.`,
        background: `Posted by u/${p.author} on r/${p.subreddit}`,
        impact: `${p.score} upvotes, ${p.num_comments} comments`,
        tags: ['Reddit', 'r/MachineLearning', 'Discussion'],
        sourceType: 'NEWS' as const,
        upvotes: p.score || 0,
        link: `https://reddit.com${p.permalink}`
      };
    });
  } catch (error) {
    console.error('[Reddit] Failed:', error);
    return [];
  }
};

// Fetch from multiple Reddit AI subreddits
export const fetchRedditMultiple = async (): Promise<NewsItem[]> => {
  const subreddits = ['LocalLLaMA', 'artificial', 'singularity'];
  const allPosts: NewsItem[] = [];

  for (const sub of subreddits) {
    try {
      const response = await fetch(`https://www.reddit.com/r/${sub}/hot.json?limit=10`, {
        headers: { 'User-Agent': 'DevPulse/1.0' },
        signal: AbortSignal.timeout(8000)
      });

      if (!response.ok) continue;

      const data = await response.json();
      const posts = data.data?.children || [];

      posts.slice(0, 8).forEach((post: any, index: number) => {
        const p = post.data;
        allPosts.push({
          id: `reddit-${sub}-${p.id}-${index}`,
          headline: p.title,
          date: new Date(p.created_utc * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          summary: `${p.score} upvotes | ${p.num_comments} comments on r/${sub}`,
          details: p.selftext?.substring(0, 500) || `Discussion on r/${sub}`,
          background: `Posted by u/${p.author}`,
          impact: `${p.score} upvotes, ${p.num_comments} comments`,
          tags: ['Reddit', `r/${sub}`, 'Discussion'],
          sourceType: 'NEWS' as const,
          upvotes: p.score || 0,
          link: `https://reddit.com${p.permalink}`
        });
      });
    } catch {
      continue;
    }
  }

  console.log('[Reddit Multi] Got', allPosts.length, 'posts total');
  return allPosts;
};

// Fetch news by category - each category gets different sources
export const fetchNewsForCategory = async (category: Category): Promise<NewsResponse> => {
  console.log(`[NewsFetcher] ========== Fetching news for ${category} ==========`);

  let fetchPromises: Promise<NewsItem[]>[] = [];

  switch (category) {
    case Category.MODELS:
      // Models: HuggingFace papers + Reddit LocalLLaMA + HN
      fetchPromises = [
        fetchHuggingFacePapers(),
        fetchRedditMultiple(),
        fetchHackerNews(),
      ];
      break;

    case Category.TOOLS:
      // Tools: GitHub trending + Reddit + HN
      fetchPromises = [
        fetchGitHubTrending(),
        fetchRedditAI(),
        fetchHackerNews(),
      ];
      break;

    case Category.RESEARCH:
      // Research: HuggingFace papers + Reddit ML + HN
      fetchPromises = [
        fetchHuggingFacePapers(),
        fetchRedditAI(),
        fetchHackerNews(),
      ];
      break;

    case Category.BUSINESS:
      // Business: HN + Reddit + HuggingFace
      fetchPromises = [
        fetchHackerNews(),
        fetchRedditMultiple(),
        fetchHuggingFacePapers(),
      ];
      break;

    case Category.SECURITY:
      // Security: HN + Reddit + GitHub
      fetchPromises = [
        fetchHackerNews(),
        fetchRedditAI(),
        fetchGitHubTrending(),
      ];
      break;

    default:
      fetchPromises = [
        fetchHuggingFacePapers(),
        fetchGitHubTrending(),
        fetchHackerNews(),
        fetchRedditAI(),
      ];
  }

  const results = await Promise.allSettled(fetchPromises);

  let allItems: NewsItem[] = [];
  results.forEach((result, i) => {
    if (result.status === 'fulfilled') {
      console.log(`[NewsFetcher] Source ${i}: ${result.value.length} items`);
      allItems.push(...result.value);
    } else {
      console.error(`[NewsFetcher] Source ${i} failed:`, result.reason);
    }
  });

  // Deduplicate by headline (first 40 chars)
  const seen = new Set<string>();
  const uniqueItems = allItems.filter(item => {
    const key = item.headline.toLowerCase().substring(0, 40);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Sort by upvotes (engagement) and take top items
  const sortedItems = uniqueItems
    .sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0))
    .slice(0, 25);

  console.log(`[NewsFetcher] ========== Returning ${sortedItems.length} items for ${category} ==========`);

  return {
    items: sortedItems,
    sources: sortedItems.map(item => ({
      uri: item.link || '#',
      title: item.headline.substring(0, 50)
    }))
  };
};
