import asyncio

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.analytics import router as analytics_router
from app.api import auth as auth_router
from app.api import transactions as transactions_router
from app.api import wallets as wallets_router
from app.api import rules as rules_router
from app.gdpr import router as gdpr_router
from app.workers.poller import scheduler
from app.ai import router as ai_router
from app.ai.listener import listen_for_ai_requests

app = FastAPI(title="AutoWallet")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://localhost"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Session-Expired"],
)

# add the auth routes to the central fastapi app
app.include_router(auth_router.router)
app.include_router(gdpr_router.router)
app.include_router(transactions_router.router)
app.include_router(wallets_router.router)
app.include_router(analytics_router.router)
app.include_router(rules_router.router)
app.include_router(ai_router.router)

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.on_event("startup")
def start_scheduler():
     if not scheduler.running:
          scheduler.start()

@app.on_event("startup")
async def start_ai_listener():
    app.state.ai_listener = asyncio.create_task(listen_for_ai_requests())

# Now:
"""
Route Table

Path:"/health"

Method:GET

Function:health_check
"""

"""
Browser
     │
     ▼
Uvicorn Server
     │
     ▼
FastAPI
     │
     ▼
Looks inside route table
     │
     ▼
"/health" found
     │
     ▼
health_check()
     │
     ▼
Returns Python dictionary
     │
     ▼
FastAPI converts it to JSON
     │
     ▼
Browser receives
{
    "status": "ok"
}
"""
