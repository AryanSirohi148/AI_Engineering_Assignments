# Assignment 05 — AI Smart Expense Assistant

Express REST API powered by LangChain `createAgent`, `ChatGoogle`, and deterministic Zod-validated custom tools for monthly expense tracking, remaining budget calculation, and grounded spending advice.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Gemini API key:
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
| `PORT` | No | `8085` | HTTP server port |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model ID |
| `GEMINI_TEMPERATURE` | No | `0.2` | Sampling temperature (`0`–`2`) |
| `GEMINI_MAX_OUTPUT_TOKENS` | No | `1024` | Max output tokens (`1`–`8192`) |

## API Endpoint

### `POST /expenses/chat`

- **Request Body (`application/json`):**
  ```json
  {
    "prompt": "Where am I spending the most money and how much budget is left?"
  }
  ```
  Optional bonus field: `authorizeAddExpense` (`boolean`, defaults to `false`).
- **200 OK:** `{ "response": "..." }`
- **400 Bad Request:** `{ "error": "..." }`
- **502 Bad Gateway:** `{ "error": "AI service failed" }`

## Verification Screenshots

- **Total Spending (`200 OK`):** ![Total spending](./screenshots/01-total-spending.png)
- **Food Category (`200 OK`):** ![Food category](./screenshots/02-food-category.png)
- **Highest Category — Shopping (`200 OK`):** ![Highest category shopping](./screenshots/03-highest-category-shopping.png)
- **Remaining Budget (`200 OK`):** ![Remaining budget](./screenshots/04-remaining-budget.png)
- **Proposed Spend Exceeds Budget (`200 OK`):** ![Proposed spend exceeds budget](./screenshots/05-proposed-spend-exceeds-budget.png)
- **Reduce Expenses Advice (`200 OK`):** ![Reduce expenses advice](./screenshots/06-reduce-expenses-advice.png)
- **Unknown Category — Rent (`200 OK`):** ![Unknown category rent](./screenshots/07-unknown-category-rent.png)
- **Terminal Tool Execution Logs:** ![Terminal tool logs](./screenshots/terminal-tool-logs.png)
