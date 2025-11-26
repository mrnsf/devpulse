import { Category, NewsResponse } from '../types';
import { scrapeCategory, forceRefreshCategory } from './scraper';

// Rate limiting with exponential backoff
let lastRequestTime = 0;
let requestInProgress = false;
let consecutiveFailures = 0;
let currentBackoffDelay = 2000; // Start with 2 seconds
const MIN_REQUEST_INTERVAL = 2000; // 2 seconds between requests
const MAX_BACKOFF_DELAY = 30000; // Max 30 seconds

// Exponential backoff handler
const handleRateLimitError = () => {
  consecutiveFailures++;
  currentBackoffDelay = Math.min(currentBackoffDelay * 2, MAX_BACKOFF_DELAY);
  console.log(`[RateLimit] Backing off: ${currentBackoffDelay}ms (failures: ${consecutiveFailures})`);
};

const resetBackoff = () => {
  consecutiveFailures = 0;
  currentBackoffDelay = MIN_REQUEST_INTERVAL;
};

export const checkRateLimit = (): { allowed: boolean; waitTime: number } => {
  if (requestInProgress) {
    return { allowed: false, waitTime: 0 };
  }
  const elapsed = Date.now() - lastRequestTime;
  const requiredInterval = consecutiveFailures > 0 ? currentBackoffDelay : MIN_REQUEST_INTERVAL;
  if (elapsed < requiredInterval) {
    return { allowed: false, waitTime: requiredInterval - elapsed };
  }
  return { allowed: true, waitTime: 0 };
};

export const isRequestInProgress = (): boolean => requestInProgress;

// Get current backoff status for UI display
export const getBackoffStatus = () => ({
  consecutiveFailures,
  currentDelay: currentBackoffDelay,
  isBackingOff: consecutiveFailures > 0
});

// Main news fetching function - uses the structured scraper
export const fetchAiNews = async (category: Category): Promise<NewsResponse> => {
  // Rate limit check
  const rateCheck = checkRateLimit();
  if (!rateCheck.allowed) {
    throw new Error(requestInProgress ? 'Request in progress' : `Rate limited - wait ${Math.ceil(rateCheck.waitTime / 1000)}s`);
  }

  requestInProgress = true;
  lastRequestTime = Date.now();

  try {
    console.log(`[Service] Fetching news for ${category}...`);

    // Use the structured scraper
    const response = await scrapeCategory(category);

    console.log(`[Service] Got ${response.items.length} items for ${category}`);

    // Success - reset backoff
    resetBackoff();
    requestInProgress = false;
    return response;

  } catch (error) {
    requestInProgress = false;

    // Check if it's a rate limit error (429 or similar)
    const errorMsg = (error as Error).message.toLowerCase();
    if (errorMsg.includes('rate') || errorMsg.includes('429') || errorMsg.includes('too many')) {
      handleRateLimitError();
    }

    console.error("News Fetch Error:", error);
    return {
      items: [
        {
          id: 'error',
          headline: 'Connection Error',
          date: 'Now',
          summary: 'Unable to fetch latest updates from news sources.',
          details: `Error: ${(error as Error).message}. Please check your network connection and try again.`,
          background: '',
          impact: consecutiveFailures > 0
            ? `Backing off for ${Math.ceil(currentBackoffDelay / 1000)}s due to rate limiting.`
            : 'Click refresh to try again.',
          tags: ['System'],
          sourceType: 'NEWS',
          upvotes: 0
        }
      ],
      sources: []
    };
  }
};

// Force refresh all sources
export const forceRefresh = async (category: Category): Promise<NewsResponse> => {
  requestInProgress = true;
  lastRequestTime = Date.now();

  try {
    const response = await forceRefreshCategory(category);
    requestInProgress = false;
    return response;
  } catch (error) {
    requestInProgress = false;
    throw error;
  }
};

// Playground function for custom prompts (still uses DeepSeek)
export const runPlaygroundPrompt = async (prompt: string): Promise<string> => {
  // Rate limit check
  const rateCheck = checkRateLimit();
  if (!rateCheck.allowed) {
    throw new Error(requestInProgress ? 'Request in progress' : `Rate limited - wait ${Math.ceil(rateCheck.waitTime / 1000)}s`);
  }

  requestInProgress = true;
  lastRequestTime = Date.now();

  try {
    // Dynamic import to avoid loading OpenAI if not needed
    const OpenAI = (await import('openai')).default;
    const client = new OpenAI({
      apiKey: 'sk-2e3aa1c94cd34512a1f2145cbf7cc525',
      baseURL: 'https://api.deepseek.com',
      dangerouslyAllowBrowser: true
    });

    const response = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful AI assistant for developers. Provide clear, technical, actionable responses.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });
    requestInProgress = false;
    return response.choices[0]?.message?.content || "No response generated.";
  } catch (e) {
    requestInProgress = false;
    return `Error: ${(e as Error).message}`;
  }
};
