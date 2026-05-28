"""
Prompt Genie configuration.

All configuration values can be set as environment variables; the variable name is
simply the field name in all capital letters.

"""

from pathlib import Path
from typing import Optional

from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve .env locations relative to this file so the settings load regardless
# of the working directory (project root or prompt_brew/).
_REPO_ROOT = Path(__file__).resolve().parent.parent
_ENV_FILES = (_REPO_ROOT / ".env", _REPO_ROOT / "prompt_brew" / ".env")


class OpenAISettings(BaseSettings, str_strip_whitespace=True):
    """LLM configuration for use by Prompt Genie.

    Prompt Genie uses the OpenAI Python client, which is compatible with both
    OpenAI/Azure OpenAI and OpenAI-compatible endpoints such as NVIDIA NIM
    (https://integrate.api.nvidia.com/v1). When ``nvidia_api_key`` is set,
    Prompt Genie routes requests through the NVIDIA-hosted endpoint defined by
    ``nvidia_llm_base_url``.
    """

    api_version: str = "2024-05-01-preview"  # only used by Azure client
    azure_openai_endpoint: Optional[str] = None
    openai_api_key: Optional[str] = None
    openai_model: str = "meta/llama-3.1-8b-instruct"

    # NVIDIA NIM (OpenAI-compatible) settings.
    nvidia_api_key: Optional[str] = None
    nvidia_llm_base_url: str = "https://integrate.api.nvidia.com/v1"

    model_config = SettingsConfigDict(env_file=_ENV_FILES, extra="ignore")


class Settings(BaseSettings):
    """Prompt Genie configuration."""

    openai: OpenAISettings = OpenAISettings()


settings = Settings()
