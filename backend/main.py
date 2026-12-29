from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from db import get_mongo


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


@app.get("/")
async def root():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run("main:app", reload=True)
