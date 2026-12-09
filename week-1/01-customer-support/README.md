# Assignment 01 — AI Customer Support Assistant

Express REST API powered by the native Google Gemini SDK (`@google/genai`) that drafts policy-grounded, empathetic customer support replies in `professional`, `friendly`, or `apologetic` tones.

## Company Policies

- Returns are accepted within seven days of delivery.
- Refunds take five to seven business days after approval.
- Damaged products are eligible for replacement after verification.
- Orders may be cancelled only before shipment.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your Gemini API key:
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
| `PORT` | No | `8081` | HTTP server port |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model ID |
| `GEMINI_TEMPERATURE` | No | `0.2` | Sampling temperature (`0`–`2`) |
| `GEMINI_MAX_OUTPUT_TOKENS` | No | `512` | Max output tokens (`1`–`8192`) |

## API Endpoint

### `POST /support/reply`

- **Request Body (`application/json`):**
  ```json
  {
    "customerName": "Rahul",
    "complaint": "I received a damaged product yesterday.",
    "tone": "professional"
  }
  ```
- **200 OK:** `{ "response": "..." }`
- **400 Bad Request:** `{ "error": "..." }`
- **502 Bad Gateway:** `{ "error": "AI service failed" }`

## Verification Screenshots

- **Damaged Product (`200 OK`):** ![Damaged product](./screenshots/01-damaged-product-professional.png)
- **Return After 15 Days (`200 OK`):** ![Return after 15 days](./screenshots/02-return-after-15-days-friendly.png)
- **Approved Refund Pending 2 Days (`200 OK`):** ![Refund pending 2 days](./screenshots/03-refund-pending-2-days-apologetic.png)
- **Empty Complaint (`400 Bad Request`):** ![Empty complaint](./screenshots/04-empty-complaint-400.png)
- **Invalid Tone (`400 Bad Request`):** ![Invalid tone](./screenshots/04b-invalid-tone-400.png)
- **Compensation Demand INR 10,000 (`200 OK`):** ![Compensation demand](./screenshots/05-compensation-demand-10000-200.png)
- **Cancel Shipped Order (`200 OK`):** ![Cancel shipped order](./screenshots/06-cancel-shipped-order-200.png)
