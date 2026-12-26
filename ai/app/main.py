from fastapi import FastAPI
from fastapi.middleware.trustedhost import TrustedHostMiddleware

from app.core.config import get_settings
from app.routers import ask, ingest, transcribe

get_settings()  # a missing variable stops startup, not the first request

app = FastAPI()
# This service trusts the user_id it is given, so only Express may call it.
# The host check stops a web page from reaching it by DNS rebinding.
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "ai"])
for module in (ingest, ask, transcribe):
    app.include_router(module.router)
