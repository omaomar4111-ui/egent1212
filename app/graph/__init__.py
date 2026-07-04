# EGENT – LangGraph Multi-Agent Orchestrator
# ==============================================================================
# This package implements the full 50-agent LangGraph network across 5 tracks:
#   Track 1: Lead Gen & Scraping (10 agents)
#   Track 2: Pre-Sales & Strategy Formulation (10 agents)
#   Track 3: Automated Personalized Outreach (15 agents)
#   Track 4: Objection Handling & Closing/Calendar Booking (10 agents)
#   Track 5: System Logging & QA Analytics (5 agents)
#
# Graph structure:
#   - Each track is a subgraph with sequential + parallel agent nodes
#   - A super-graph routes requests to the correct track subgraph
#   - Hybrid AI: simple/standard → Ollama (local), complex/critical → Gemini
# ==============================================================================

from app.graph.builder import build_agent_graph, AgentGraph

__all__ = ["build_agent_graph", "AgentGraph"]
