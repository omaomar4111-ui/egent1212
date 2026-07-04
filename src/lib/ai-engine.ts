// ============================================================================
// EGENT – AI Engine Simulation Layer
// ============================================================================
// This module mirrors the data contract of the planned Python FastAPI
// microservice. In production, these functions will call external AI APIs
// (OpenAI / Groq / LangGraph). For now, they simulate agent behaviour
// by updating agent_logs rows in Supabase.
// ============================================================================
// Contract reference:
//   POST /api/v1/agents/{agent_type}/execute
//   Request:  { deal_id?: string; params: Record<string, unknown> }
//   Response: { log_id: string; status: AgentStatus; result: Record<string, unknown> }
// ============================================================================

import { getSupabaseClient } from "@/lib/supabase";
import type { AgentType, AgentLogRow } from "@/types/supabase";

// ---------------------------------------------------------------------------
// Types matching the FastAPI data contract
// ---------------------------------------------------------------------------
export interface AgentExecutionRequest {
  deal_id?: string;
  params?: Record<string, unknown>;
}

export interface AgentExecutionResponse {
  log_id: string;
  status: "pending" | "running" | "completed" | "failed";
  result: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// In-memory queue simulation (will be replaced with Redis/BullMQ)
// ---------------------------------------------------------------------------
const simulationQueue: Array<{
  logId: string;
  agentType: AgentType;
  action: string;
  delay: number;
  resultPayload: Record<string, unknown>;
}> = [];

function processQueue() {
  const task = simulationQueue.shift();
  if (!task) return;

  setTimeout(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    // Mark as running
    await supabase
      .from("agent_logs")
      .update({ status: "running" })
      .eq("id", task.logId);

    // Simulate processing time
    setTimeout(async () => {
      await supabase
        .from("agent_logs")
        .update({
          status: "completed",
          result_payload: task.resultPayload,
        })
        .eq("id", task.logId);

      // Process next in queue
      processQueue();
    }, 2_000);
  }, 500);
}

// ---------------------------------------------------------------------------
// Execute an AI agent action
// ---------------------------------------------------------------------------
export async function executeAgent(
  agentType: AgentType,
  action: string,
  request: AgentExecutionRequest
): Promise<AgentExecutionResponse> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase not configured");
  }

  // Create the log entry with "pending" status
  const { data: log, error } = await supabase
    .from("agent_logs")
    .insert({
      agent_type: agentType,
      deal_id: request.deal_id ?? null,
      action_taken: action,
      status: "pending",
      result_payload: {},
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  // Enqueue simulation
  const simulatedResult = await generateSimulatedResult(agentType, action, request);
  simulationQueue.push({
    logId: log.id,
    agentType,
    action,
    delay: 1000,
    resultPayload: simulatedResult,
  });

  if (simulationQueue.length === 1) {
    processQueue();
  }

  return {
    log_id: log.id,
    status: "pending",
    result: {},
  };
}

// ---------------------------------------------------------------------------
// Get agent execution status
// ---------------------------------------------------------------------------
export async function getAgentStatus(logId: string) {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("agent_logs")
    .select("*")
    .eq("id", logId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

// ---------------------------------------------------------------------------
// Simulated result generation (will be replaced with real AI calls)
// ---------------------------------------------------------------------------
async function generateSimulatedResult(
  agentType: AgentType,
  action: string,
  request: AgentExecutionRequest
): Promise<Record<string, unknown>> {
  // This is where we'd call OpenAI / Groq / LangGraph
  // For now, return deterministic mock results
  const baseResult: Record<string, unknown> = {
    agent: agentType,
    action,
    executed_at: new Date().toISOString(),
    summary: `Simulated ${agentType} agent completed: ${action}`,
  };

  switch (agentType as string) {
    case "researcher":
      return {
        ...baseResult,
        findings: [
          "Market trend: increasing demand in enterprise AI",
          "Competitor analysis: 3 new entrants in Q2",
          "Recommendation: prioritize vertical-specific solutions",
        ],
        sources: ["industry_report_2026.pdf", "competitor_analysis_db"],
      };
    case "outreach":
      return {
        ...baseResult,
        email_draft: `Hi there,\n\nFollowing up on our conversation about how EGENT can help streamline your sales operations...`,
        sentiment_score: 0.85,
        suggested_follow_up: "3 days",
      };
    case "analyst":
      return {
        ...baseResult,
        deal_health_score: Math.floor(Math.random() * 40) + 60,
        risk_factors: ["Budget approval pending", "Decision-maker traveling"],
        next_best_action: "Schedule technical demo with IT team",
      };
    default:
      return baseResult;
  }
}
