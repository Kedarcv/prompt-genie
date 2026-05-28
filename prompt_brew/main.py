"""Entrypoint for Prompt Genie FastAPI server."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .routers import autoprompt

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(autoprompt.router)
app.mount("/", StaticFiles(directory="../FeApp/dist", html=True), name="webapp")
