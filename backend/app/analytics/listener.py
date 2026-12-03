
import asyncio
import json
import logging

from redis import asyncio as aioredis

from app.core.config import settings
from app.core.database import SessionLocal
from app.analytics.service import build_analytics


logger = logging.getLogger(__name__)

REQUESTS = "analytics:requests"
RESPONSES = "analytics:responses"

ERROR_MESSAGE = "Could not load your analytics. Please try again."

running = set()


def error_reply(request):




def reply_in_new_session(request):

   

async def handle(client, request):

 

async def listen():

 

async def listen_for_analytics_requests():

