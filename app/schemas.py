# ==============================================================================
# EGENT – Pydantic Schemas (Request / Response models)
# ==============================================================================
# These mirror the TypeScript types in src/types/supabase.ts so the Python
# backend and the Next.js frontend share the same data contract.
#
# 50-Agent Network Hierarchy:
#   Track 1: Lead Gen & Scraping (10 agents)
#   Track 2: Pre-Sales & Strategy Formulation (10 agents)
#   Track 3: Automated Personalized Outreach (15 agents)
#   Track 4: Objection Handling & Closing/Calendar Booking (10 agents)
#   Track 5: System Logging & QA Analytics (5 agents)
# ==============================================================================

from __future__ import annotations

from datetime import datetime
from enum import Enum
from uuid import UUID

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Enums (mirrors Supabase ENUM types + extended agent types)
# ---------------------------------------------------------------------------

class AgentTrack(str, Enum):
    """The 5 production tracks of the 50-agent network."""
    lead_gen_scraping = "lead_gen_scraping"
    pre_sales_strategy = "pre_sales_strategy"
    outreach = "outreach"
    closing_booking = "closing_booking"
    qa_logging = "qa_logging"


class AgentTier(str, Enum):
    """Complexity tier for AI provider routing."""
    simple = "simple"       # → Ollama (local)
    standard = "standard"   # → Ollama (local)
    complex = "complex"     # → Gemini (free cloud)
    critical = "critical"   # → Gemini/OpenAI


class AgentType(str, Enum):
    """All 50 agent types across the 5 tracks."""

    # ── Track 1: Lead Gen & Scraping (10 agents) ──────────────────────
    web_scraper = "web_scraper"
    social_listener = "social_listener"
    competitor_analyzer = "competitor_analyzer"
    market_researcher = "market_researcher"
    lead_enricher = "lead_enricher"
    intent_detector = "intent_detector"
    firmographic_collector = "firmographic_collector"
    technographic_scanner = "technographic_scanner"
    news_monitor = "news_monitor"
    lead_qualifier = "lead_qualifier"

    # ── Track 2: Pre-Sales & Strategy Formulation (10 agents) ─────────
    industry_analyst = "industry_analyst"
    pain_point_identifier = "pain_point_identifier"
    solution_designer = "solution_designer"
    value_prop_generator = "value_prop_generator"
    competitive_positioner = "competitive_positioner"
    roi_calculator = "roi_calculator"
    case_match_finder = "case_match_finder"
    stakeholder_mapper = "stakeholder_mapper"
    strategy_formulator = "strategy_formulator"
    pitch_deck_generator = "pitch_deck_generator"

    # ── Track 3: Automated Personalized Outreach (15 agents) ──────────
    email_writer = "email_writer"
    linkedin_sequencer = "linkedin_sequencer"
    cold_caller = "cold_caller"
    follow_up_optimizer = "follow_up_optimizer"
    personalization_engine = "personalization_engine"
    send_time_optimizer = "send_time_optimizer"
    a_b_tester = "a_b_tester"
    multi_channel_orchestrator = "multi_channel_orchestrator"
    drip_campaign_builder = "drip_campaign_builder"
    engagement_scorer = "engagement_scorer"
    reply_detector = "reply_detector"
    sentiment_tracker = "sentiment_tracker"
    content_customizer = "content_customizer"
    sequence_pauser = "sequence_pauser"
    channel_selector = "channel_selector"

    # ── Track 4: Objection Handling & Closing/Calendar Booking (10 agents) ──
    objection_identifier = "objection_identifier"
    objection_responder = "objection_responder"
    negotiation_coach = "negotiation_coach"
    closing_timer = "closing_timer"
    discount_optimizer = "discount_optimizer"
    urgency_builder = "urgency_builder"
    calendar_scheduler = "calendar_scheduler"
    meeting_preparer = "meeting_preparer"
    follow_up_closer = "follow_up_closer"
    deal_reviewer = "deal_reviewer"

    # ── Track 5: System Logging & QA Analytics (5 agents) ─────────────
    performance_monitor = "performance_monitor"
    quality_auditor = "quality_auditor"
    anomaly_detector = "anomaly_detector"
    report_generator = "report_generator"
    compliance_checker = "compliance_checker"


class AgentStatus(str, Enum):
    pending = "pending"
    running = "running"
    completed = "completed"
    failed = "failed"


# ---------------------------------------------------------------------------
# Track-specific metadata
# ---------------------------------------------------------------------------

AGENT_TRACK_MAP: dict[AgentType, AgentTrack] = {
    # Track 1
    AgentType.web_scraper: AgentTrack.lead_gen_scraping,
    AgentType.social_listener: AgentTrack.lead_gen_scraping,
    AgentType.competitor_analyzer: AgentTrack.lead_gen_scraping,
    AgentType.market_researcher: AgentTrack.lead_gen_scraping,
    AgentType.lead_enricher: AgentTrack.lead_gen_scraping,
    AgentType.intent_detector: AgentTrack.lead_gen_scraping,
    AgentType.firmographic_collector: AgentTrack.lead_gen_scraping,
    AgentType.technographic_scanner: AgentTrack.lead_gen_scraping,
    AgentType.news_monitor: AgentTrack.lead_gen_scraping,
    AgentType.lead_qualifier: AgentTrack.lead_gen_scraping,
    # Track 2
    AgentType.industry_analyst: AgentTrack.pre_sales_strategy,
    AgentType.pain_point_identifier: AgentTrack.pre_sales_strategy,
    AgentType.solution_designer: AgentTrack.pre_sales_strategy,
    AgentType.value_prop_generator: AgentTrack.pre_sales_strategy,
    AgentType.competitive_positioner: AgentTrack.pre_sales_strategy,
    AgentType.roi_calculator: AgentTrack.pre_sales_strategy,
    AgentType.case_match_finder: AgentTrack.pre_sales_strategy,
    AgentType.stakeholder_mapper: AgentTrack.pre_sales_strategy,
    AgentType.strategy_formulator: AgentTrack.pre_sales_strategy,
    AgentType.pitch_deck_generator: AgentTrack.pre_sales_strategy,
    # Track 3
    AgentType.email_writer: AgentTrack.outreach,
    AgentType.linkedin_sequencer: AgentTrack.outreach,
    AgentType.cold_caller: AgentTrack.outreach,
    AgentType.follow_up_optimizer: AgentTrack.outreach,
    AgentType.personalization_engine: AgentTrack.outreach,
    AgentType.send_time_optimizer: AgentTrack.outreach,
    AgentType.a_b_tester: AgentTrack.outreach,
    AgentType.multi_channel_orchestrator: AgentTrack.outreach,
    AgentType.drip_campaign_builder: AgentTrack.outreach,
    AgentType.engagement_scorer: AgentTrack.outreach,
    AgentType.reply_detector: AgentTrack.outreach,
    AgentType.sentiment_tracker: AgentTrack.outreach,
    AgentType.content_customizer: AgentTrack.outreach,
    AgentType.sequence_pauser: AgentTrack.outreach,
    AgentType.channel_selector: AgentTrack.outreach,
    # Track 4
    AgentType.objection_identifier: AgentTrack.closing_booking,
    AgentType.objection_responder: AgentTrack.closing_booking,
    AgentType.negotiation_coach: AgentTrack.closing_booking,
    AgentType.closing_timer: AgentTrack.closing_booking,
    AgentType.discount_optimizer: AgentTrack.closing_booking,
    AgentType.urgency_builder: AgentTrack.closing_booking,
    AgentType.calendar_scheduler: AgentTrack.closing_booking,
    AgentType.meeting_preparer: AgentTrack.closing_booking,
    AgentType.follow_up_closer: AgentTrack.closing_booking,
    AgentType.deal_reviewer: AgentTrack.closing_booking,
    # Track 5
    AgentType.performance_monitor: AgentTrack.qa_logging,
    AgentType.quality_auditor: AgentTrack.qa_logging,
    AgentType.anomaly_detector: AgentTrack.qa_logging,
    AgentType.report_generator: AgentTrack.qa_logging,
    AgentType.compliance_checker: AgentTrack.qa_logging,
}

AGENT_TIER_MAP: dict[AgentType, AgentTier] = {
    # Simple (local Ollama)
    AgentType.web_scraper: AgentTier.simple,
    AgentType.firmographic_collector: AgentTier.simple,
    AgentType.news_monitor: AgentTier.simple,
    AgentType.send_time_optimizer: AgentTier.simple,
    AgentType.reply_detector: AgentTier.simple,
    AgentType.sequence_pauser: AgentTier.simple,
    AgentType.performance_monitor: AgentTier.simple,
    AgentType.compliance_checker: AgentTier.simple,
    AgentType.report_generator: AgentTier.simple,
    # Standard (local Ollama)
    AgentType.lead_enricher: AgentTier.standard,
    AgentType.social_listener: AgentTier.standard,
    AgentType.technographic_scanner: AgentTier.standard,
    AgentType.lead_qualifier: AgentTier.standard,
    AgentType.engagement_scorer: AgentTier.standard,
    AgentType.sentiment_tracker: AgentTier.standard,
    AgentType.channel_selector: AgentTier.standard,
    AgentType.case_match_finder: AgentTier.standard,
    AgentType.a_b_tester: AgentTier.standard,
    AgentType.quality_auditor: AgentTier.standard,
    # Complex (Gemini free tier)
    AgentType.competitor_analyzer: AgentTier.complex,
    AgentType.market_researcher: AgentTier.complex,
    AgentType.intent_detector: AgentTier.complex,
    AgentType.industry_analyst: AgentTier.complex,
    AgentType.pain_point_identifier: AgentTier.complex,
    AgentType.solution_designer: AgentTier.complex,
    AgentType.value_prop_generator: AgentTier.complex,
    AgentType.competitive_positioner: AgentTier.complex,
    AgentType.roi_calculator: AgentTier.complex,
    AgentType.stakeholder_mapper: AgentTier.complex,
    AgentType.strategy_formulator: AgentTier.complex,
    AgentType.email_writer: AgentTier.complex,
    AgentType.linkedin_sequencer: AgentTier.complex,
    AgentType.personalization_engine: AgentTier.complex,
    AgentType.content_customizer: AgentTier.complex,
    AgentType.drip_campaign_builder: AgentTier.complex,
    AgentType.objection_identifier: AgentTier.complex,
    AgentType.deal_reviewer: AgentTier.complex,
    # Critical (Gemini/OpenAI)
    AgentType.pitch_deck_generator: AgentTier.critical,
    AgentType.cold_caller: AgentTier.critical,
    AgentType.follow_up_optimizer: AgentTier.critical,
    AgentType.multi_channel_orchestrator: AgentTier.critical,
    AgentType.objection_responder: AgentTier.critical,
    AgentType.negotiation_coach: AgentTier.critical,
    AgentType.closing_timer: AgentTier.critical,
    AgentType.discount_optimizer: AgentTier.critical,
    AgentType.urgency_builder: AgentTier.critical,
    AgentType.calendar_scheduler: AgentTier.critical,
    AgentType.meeting_preparer: AgentTier.critical,
    AgentType.follow_up_closer: AgentTier.critical,
    AgentType.anomaly_detector: AgentTier.critical,
}


# ---------------------------------------------------------------------------
# Request Schemas
# ---------------------------------------------------------------------------

class AgentRunRequest(BaseModel):
    """POST /api/v1/agents/run body."""
    agent_type: AgentType = Field(
        ...,
        description="The type of AI agent to execute (one of 50 agent types).",
        examples=["market_researcher"],
    )
    action: str = Field(
        default="",
        description="Human-readable action description (maps to action_taken in agent_logs).",
    )
    deal_id: str | None = Field(
        None,
        description="Optional deal UUID the agent should operate on.",
    )
    client_id: str | None = Field(
        None,
        description="Optional client UUID for context.",
    )
    context: dict = Field(
        default_factory=dict,
        description="Arbitrary key-value context for the agent (e.g. instructions, filters).",
    )
    use_provider: str | None = Field(
        None,
        description="Override AI provider: 'ollama', 'gemini', 'openai', or None (auto).",
    )


class AgentRunResponse(BaseModel):
    """Immediate response after queuing an agent run."""
    log_id: str
    status: AgentStatus
    track: AgentTrack | None = None
    tier: AgentTier | None = None
    message: str = "Agent execution queued successfully."


class AgentLogResponse(BaseModel):
    """Full agent_log row returned to the caller."""
    id: str
    agent_type: AgentType
    track: AgentTrack | None = None
    deal_id: str | None
    action_taken: str
    status: AgentStatus
    result_payload: dict
    created_at: datetime | str

    model_config = {"from_attributes": True}


class HealthResponse(BaseModel):
    """GET /health check."""
    status: str = "ok"
    version: str = "1.0.0"
    service: str = "EGENT - 2D Marketing Agency OS"
    active_agents: int = 0
    ai_provider: str = "ollama_first"
