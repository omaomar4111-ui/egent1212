# ==============================================================================
# EGENT – LangGraph State Definitions
# ==============================================================================
# Defines the TypedDict state schemas used by all 50 agent nodes across
# the 5 production tracks.
# ==============================================================================

from __future__ import annotations

from typing import Annotated, Any, Literal, Sequence

from langgraph.graph import add_messages
from typing_extensions import TypedDict


# ---------------------------------------------------------------------------
# Message type for LangGraph message passing
# ---------------------------------------------------------------------------

class AgentMessage(TypedDict):
    """A single message within the agent graph."""
    role: Literal["system", "user", "assistant", "tool"]
    content: str
    name: str | None = None
    metadata: dict[str, Any] | None = None


# ---------------------------------------------------------------------------
# Track-specific result types
# ---------------------------------------------------------------------------

class LeadGenResult(TypedDict):
    leads_collected: int
    sources_scraped: list[str]
    qualified_leads: list[dict[str, Any]]
    enrichment_rate: float


class PreSalesResult(TypedDict):
    strategy_summary: str
    value_proposition: str
    competitive_analysis: dict[str, Any]
    recommended_approach: str


class OutreachResult(TypedDict):
    sequences_generated: int
    channels_used: list[str]
    personalization_score: float
    engagement_forecast: dict[str, Any]


class ClosingResult(TypedDict):
    objections_handled: list[str]
    deal_health_score: float
    next_steps: list[str]
    scheduled_meetings: list[dict[str, Any]]


class QAResult(TypedDict):
    performance_metrics: dict[str, Any]
    issues_found: list[str]
    recommendations: list[str]
    compliance_status: str


# ---------------------------------------------------------------------------
# Main agent state (flows through the entire graph)
# ---------------------------------------------------------------------------

class AgentState(TypedDict):
    """Shared state that flows through all LangGraph agent nodes."""

    # ── Identification ────────────────────────────────────────────────
    log_id: str
    agent_type: str
    track: str
    tier: str

    # ── Request context ───────────────────────────────────────────────
    deal_id: str | None
    client_id: str | None
    context: dict[str, Any]

    # ── Execution ─────────────────────────────────────────────────────
    messages: Annotated[Sequence[AgentMessage], add_messages]
    next_agent: str | None  # Next agent to route to (None = end)
    iteration: int  # Current graph iteration count

    # ── Results ───────────────────────────────────────────────────────
    result_payload: dict[str, Any]
    error: str | None

    # ── Track-specific results ────────────────────────────────────────
    lead_gen: LeadGenResult | None
    pre_sales: PreSalesResult | None
    outreach: OutreachResult | None
    closing: ClosingResult | None
    qa: QAResult | None

    # ── Execution metadata ────────────────────────────────────────────
    ai_provider_used: str  # "ollama", "gemini", or "openai"
    started_at: str | None
    completed_at: str | None
    execution_time_ms: float | None
