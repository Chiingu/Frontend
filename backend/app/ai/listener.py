import asyncio
import json
import logging

from redis import asyncio as aioredis
from app.ai.provider import stream_answer
from app.core.config import settings

logger = logging.getLogger(__name__)
running = set()  # keeps tasks alive (asyncio only holds weak references)


async def answer(client, request: dict) -> None:
    channel = f"ai:responses:{request['userId']}"

    async def send(kind: str, **data):
        await client.publish(channel, json.dumps({"type": kind, "requestId": request["requestId"], **data}))

    try:
        async for piece in stream_answer(request["message"]):
            await send("token", text=piece)
        await send("done")
    except Exception as err:
        logger.warning("AI call failed: %s", err)
        await send("error", message="The AI is unavailable right now. Please try again.")


async def listen_for_ai_requests() -> None:
    client = aioredis.from_url(settings.redis_url, decode_responses=True)
    pubsub = client.pubsub()
    await pubsub.subscribe("ai:requests")
    async for msg in pubsub.listen():
        if msg["type"] != "message":
            continue
        task = asyncio.create_task(answer(client, json.loads(msg["data"])))
        running.add(task)
        task.add_done_callback(running.discard)
