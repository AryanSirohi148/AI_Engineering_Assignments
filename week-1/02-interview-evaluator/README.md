# Assignment 02 — AI Interview Feedback System

Express REST API built with LangChain (`ChatGoogle` via `llm.invoke()`) that evaluates technical interview answers and returns structured feedback: Score (0–10), Verdict, Strengths, Missing concepts, Improved answer, and one Follow-up question.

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
| `PORT` | No | `8082` | HTTP server port |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model ID |
| `GEMINI_TEMPERATURE` | No | `0.2` | Sampling temperature (`0`–`2`) |
| `GEMINI_MAX_OUTPUT_TOKENS` | No | `1024` | Max output tokens (`1`–`8192`) |

## API Endpoint

### `POST /interview/evaluate`

- **Request Body (`application/json`):**
  ```json
  {
    "topic": "JavaScript",
    "difficulty": "beginner",
    "question": "What is a closure in JavaScript?",
    "candidateAnswer": "A closure is when a function is inside another function."
  }
  ```
  Optional bonus field: `referenceAnswer` (non-empty string).
- **200 OK:** `{ "response": "..." }`
- **400 Bad Request:** `{ "error": "..." }`
- **502 Bad Gateway:** `{ "error": "AI service failed" }`

## Verification Screenshots

- **Correct Answer (`200 OK`):** ![Correct answer](./screenshots/01-correct-answer.png)
- **Partial Answer (`200 OK`):** ![Partial answer](./screenshots/02-partial-answer.png)
- **Incorrect Answer (`200 OK`):** ![Incorrect answer](./screenshots/03-incorrect-answer.png)
- **Irrelevant Answer (`200 OK`):** ![Irrelevant answer](./screenshots/04-irrelevant-answer.png)
- **Empty Answer (`400 Bad Request`):** ![Empty answer](./screenshots/05-empty-answer-400.png)
- **Invalid Difficulty (`400 Bad Request`):** ![Invalid difficulty](./screenshots/06-invalid-difficulty-400.png)
