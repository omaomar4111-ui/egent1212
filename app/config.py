# ==============================================================================
# EGENT – Application Configuration (Hybrid AI: Ollama + Gemini)
# ==============================================================================
# Reads environment variables via pydantic-settings.
# Source: .env file at project root (or system env).
#
# Hybrid Architecture:
#   - Ollama (Local): Runs on Dell Precision 7560 workstation for zero-cost
#     local inference. Default model: llama3.2 (3B), fallback: mistral
#   - Google Gemini (Free Tier): Fast cloud fallback when local models are
#     unavailable or for higher-complexity reasoning tasks.
#   - OpenAI (Optional): Can be used alongside for premium execution paths.
# ==============================================================================

from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # ------------------------------------------------------------------
    # Supabase – service-role client (bypasses RLS for agent operations)
    # ------------------------------------------------------------------
    supabase_url: str
    supabase_service_role_key: str

    # ------------------------------------------------------------------
    # Ollama – Local LLM (primary, zero-cost inference)
    # ------------------------------------------------------------------
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "llama3.2"
    ollama_fallback_model: str = "mistral"

    # ------------------------------------------------------------------
    # Google Gemini – Free-tier cloud fallback
    # ------------------------------------------------------------------
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.0-flash-exp"  # Free tier
    gemini_fallback_model: str = "gemini-1.5-flash"  # Also free

    # ------------------------------------------------------------------
    # OpenAI – Premium LLM (optional, paid)
    # ------------------------------------------------------------------
    openai_api_key: str = ""
    openai_model: str = "gpt-4o"

    # ------------------------------------------------------------------
    # Hybrid AI Execution Strategy
    # ------------------------------------------------------------------
    # "ollama_first" → Try Ollama local, fallback to Gemini (default)
    # "gemini_only"  → Use only Gemini (free cloud)
    # "openai_only"  → Use only OpenAI (paid premium)
    # "hybrid"       → Route simple tasks to Ollama, complex to Gemini/OpenAI
    ai_provider: str = "ollama_first"

    # ------------------------------------------------------------------
    # Application
    # ------------------------------------------------------------------
    app_name: str = "EGENT - 2D Marketing Agency OS"
    app_version: str = "1.0.0"
    cors_origin: str = "http://localhost:3000"
    log_level: str = "info"

    # ------------------------------------------------------------------
    # LangGraph (optional overrides)
    # ------------------------------------------------------------------
    langgraph_checkpoint_postgres_url: str | None = None
    langsmith_api_key: str | None = None
    langsmith_project: str = "eget-2d-marketing-os"

    # ------------------------------------------------------------------
    # Agent Graph Configuration
    # ------------------------------------------------------------------
    max_concurrent_agents: int = 10
    agent_timeout_seconds: int = 120
    enable_qa_logging: bool = True

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


settings = Settings()
