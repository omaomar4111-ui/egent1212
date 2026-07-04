"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { AgentType } from "@/types/supabase";

// ---------------------------------------------------------------------------
// Helper — create an untyped server client (RLS secures the data).
// Avoids complex generic inference issues with @supabase/ssr + Database types
// in edge environments.
// ---------------------------------------------------------------------------
async function getSupabase() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );
}

// ---------------------------------------------------------------------------
// Trigger an AI agent
// ---------------------------------------------------------------------------
export async function triggerAgent(formData: FormData) {
  const agentType = formData.get("agent_type") as AgentType;
  const dealId = formData.get("deal_id") as string | null;
  const action = formData.get("action") as string;

  const supabase = await getSupabase();

  const { data: log, error } = await supabase
    .from("agent_logs")
    .insert({
      agent_type: agentType,
      deal_id: dealId || null,
      action_taken: action,
      status: "running",
      result_payload: {},
    })
    .select("*")
    .single();

  if (error) {
    return { error: error.message };
  }

  simulateAgentCompletion(log.id, action);

  return { success: true, log_id: log.id, status: log.status };
}

// ---------------------------------------------------------------------------
// Simulate agent completion (will be replaced with Python FastAPI)
// ---------------------------------------------------------------------------
async function simulateAgentCompletion(logId: string, action: string) {
  const supabase = await getSupabase();
  await new Promise((resolve) => setTimeout(resolve, 3000));

  await supabase
    .from("agent_logs")
    .update({
      status: "completed",
      result_payload: {
        summary: `Completed: ${action}`,
        executed_at: new Date().toISOString(),
        simulated: true,
      },
    })
    .eq("id", logId);
}

// ---------------------------------------------------------------------------
// Check agent log status
// ---------------------------------------------------------------------------
export async function getAgentLogStatus(logId: string) {
  const supabase = await getSupabase();

  const { data, error } = await supabase
    .from("agent_logs")
    .select("*")
    .eq("id", logId)
    .single();

  if (error) return { error: error.message };
  return { status: data.status, result: data.result_payload };
}
