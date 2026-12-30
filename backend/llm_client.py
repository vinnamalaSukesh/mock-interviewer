import os
from functools import lru_cache

from dotenv import load_dotenv
from ollama import AsyncClient, ResponseError

load_dotenv()


class LLMError(Exception):
    """The model couldn't reply. The message says why."""


class LLMClient:
    """Talks to a local Ollama model."""

    def __init__(self, model: str | None = None, host: str | None = None):
        self.model = model or os.getenv("OLLAMA_MODEL", "qwen2.5:7b-instruct")
        self.host = host or os.getenv("OLLAMA_HOST", "http://localhost:11434")
        self.client = AsyncClient(host=self.host)
        # num_ctx: Ollama drops the oldest messages once a conversation outgrows it.
        self.options = {"temperature": 0.7, "num_ctx": 8192}

    async def chat(self, messages: list[dict], system_prompt: str | None = None) -> str:
        """Send the conversation and return the model's reply.

        messages: [{"role": "user" | "assistant", "content": "..."}, ...]
        """
        if system_prompt:
            messages = [{"role": "system", "content": system_prompt}, *messages]
        try:
            response = await self.client.chat(model=self.model, messages=messages, options=self.options)
        except ConnectionError as e:
            raise LLMError(f"Can't reach Ollama at {self.host}. Is it running?") from e
        except ResponseError as e:
            raise LLMError(f"Ollama error: {e.error}") from e
        return response.message.content.strip()


@lru_cache
def get_llm() -> LLMClient:
    """FastAPI dependency: the single shared LLM client.

    Usage: async def route(llm: LLMClient = Depends(get_llm))
    """
    return LLMClient()
