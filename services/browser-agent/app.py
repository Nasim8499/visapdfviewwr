"""Browser agent service: browser-use 1.0 + a local Chromium, exposed over HTTP.

Deploy anywhere that runs Python 3.11 and Chrome, then set BROWSER_AGENT_URL in the app.
The app only calls this after the owner approved the task.
"""
import asyncio
import os
from typing import Any

from fastapi import FastAPI
from pydantic import BaseModel

from browser_use import Agent, Browser, ChatOpenAI

app = FastAPI(title="First Fly browser agent")

CHROME = os.environ.get("CHROME_PATH") or None
MODEL = os.environ.get("BROWSER_AGENT_MODEL", "gpt-6-luna")
BASE_URL = os.environ.get("BROWSER_AGENT_BASE_URL", "https://coarena.ai/api/v1")
API_KEY = os.environ.get("BROWSER_AGENT_API_KEY") or os.environ.get("COARENA_API_KEY") or ""


class TaskIn(BaseModel):
    task: str
    max_steps: int = 12
    timeout: int = 300


@app.get("/health")
async def health() -> dict[str, Any]:
    return {"ok": True, "model": MODEL, "chrome": bool(CHROME)}


@app.post("/task")
async def run_task(body: TaskIn) -> dict[str, Any]:
    if not body.task.strip():
        return {"ok": False, "error": "task is empty"}
    llm = ChatOpenAI(model=MODEL, base_url=BASE_URL, api_key=API_KEY)
    browser = Browser("chromium", headless=True, **({"executable_path": CHROME} if CHROME else {}))
    agent = Agent(body.task, llm=llm, browser=browser, reasoning="low")
    try:
        result = await agent.run(max_steps=max(1, min(body.max_steps, 30)), timeout=max(30, min(body.timeout, 900)))
        return {
            "ok": True,
            "status": str(getattr(result, "status", "")),
            "final": (result.final_result() or "")[:4000],
            "error": str(getattr(result, "error", "") or "")[:500],
            "cost_usd": getattr(result, "cost_usd", None),
        }
    except Exception as exc:  # surface the real failure instead of a generic 500
        return {"ok": False, "error": str(exc)[:500]}
    finally:
        try:
            await browser.close()
        except Exception:
            pass
