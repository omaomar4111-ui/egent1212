# ==============================================================================
# EGENT – LangGraph Graph Builder
# ==============================================================================
# Builds the full 50-agent LangGraph StateGraph with:
#   - Dynamic node addition from the agent registry
#   - Conditional edge routing between tracks
#   - Entry point dispatch based on agent_type
#   - Hybrid AI provider selection (Ollama local → Gemini cloud)
# ==============================================================================

from __future__ import annotations

import logging
from typing import Any, Literal

from langgraph.graph import END, StateGraph
from langgraph.types import Command

from app.graph.nodes import NODE_MAPPING
from app.graph.router import route_next_node
from app.graph.state import AgentState
from app.schemas import AGENT_TRACK_MAP, AGENT_TIER_MAP, AgentTier, AgentTrack, AgentType

logger = logging.getLogger("eget.graph")


# ---------------------------------------------------------------------------
# Agent Graph class
# ---------------------------------------------------------------------------

class AgentGraph:
    """Wraps the compiled LangGraph for the 50-agent network."""

    def __init__(self) -> None:
        self.graph = self._build_graph()
        self.compiled = self.graph.compile()

    # ------------------------------------------------------------------
    # Graph construction
    # ------------------------------------------------------------------

    def _build_graph(self) -> StateGraph:
        """Construct the full 50-agent StateGraph."""

        builder = StateGraph(AgentState)

        # ── Entry point: dispatch node ────────────────────────────────
        builder.set_entry_point("entry_dispatch")

        async def entry_dispatch(state: AgentState) -> Command[Literal["__end__"]]:
            """Entry point: resolve the agent_type and route to the correct agent node."""
            agent_type = state.get("agent_type", "")
            tier = AGENT_TIER_MAP.get(agent_type, AgentTier.standard)
            track = AGENT_TRACK_MAP.get(agent_type, AgentTrack.qa_logging)

            state["tier"] = tier.value
            state["track"] = track.value
            state["ai_provider_used"] = self._select_provider(agent_type, tier)

            logger.info(
                "Dispatching agent=%s track=%s tier=%s provider=%s",
                agent_type, track.value, tier.value, state["ai_provider_used"],
            )

            # Route directly to the agent node
            if agent_type in NODE_MAPPING:
                return Command(goto=agent_type, update=state)
            return Command(goto="__end__", update={"error": f"Unknown agent_type: {agent_type}"})

        builder.add_node("entry_dispatch", entry_dispatch)

        # ── Add all 50 agent nodes from the registry ──────────────────
        for agent_name, node_func in NODE_MAPPING.items():
            builder.add_node(agent_name, node_func)

        # ── Add routing node for cross-track navigation ───────────────
        async def routing_node(state: AgentState) -> Command[Literal["__end__"]]:
            """Decide whether to continue, cross tracks, or end."""
            decision = route_next_node(state)
            if decision == "end":
                return Command(goto="__end__", update=state)
            elif decision == "cross_track":
                # Route to the next track's entry agent
                next_track = self._next_track(state.get("track", ""))
                if next_track:
                    return Command(goto=next_track, update=state)
            # Continue within same track (re-route to next agent in sequence)
            return Command(goto="__end__", update=state)

        builder.add_node("router", routing_node)

        # ── Connect agent nodes to the router ─────────────────────────
        for agent_name in NODE_MAPPING:
            builder.add_edge(agent_name, "router")

        # ── Set finish point ──────────────────────────────────────────
        builder.set_finish_point("__end__")

        return builder

    # ------------------------------------------------------------------
    # Provider selection
    # ------------------------------------------------------------------

    @staticmethod
    def _select_provider(agent_type: str, tier: AgentTier) -> str:
        """Select AI provider based on tier and availability.

        Returns:
            "ollama" – for simple/standard (local, zero-cost)
            "gemini" – for complex/critical (free cloud tier)
        """
        if tier in (AgentTier.simple, AgentTier.standard):
            return "ollama"
        return "gemini"  # complex/critical use free Gemini tier

    @staticmethod
    def _next_track(current_track: str) -> str | None:
        """Determine the next track in the workflow sequence."""
        track_sequence = [
            AgentTrack.lead_gen_scraping.value,
            AgentTrack.pre_sales_strategy.value,
            AgentTrack.outreach.value,
            AgentTrack.closing_booking.value,
            AgentTrack.qa_logging.value,
        ]
        try:
            idx = track_sequence.index(current_track)
            if idx + 1 < len(track_sequence):
                # Return the first agent in the next track
                next_track_name = track_sequence[idx + 1]
                for agent_type, track in AGENT_TRACK_MAP.items():
                    if track.value == next_track_name:
                        return agent_type.value
        except (ValueError, IndexError):
            pass
        return None

    # ------------------------------------------------------------------
    # Execution
    # ------------------------------------------------------------------

    async def run(self, state: AgentState) -> dict[str, Any]:
        """Execute the agent graph with the given initial state.

        Args:
            state: Initial agent state (must include agent_type, log_id, context, etc.)

        Returns:
            Final state dict with result_payload populated.
        """
        try:
            result = await self.compiled.ainvoke(state)
            return result
        except Exception as e:
            logger.exception("Graph execution failed for agent=%s", state.get("agent_type"))
            return {
                **state,
                "error": str(e),
                "result_payload": {"error": str(e), "status": "failed"},
            }


# ---------------------------------------------------------------------------
# Singleton instance
# ---------------------------------------------------------------------------

_graph_instance: AgentGraph | None = None


def build_agent_graph() -> AgentGraph:
    """Build (or return cached) the agent graph instance."""
    global _graph_instance
    if _graph_instance is None:
        logger.info("Building 50-agent LangGraph ...")
        _graph_instance = AgentGraph()
        logger.info("Agent graph built successfully")
    return _graph_instance
