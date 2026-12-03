# Browser agent service

Runs browser-use 1.0 against a real Chromium and answers one task per request.

```bash
pip install -r requirements.txt
export BROWSER_AGENT_API_KEY=...        # any OpenAI-compatible key (Coarena by default)
export CHROME_PATH=/path/to/chrome      # optional if Chrome is already installed
uvicorn app:app --host 0.0.0.0 --port 8080
```

Then set `BROWSER_AGENT_URL` in the app's secrets to the public base URL. The app only
calls it for an approval the owner already approved, and returns the agent's own result.
