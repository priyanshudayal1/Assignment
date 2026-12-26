import functools
from collections.abc import Iterator

from langchain_google_genai import ChatGoogleGenerativeAI

from app.core.config import get_settings


@functools.cache
def chat_model(name: str) -> ChatGoogleGenerativeAI:
    settings = get_settings()
    # max_retries=1 means a single attempt, so the backup model is tried at once.
    # Without a timeout a stuck call leaves the user waiting forever.
    return ChatGoogleGenerativeAI(
        model=name, api_key=settings.gemini_api_key, timeout=settings.llm_timeout_seconds, max_retries=1
    )


def generate(system: str, prompt: str) -> Iterator[str]:
    """Yields the answer text piece by piece."""
    first, backup = (chat_model(name) for name in get_settings().llm_models)
    # LangChain switches to the backup only if the first model fails before its first
    # piece, so text already shown to the user is never repeated.
    for chunk in first.with_fallbacks([backup]).stream([("system", system), ("human", prompt)]):
        if chunk.text:
            yield chunk.text
