import logging
import os
from functools import lru_cache

from dotenv import load_dotenv
from pymongo import AsyncMongoClient
from pymongo.asynchronous.database import AsyncDatabase
from pymongo.errors import PyMongoError

load_dotenv()

logger = logging.getLogger(__name__)


class MongoDB:
    """Owns one async connection pool to MongoDB for the whole app."""

    def __init__(self, mongo_uri: str | None = None, db_name: str | None = None):
        self.mongo_uri = mongo_uri or os.getenv("MONGODB_URI")
        self.db_name = db_name or os.getenv("DB_NAME")
        if not self.mongo_uri:
            raise RuntimeError("MONGODB_URI is not set. Add it to backend/.env")

        # The client connects lazily, so creating it at startup is cheap.
        self.client: AsyncMongoClient = AsyncMongoClient(
            self.mongo_uri,
            serverSelectionTimeoutMS=5000,
            tz_aware=True,
        )
        self.db: AsyncDatabase = self.client[self.db_name]

    async def ping(self) -> bool:
        """True if the database is reachable."""
        try:
            await self.client.admin.command("ping")
            return True
        except PyMongoError as e:
            logger.error("MongoDB ping failed: %s", e)
            return False

@lru_cache
def get_mongo() -> MongoDB:
    """The single shared MongoDB instance."""
    return MongoDB()


def get_db() -> AsyncDatabase:
    """FastAPI dependency: the app's database.

    Usage: async def route(db: AsyncDatabase = Depends(get_db)):
               await db.interviews.insert_one({...})
    """
    return get_mongo().db
