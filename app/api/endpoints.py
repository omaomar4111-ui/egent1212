# ==============================================================================
# EGENT – Agent Execution API Endpoints
# ==============================================================================
# This module implements the /api/v1/agents/* REST interface using the real
# 50-agent LangGraph network with hybrid AI (Ollama local + Gemini cloud).
#
# POST /api/v1/agents/run – Queues an agent into the LangGraph and returns
#   immediately with a log_id for status polling.
# GET  /api/v1/agents/status/{log_id} – Poll agent execution status.
# GET  /api/v1/agents/logs – List recent agent executions.
# ==============================================================================

from __future__ import annotations

import asyncio
import logging
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from supabase import Client as SupabaseClient
from supabase import create_client

from app.config import settings
from app.graph.builder import build_agent_graph
from app.graph.state import AgentState
from app.schemas import (
    AGENT_TIER_MAP,
    AGENT_TRACK_MAP,
    AgentLogResponse,
    AgentRunRequest,
    AgentRunResponse,
    AgentStatus,
    AgentTier,
    AgentTrack,
    AgentType,
)

logger = logging.getLogger("eget.api")

# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------
router = APIRouter(tags=["Agents"])


# ---------------------------------------------------------------------------
# Supabase service-role client (bypasses RLS)
# ---------------------------------------------------------------------------
_supabase: SupabaseClient | None = None


def _get_supabase() -> SupabaseClient:
    """Lazy-init Supabase client with service_role key (full admin access)."""
    global _supabase
    if _supabase is None:
        _supabase = create_client(
            settings.supabase_url,
            settings.supabase_service_role_key,
        )
    return _supabase


# ---------------------------------------------------------------------------
# In-memory task tracker for async agent execution
# ---------------------------------------------------------------------------
_running_tasks: dict[str, asyncio.Task] = {}


# ---------------------------------------------------------------------------
# POST /api/v1/agents/run
# ---------------------------------------------------------------------------
@router.post("/agents/run", response_model=AgentRunResponse, status_code=202)
async def run_agent(request: AgentRunRequest) -> AgentRunResponse:
    """
    Queue an AI agent for execution via the real 50-agent LangGraph network.

    1. Resolves agent_type → track → tier.
    2. Inserts a 'pending' row into Supabase agent_logs.
    3. Spawns the real LangGraph execution in the background.
    4. Returns immediately with log_id so the frontend can poll status.
    """
    supabase = _get_supabase()
    log_id = str(uuid4())
    now = datetime.now(timezone.utc).isoformat()

    # Resolve track and tier
    agent_type = request.agent_type.value
    track = AGENT_TRACK_MAP.get(request.agent_type, AgentTrack.qa_logging)
    tier = AGENT_TIER_MAP.get(request.agent_type, AgentTier.standard)

    # Determine action_taken
    action_taken = _derive_action(request)

    # Determine AI provider
    provider = request.use_provider or (
        "ollama" if tier in (AgentTier.simple, AgentTier.standard) else "gemini"
    )

    # Insert pending log row via service-role client
    insert_payload = {
        "id": log_id,
        "agent_type": agent_type,
        "deal_id": request.deal_id,
        "action_taken": action_taken,
        "status": AgentStatus.pending.value,
        "result_payload": {
            "track": track.value,
            "tier": tier.value,
            "ai_provider": provider,
        },
        "created_at": now,
    }

    result = supabase.table("agent_logs").insert(insert_payload).execute()

    if not result.data:
        logger.error("Failed to insert agent_log row for %s", log_id)
        raise HTTPException(
            status_code=500,
            detail="Failed to create agent log entry in database.",
        )

    logger.info(
        "Agent queued  log_id=%s  type=%s  track=%s  tier=%s  provider=%s",
        log_id, agent_type, track.value, tier.value, provider,
    )

    # Spawn the real LangGraph execution in background
    task = asyncio.create_task(
        _execute_real_langgraph(
            log_id=log_id,
            agent_type=agent_type,
            track=track.value,
            tier=tier.value,
            deal_id=request.deal_id,
            client_id=request.client_id,
            context=request.context,
            provider=provider,
        )
    )
    _running_tasks[log_id] = task
    task.add_done_callback(lambda t: _running_tasks.pop(log_id, None))

    return AgentRunResponse(
        log_id=log_id,
        status=AgentStatus.pending,
        track=track,
        tier=tier,
        message=f"{agent_type} agent queued (track: {track.value}, tier: {tier.value}, provider: {provider})",
    )


# ---------------------------------------------------------------------------
# GET /api/v1/agents/status/{log_id}
# ---------------------------------------------------------------------------
@router.get("/agents/status/{log_id}", response_model=AgentLogResponse)
async def get_agent_status(log_id: str) -> AgentLogResponse:
    """Retrieve the current status and result of an agent execution."""
    supabase = _get_supabase()

    result = (
        supabase.table("agent_logs")
        .select("*")
        .eq("id", log_id)
        .execute()
    )

    if not result.data or len(result.data) == 0:
        raise HTTPException(status_code=404, detail="Agent log not found.")

    row = result.data[0]
    return AgentLogResponse(
        id=row["id"],
        agent_type=AgentType(row["agent_type"]),
        track=AGENT_TRACK_MAP.get(AgentType(row["agent_type"])),
        deal_id=row.get("deal_id"),
        action_taken=row["action_taken"],
        status=AgentStatus(row["status"]),
        result_payload=row.get("result_payload", {}),
        created_at=row["created_at"],
    )


# ---------------------------------------------------------------------------
# GET /api/v1/agents/logs
# ---------------------------------------------------------------------------
@router.get("/agents/logs", response_model=list[AgentLogResponse])
async def list_agent_logs(
    agent_type: AgentType | None = None,
    status: AgentStatus | None = None,
    limit: int = 50,
) -> list[AgentLogResponse]:
    """List recent agent execution logs, optionally filtered."""
    supabase = _get_supabase()

    query = supabase.table("agent_logs").select("*").order("created_at", desc=True).limit(limit)

    if agent_type:
        query = query.eq("agent_type", agent_type.value)
    if status:
        query = query.eq("status", status.value)

    result = query.execute()
    rows = result.data or []

    return [
        AgentLogResponse(
            id=row["id"],
            agent_type=AgentType(row["agent_type"]),
            track=AGENT_TRACK_MAP.get(AgentType(row["agent_type"])),
            deal_id=row.get("deal_id"),
            action_taken=row["action_taken"],
            status=AgentStatus(row["status"]),
            result_payload=row.get("result_payload", {}),
            created_at=row["created_at"],
        )
        for row in rows
    ]


# ---------------------------------------------------------------------------
# Background: Real LangGraph Execution
# ---------------------------------------------------------------------------
async def _execute_real_langgraph(
    log_id: str,
    agent_type: str,
    track: str,
    tier: str,
    deal_id: str | None,
    client_id: str | None,
    context: dict,
    provider: str,
) -> None:
    """
    Execute the agent through the real 50-agent LangGraph network.

    The graph is built once and cached. Each execution creates a fresh
    AgentState and runs it through the compiled graph.
    """
    supabase = _get_supabase()
    logger.info("Agent starting via LangGraph  log_id=%s  type=%s  provider=%s", log_id, agent_type, provider)

    try:
        # Phase 1: Mark as running
        _update_log(supabase, log_id, {"status": AgentStatus.running.value})

        # Phase 2: Build and run the LangGraph
        graph = build_agent_graph()

        start_time = datetime.now(timezone.utc)

        initial_state: AgentState = {
            "log_id": log_id,
            "agent_type": agent_type,
            "track": track,
            "tier": tier,
            "deal_id": deal_id,
            "client_id": client_id,
            "context": context,
            "messages": [],
            "next_agent": None,
            "iteration": 0,
            "result_payload": {},
            "error": None,
            "lead_gen": None,
            "pre_sales": None,
            "outreach": None,
            "closing": None,
            "qa": None,
            "ai_provider_used": provider,
            "started_at": start_time.isoformat(),
            "completed_at": None,
            "execution_time_ms": None,
        }

        final_state = await graph.run(initial_state)

        end_time = datetime.now(timezone.utc)
        execution_time_ms = (end_time - start_time).total_seconds() * 1000

        result_payload = final_state.get("result_payload", {})
        error = final_state.get("error")

        if error:
            raise RuntimeError(error)

        # Phase 3: Mark as completed with result payload
        _update_log(
            supabase,
            log_id,
            {
                "status": AgentStatus.completed.value,
                "result_payload": {
                    **result_payload,
                    "execution_time_ms": execution_time_ms,
                    "completed_at": end_time.isoformat(),
                    "track": track,
                    "tier": tier,
                    "ai_provider_used": provider,
                },
            },
        )

        logger.info(
            "Agent completed via LangGraph  log_id=%s  type=%s  time_ms=%.0f",
            log_id, agent_type, execution_time_ms,
        )

    except Exception as exc:
        logger.exception("Agent failed via LangGraph  log_id=%s  error=%s", log_id, exc)
        _update_log(
            supabase,
            log_id,
            {
                "status": AgentStatus.failed.value,
                "result_payload": {
                    "error": str(exc),
                    "track": track,
                    "tier": tier,
                    "ai_provider_used": provider,
                },
            },
        )


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _update_log(supabase: SupabaseClient, log_id: str, updates: dict) -> None:
    """Update the agent_logs row identified by log_id."""
    supabase.table("agent_logs").update(updates).eq("id", log_id).execute()


def _derive_action(request: AgentRunRequest) -> str:
    """Derive a human-readable action_taken string from the request."""
    if request.action:
        return request.action
    ctx = request.context or {}
    focus = ctx.get("focus") or ctx.get("instruction") or ""
    base = f"{request.agent_type.value}_execution"
    return f"{base}: {focus}" if focus else base
