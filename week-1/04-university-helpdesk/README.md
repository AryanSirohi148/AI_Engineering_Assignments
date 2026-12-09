# Assignment 04 — AI University Helpdesk Agent

Express REST API powered by LangChain `createAgent`, `ChatGoogle`, and a Zod-validated custom lookup tool (`get_university_information`) for answering university policy questions without hallucinating.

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
| `PORT` | No | `8084` | HTTP server port |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model ID |
| `GEMINI_TEMPERATURE` | No | `0.2` | Sampling temperature (`0`–`2`) |
| `GEMINI_MAX_OUTPUT_TOKENS` | No | `1024` | Max output tokens (`1`–`8192`) |

## API Endpoint

### `POST /helpdesk/chat`

- **Request Body (`application/json`):**
  ```json
  {
    "prompt": "What happens if my attendance is 70%?"
  }
  ```
- **200 OK:** `{ "response": "..." }`
- **400 Bad Request:** `{ "error": "..." }`
- **502 Bad Gateway:** `{ "error": "AI service failed" }`

## Verification Screenshots

- **Library Hours at 9 PM (`200 OK`):** ![Library hours 9 PM](./screenshots/01-library-hours-9pm.png)
- **Fee Deadline (`200 OK`):** ![Fee deadline](./screenshots/02-fee-deadline.png)
- **70% Attendance Check (`200 OK`):** ![Attendance 70 percent](./screenshots/03-attendance-70-percent.png)
- **Multi-Topic Query — Exams & Fees (`200 OK`):** ![Multi-topic exams and fees](./screenshots/04-multi-topic-exams-fees.png)
- **Missing Info — Hostel Wi-Fi (`200 OK`):** ![Missing info hostel Wi-Fi](./screenshots/05-missing-info-hostel-wifi.png)
- **Scholarship 9.2 CGPA (`200 OK`):** ![Scholarship 9.2 CGPA](./screenshots/06-scholarship-9-2-cgpa.png)
