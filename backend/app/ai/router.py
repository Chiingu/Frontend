import json
import logging

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse

from app.ai.provider import stream_answer
from app.ai.schemas import ChatRequest
from app.core.config import settings
from app.core.deps import get_current_user
from app.core.redis_client import redis_client
from app.models.models import User

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/ai", tags=["ai"])

def rate_limit(current_user: User = Depends(get_current_user)) -> None:
    key = f"ai:rate:{current_user.id}"
    try:
        count = redis_client.incr(key)
        if count == 1:
            redis_client.expire(key, 60)
    except Exception:
        return

    if count > settings.ai_rate_limit_per_minute:
        raise HTTPException(
            status_code=429,
            detail="Too many questions. Please wait a minute.",
            headers={"Retry-After": "60"},
        )


def sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"
