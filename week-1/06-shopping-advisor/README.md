# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

Express REST API powered by LangChain `createAgent`, `ChatGoogle`, `TavilySearch`, and Zod-validated internal catalogue tools (`search_product`, `filter_products`, `check_stock`, and bonus `calculate_bundle_cost`).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Gemini and Tavily API keys:
   ```bash
   cp .env.example .env
   ```
3. Run tests or start the server:
   ```bash
   npm test
   npm start
   ```

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `8086` | HTTP server port |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key |
| `TAVILY_API_KEY` | Yes | — | Tavily Search API key |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model ID |
| `GEMINI_TEMPERATURE` | No | `0.2` | Sampling temperature (`0`–`2`) |
| `GEMINI_MAX_OUTPUT_TOKENS` | No | `2048` | Max output tokens (`1`–`8192`) |
| `TAVILY_MAX_RESULTS` | No | `5` | Max Tavily search results (`1`–`20`) |
| `TAVILY_TOPIC` | No | `general` | Tavily topic (`general`, `news`, `finance`) |
| `TAVILY_SEARCH_DEPTH` | No | `basic` | Tavily search depth (`basic`, `advanced`) |

## API Endpoint

### `POST /shopping/chat`

- **Request Body (`application/json`):**
  ```json
  {
    "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"
  }
  ```
- **200 OK:** `{ "response": "..." }`
- **400 Bad Request:** `{ "error": "..." }`
- **502 Bad Gateway:** `{ "error": "AI service failed" }`

## Verification Screenshots

- **MacBook Air Price (`200 OK`):** ![MacBook Air price](./screenshots/01-macbook-air-price.png)
- **Laptops Under INR 60,000 (`200 OK`):** ![Laptops under 60000](./screenshots/02-laptops-under-60k.png)
- **Dell Inspiron Stock (`200 OK`):** ![Dell Inspiron stock](./screenshots/03-dell-inspiron-stock.png)
- **Recommend 16GB Within INR 60,000 (`200 OK`):** ![Recommend 16GB within 60000](./screenshots/04-recommend-16gb-within-60k.png)
- **Compare ASUS Vivobook Online (`200 OK`):** ![Compare ASUS Vivobook online](./screenshots/05-compare-vivobook-online.png)
- **Bundle Within INR 60,000 (`200 OK`):** ![Bundle within 60000](./screenshots/06-bonus-bundle-within-60k.png)
- **Direct Answer — Operating System (`200 OK`):** ![Direct answer OS](./screenshots/07-direct-answer-os.png)
