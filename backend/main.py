from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pymongo.asynchronous.database import AsyncDatabase
import uvicorn

from db import get_db, get_mongo
from llm_client import LLMClient, LLMError, get_llm
from prompts import build_system_prompt


@asynccontextmanager
async def lifespan(app: FastAPI):
    mongo = get_mongo()
    try:
        if not await mongo.ping():
            raise RuntimeError("Could not connect to MongoDB")
        yield
    finally:
        await mongo.client.close()
        get_mongo.cache_clear()  # a closed client can't be reused


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


Minutes = Annotated[int, Field(ge=1, le=120)]


class Round(BaseModel):
    type: Literal["intro", "projects", "mcq"]
    duration_min: Minutes


class DsaRound(BaseModel):
    type: Literal["dsa"]
    duration_min: Minutes
    level: Literal["easy", "medium", "hard"]


class HrInterview(BaseModel):
    type: Literal["hr"]
    duration_min: Minutes


class TechnicalInterview(BaseModel):
    type: Literal["technical"]
    rounds: list[Annotated[Round | DsaRound, Field(discriminator="type")]] = Field(min_length=1)


InterviewConfig = Annotated[HrInterview | TechnicalInterview, Field(discriminator="type")]


class Profile(BaseModel):
    name: str = ""
    targetRole: str = ""
    level: str = "Mid-level"
    targetCTC: str = ""
    targetCompanies: str = ""
    targetDate: str = ""
    experience: str = ""
    stack: str = ""
    skills: list[str] = []
    weakAreas: list[str] = []
    highlights: list[str] = []


@app.get("/")
async def root():
    return {"status": "ok"}


@app.get("/profile")
async def get_profile(db: AsyncDatabase = Depends(get_db)) -> Profile:
    """The saved profile. Fields that were never saved come back with their defaults."""
    return Profile(**(await db.meta.find_one({"_id": "profile"}) or {}))


@app.post("/save-profile")
async def save_profile(profile: Profile, db: AsyncDatabase = Depends(get_db)) -> Profile:
    # exclude_unset: a field missing from the request keeps its saved value.
    fields = profile.model_dump(exclude_unset=True)
    if fields:
        await db.meta.update_one({"_id": "profile"}, {"$set": fields}, upsert=True)
    return await get_profile(db)


@app.post("/start-interview")
async def start_interview(
    config: InterviewConfig,
    db: AsyncDatabase = Depends(get_db),
    llm: LLMClient = Depends(get_llm),
):
    """Start a new interview and return the interviewer's opening message."""
    profile = await db.meta.find_one({"_id": "profile"})
    if not profile:
        raise HTTPException(404, "Profile not found in the database.")

    config = config.model_dump()
    spoken = config
    if config["type"] == "technical":
        # MCQs will be clickable questions with their own endpoint, so the interviewer doesn't ask them.
        spoken = {**config, "rounds": [r for r in config["rounds"] if r["type"] != "mcq"]}
        if not spoken["rounds"]:
            raise HTTPException(422, "MCQ-only interviews aren't supported yet. Add another round.")

    system_prompt = build_system_prompt(profile, spoken)
    messages = [{"role": "user", "content": "Hi, I'm ready to start."}]
    try:
        reply = await llm.chat(messages, system_prompt)
    except LLMError as e:
        raise HTTPException(503, str(e)) from e
    messages.append({"role": "assistant", "content": reply})

    # Only one interview runs at a time, so close any that was left open.
    await db.interviews.update_many({"status": "in_progress"}, {"$set": {"status": "abandoned"}})
    await db.interviews.insert_one({
        "config": config,
        "system_prompt": system_prompt,
        "messages": messages,
        "status": "in_progress",
        "created_at": datetime.now(timezone.utc),
    })
    return {"message": reply}


if __name__ == "__main__":
    uvicorn.run("main:app", reload=True)
