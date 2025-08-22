# Playwright-ishir

## AI Analyze Feature (OpenAI Integration)

To enable the AI Analyze feature:

1. Get an OpenAI API key from https://platform.openai.com/account/api-keys
2. Set the API key in your environment before starting the backend:
   
   On Mac/Linux:
   ```sh
   export OPENAI_API_KEY=sk-...
   node backend/server.js
   ```
   Or use a .env file with [dotenv](https://www.npmjs.com/package/dotenv) if you prefer.

3. The backend exposes a POST /api/ai-analyze endpoint that takes feedback text and returns a UI/UX suggestion from OpenAI GPT.

4. The frontend can call this endpoint to display smart AI suggestions for feedback.
