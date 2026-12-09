# Assignment 03 — AI Career Research Assistant

Express REST API powered by LangChain `createAgent`, `ChatGoogle`, and `TavilySearch` that researches current role requirements and generates a structured learning roadmap grounded in retrieved sources.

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
| `PORT` | No | `8083` | HTTP server port |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key |
| `TAVILY_API_KEY` | Yes | — | Tavily Search API key |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model ID |
| `GEMINI_TEMPERATURE` | No | `0.2` | Sampling temperature (`0`–`2`) |
| `GEMINI_MAX_OUTPUT_TOKENS` | No | `2048` | Max output tokens (`1`–`8192`) |
| `TAVILY_MAX_RESULTS` | No | `5` | Max Tavily search results (`1`–`20`) |
| `TAVILY_TOPIC` | No | `general` | Tavily topic (`general`, `news`, `finance`) |
| `TAVILY_SEARCH_DEPTH` | No | `basic` | Tavily search depth (`basic`, `advanced`) |

## API Endpoint

### `POST /career/analyze`

- **Request Body (`application/json`):**
  ```json
  {
    "targetRole": "Backend Developer",
    "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
    "experienceLevel": "Fresher",
    "location": "India"
  }
  ```
  Optional bonus field: `weeksAvailable` (integer `1`–`52`, defaults to `4`).
- **200 OK:** `{ "response": "..." }`
- **400 Bad Request:** `{ "error": "..." }`
- **502 Bad Gateway:** `{ "error": "AI service failed" }`

## Verification Screenshots

- **Frontend Role + React Skills (`200 OK`):** ![Frontend React](./screenshots/01-frontend-react.png)
- **Backend Role + Node.js Skills (`200 OK`):** ![Backend Node](./screenshots/02-backend-node.png)
- **AI Engineer Beginner (`200 OK`):** ![AI Engineer Beginner](./screenshots/03-ai-engineer-beginner.png)
- **Different Location — Berlin (`200 OK`):** ![Different Location Berlin](./screenshots/04-different-location-berlin.png)
- **Missing Target Role (`400 Bad Request`):** ![Missing targetRole](./screenshots/05-missing-target-role-400.png)
- **Terminal Tool Execution Logs:** ![Terminal tool logs](./screenshots/terminal-tool-logs.png)
