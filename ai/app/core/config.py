import functools

from pydantic import SecretStr
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Read from environment variables of the same name, in upper case."""

    database_url: str
    gemini_api_key: SecretStr
    # The second model is used when the first one is overloaded, too slow or out of free quota.
    llm_models: tuple[str, str] = ("gemini-3.8-flash", "gemini-3.5-flash-lite")
    llm_timeout_seconds: float = 30


@functools.cache
def get_settings() -> Settings:
    return Settings()
