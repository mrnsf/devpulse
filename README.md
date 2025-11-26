# DevPulse AI Hub

**Real-time AI Intelligence Aggregator** - A production-grade news feed for AI engineers powered by AI agents, Docker, and intelligent scraping.

## 🚀 Overview

DevPulse AI Hub is a specialized intelligence platform that aggregates high-impact technical updates from across the AI ecosystem. It uses autonomous AI agents to scrape, analyze, and curate content from frontier labs, research papers, GitHub trending, and startup news.

### Key Features

- **🤖 AI Agent Architecture**: Each news source has a dedicated agent with specialized scraping logic
- **🐳 Docker-based**: Fully containerized with PostgreSQL, Redis, and Node.js services
- **💾 Persistent Storage**: All news items and upvotes stored in PostgreSQL
- **⚡ Redis Caching**: 15-minute cache for blazing-fast API responses
- **📊 Smart Upvoting**: User-based voting system to surface the best content
- **🔄 Auto-scraping**: Background scheduler runs every 30 minutes
- **📡 Real-time Sources**: Tracks HuggingFace, GitHub, ArXiv, frontier lab blogs, and startup funding

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       Frontend (React)                      │
│                     Port 3000 (Vite)                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ HTTP API
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend API (Express)                     │
│                       Port 3001                             │
├─────────────────────────────────────────────────────────────┤
│  Endpoints:                                                 │
│   GET  /api/news/:category                                  │
│   POST /api/upvote                                          │
│   POST /api/scrape/:category                                │
│   GET  /api/sources                                         │
└─────────────┬─────────────────────┬─────────────────────────┘
              │                     │
         ┌────▼────┐           ┌────▼────┐
         │  Redis  │           │ Postgres│
         │  Cache  │           │   DB    │
         │ Port    │           │ Port    │
         │  6379   │           │  5432   │
         └─────────┘           └─────────┘
              ▲                     ▲
              │                     │
              └─────────┬───────────┘
                        │
         ┌──────────────▼──────────────┐
         │   Agent Coordinator         │
         │   (Background Service)      │
         ├─────────────────────────────┤
         │  • HuggingFace Agent        │
         │  • GitHub Agent             │
         │  • ArXiv Agent              │
         │  • Frontier Labs Agent      │
         │  • Startup Agent            │
         │                             │
         │  Runs every 30 minutes      │
         └─────────────────────────────┘
```

### Agent System

Each agent (`HuggingFaceAgent`, `GitHubAgent`, `ArXivAgent`, etc.) extends `BaseAgent` and implements:

1. **Scraping**: HTML parsing with Cheerio + HTTP requests with Axios
2. **AI Analysis**: Uses Google Gemini API to extract structured data
3. **Enrichment**: Generates detailed technical summaries, impact analysis, and tags
4. **Deduplication**: Tracks external IDs to prevent duplicate entries

## 📦 Installation & Setup

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local development)
- Google Gemini API Key ([Get one here](https://ai.google.dev/))

### Quick Start with Docker

1. **Clone the repository**
   ```bash
   cd devpulse-ai-hub
   ```

2. **Set up environment variables**
   ```bash
   # Create backend .env
   cp backend/.env.example backend/.env

   # Add your Gemini API key to backend/.env
   # GEMINI_API_KEY=your_actual_api_key_here
   ```

3. **Start all services with Docker Compose**
   ```bash
   docker-compose up -d
   ```

   This will start:
   - PostgreSQL (port 5432)
   - Redis (port 6379)
   - Backend API (port 3001)
   - Agent Coordinator (background service)

4. **Start the frontend**
   ```bash
   npm install
   npm run dev
   ```

   Frontend will be available at `http://localhost:3000`

### Database Initialization

The PostgreSQL database is automatically initialized with the schema on first startup. The schema includes:

- `sources` - News sources to scrape
- `news_items` - Scraped and enriched news articles
- `upvotes` - User voting data
- `agent_jobs` - Scraping job logs

Default sources are pre-populated for all categories.

## 🔧 Development

### Local Backend Development (without Docker)

1. **Start PostgreSQL and Redis locally**
   ```bash
   # Using Homebrew on macOS
   brew services start postgresql@16
   brew services start redis
   ```

2. **Create database**
   ```bash
   createdb devpulse
   psql devpulse < backend/database/schema.sql
   ```

3. **Run backend**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

4. **Run agent coordinator (separate terminal)**
   ```bash
   cd backend
   npm run agents:start
   ```

### Project Structure

```
devpulse-ai-hub/
├── backend/
│   ├── src/
│   │   ├── agents/
│   │   │   ├── base.ts                 # Base agent class
│   │   │   ├── coordinator.ts          # Agent scheduler
│   │   │   ├── huggingface-agent.ts
│   │   │   ├── github-agent.ts
│   │   │   ├── arxiv-agent.ts
│   │   │   ├── frontier-labs-agent.ts
│   │   │   └── startup-agent.ts
│   │   ├── database/
│   │   │   └── client.ts               # PostgreSQL client
│   │   ├── cache/
│   │   │   └── redis.ts                # Redis cache manager
│   │   ├── types.ts                    # Shared TypeScript types
│   │   └── server.ts                   # Express API server
│   ├── database/
│   │   └── schema.sql                  # Database schema
│   ├── Dockerfile
│   ├── Dockerfile.agents
│   ├── package.json
│   └── tsconfig.json
├── components/                         # React components
├── services/
│   ├── apiService.ts                   # Backend API client
│   └── geminiService.ts                # (Legacy) Direct Gemini calls
├── docker-compose.yml
├── App.tsx
├── types.ts
├── package.json
└── README.md
```

## 🤖 Agent Details

### HuggingFace Agent
- **Scrapes**: HuggingFace Daily Papers & Models
- **Enrichment**: Parameter counts, architectures, benchmark scores
- **Tags**: Model size (7B, 70B), type (LLM, Vision, MoE)

### GitHub Agent
- **Scrapes**: GitHub Trending (Python, TypeScript)
- **Enrichment**: Framework details, dependencies, use cases
- **Tags**: Language, framework type (RAG, Agent, LLM)

### ArXiv Agent
- **Scrapes**: ArXiv recent papers (cs.AI, cs.LG)
- **Enrichment**: Methodology, experimental results, theoretical advances
- **Tags**: Research areas (Reasoning, Multimodal, RL)

### Frontier Labs Agent
- **Scrapes**: OpenAI, Anthropic, Google DeepMind blogs
- **Method**: AI-powered web search via Gemini API
- **Enrichment**: Full technical details from blog posts

### Startup Agent
- **Scrapes**: TechCrunch, YC launches, funding announcements
- **Enrichment**: Funding amounts, investors, technology focus
- **Tags**: Funding stage (Seed, Series A/B), tech category

## 📡 API Reference

### Get News by Category

```
GET /api/news/:category
```

**Categories**: `Model Releases`, `New Startups`, `GitHub Trending`, `Global Research`, `Industry News`, `Security & Safety`

**Response**:
```json
{
  "items": [
    {
      "id": "uuid",
      "headline": "GPT-5 Released with 10T Parameters",
      "summary": "OpenAI announces...",
      "details": "Technical deep dive...",
      "background": "Following GPT-4...",
      "impact": "Game-changing for developers because...",
      "tags": ["LLM", "10T", "OpenAI"],
      "sourceType": "NEWS",
      "sourceUrl": "https://...",
      "publishedAt": "2025-01-15T10:00:00Z",
      "upvotes": 342
    }
  ],
  "sources": [
    { "uri": "https://huggingface.co", "title": "HuggingFace" }
  ]
}
```

### Upvote/Downvote

```
POST /api/upvote
```

**Body**:
```json
{
  "newsItemId": "uuid",
  "action": "add" | "remove"
}
```

### Trigger Manual Scrape

```
POST /api/scrape/:category
```

Triggers an immediate scrape for the specified category.

## 🔐 Environment Variables

### Backend (`backend/.env`)

```env
DATABASE_URL=postgresql://devpulse:password@localhost:5432/devpulse
REDIS_URL=redis://localhost:6379
GEMINI_API_KEY=your_gemini_api_key
PORT=3001
NODE_ENV=development
```

### Frontend (`.env.local`)

```env
VITE_API_URL=http://localhost:3001/api
```

## 🚢 Production Deployment

### Using Docker Compose (Recommended)

1. Update `docker-compose.yml` with production credentials
2. Set `NODE_ENV=production` in environment
3. Use a reverse proxy (nginx) for SSL termination
4. Configure persistent volumes for data

```bash
docker-compose -f docker-compose.yml up -d
```

### Manual Deployment

1. Build frontend: `npm run build` (outputs to `dist/`)
2. Build backend: `cd backend && npm run build`
3. Deploy `dist/` to CDN or static hosting
4. Deploy backend to Node.js hosting (AWS, Railway, Render, etc.)
5. Configure PostgreSQL and Redis instances

## 🎯 Roadmap

- [ ] User authentication & personalized feeds
- [ ] Email/Slack notifications for high-impact news
- [ ] Sentiment analysis on news items
- [ ] Export to PDF/Markdown
- [ ] Search and filtering
- [ ] Admin dashboard for source management
- [ ] API rate limiting
- [ ] WebSocket for real-time updates

## 📄 License

MIT License - see LICENSE file

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 🙏 Acknowledgments

- **Google Gemini API** - AI-powered content analysis
- **HuggingFace** - Daily papers and model tracking
- **GitHub** - Trending repository data
- **ArXiv** - Academic research papers

---

**Built with ❤️ for the AI engineering community**
