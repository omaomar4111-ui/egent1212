# ==============================================================================
# EGENT – LangGraph Router Logic
# ==============================================================================
# Determines which agent node to execute next based on the current state,
# agent_type, track, and flow control.
# ==============================================================================

from __future__ import annotations

from typing import Literal

from app.graph.state import AgentState
from app.schemas import AGENT_TRACK_MAP, AgentTrack, AgentType


# ---------------------------------------------------------------------------
# Track selector – routes an agent_type to its track subgraph
# ---------------------------------------------------------------------------

def route_to_track(agent_type: str) -> AgentTrack:
    """Map any agent type string to its parent track."""
    try:
        at = AgentType(agent_type)
        return AGENT_TRACK_MAP[at]
    except (ValueError, KeyError):
        return AgentTrack.qa_logging  # fallback


# ---------------------------------------------------------------------------
# Next-node router – decides conditional branching within a track
# ---------------------------------------------------------------------------

def route_next_node(state: AgentState) -> Literal[
    "continue_track",
    "cross_track",
    "end",
]:
    """Determine the next step in the graph execution.

    - continue_track: Stay within the current track for the next agent.
    - cross_track: Route to a different track (for multi-agent workflows).
    - end: Execution complete.
    """
    track = state.get("track", "")
    iteration = state.get("iteration", 0)
    error = state.get("error")

    # If any agent errored, end the graph
    if error:
        return "end"

    # Track-specific routing rules
    if track == AgentTrack.lead_gen_scraping.value:
        return _route_lead_gen(state, iteration)
    elif track == AgentTrack.pre_sales_strategy.value:
        return _route_pre_sales(state, iteration)
    elif track == AgentTrack.outreach.value:
        return _route_outreach(state, iteration)
    elif track == AgentTrack.closing_booking.value:
        return _route_closing(state, iteration)
    elif track == AgentTrack.qa_logging.value:
        return _route_qa(state, iteration)

    return "end"


def _route_lead_gen(state: AgentState, iteration: int) -> Literal["continue_track", "cross_track", "end"]:
    """Lead gen track: scrape → enrich → qualify → (optionally) route to pre-sales."""
    if iteration < 3:
        return "continue_track"
    if state.get("lead_gen") and state["lead_gen"].get("qualified_leads"):
        return "cross_track"  # Route qualified leads to pre-sales
    return "end"


def _route_pre_sales(state: AgentState, iteration: int) -> Literal["continue_track", "cross_track", "end"]:
    """Pre-sales track: analyze → strategize → (optionally) route to outreach."""
    if iteration < 3:
        return "continue_track"
    if state.get("pre_sales") and state["pre_sales"].get("strategy_summary"):
        return "cross_track"  # Route strategy to outreach
    return "end"


def _route_outreach(state: AgentState, iteration: int) -> Literal["continue_track", "cross_track", "end"]:
    """Outreach track: runs multi-channel sequences, then routes to closing for replies."""
    if iteration < 5:
        return "continue_track"
    if state.get("outreach") and state["outreach"].get("engagement_forecast"):
        return "cross_track"  # Route engaged leads to closing
    return "end"


def _route_closing(state: AgentState, iteration: int) -> Literal["continue_track", "cross_track", "end"]:
    """Closing track: handle objections → book meetings → end."""
    if iteration < 4:
        return "continue_track"
    return "end"


def _route_qa(state: AgentState, iteration: int) -> Literal["continue_track", "cross_track", "end"]:
    """QA/Logging track: monitor → audit → report → end."""
    if iteration < 2:
        return "continue_track"
    return "end"
