import json
from collections.abc import AsyncIterator

import httpx

from app.ai.prompt import SYSTEM_PROMPT
from app.core.config import settings


async def stream_answer(question: str) -> AsyncIterator[str]:
    url = f"{settings.ai_base_url}/chat/completions"
    headers = {"Authorization": f"Bearer {settings.ai_api_key}"}
    body = {
        "model": settings.ai_model,
        "stream": True,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": question},
        ],
    }

    async with httpx.AsyncClient(timeout=60) as client:
        async with client.stream("POST", url, headers=headers, json=body) as response:
            if response.status_code != 200:
                raise RuntimeError(f"AI provider answered {response.status_code}")

            async for line in response.aiter_lines():
                if not line.startswith("data:"):
                    continue
                data = line.removeprefix("data:").strip()
                if data == "[DONE]":
                    break
                piece = json.loads(data)["choices"][0]["delta"].get("content")
                if piece:
                    yield piece
