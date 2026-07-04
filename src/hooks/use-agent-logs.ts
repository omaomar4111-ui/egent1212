"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabase";
import type { AgentLogRow, AgentLogInsert } from "@/types/supabase";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Query key factory
// ---------------------------------------------------------------------------
export const agentLogKeys = {
  all: ["agent_logs"] as const,
  list: (filters?: { dealId?: string; status?: string }) =>
    ["agent_logs", "list", filters].filter(Boolean) as readonly string[],
  detail: (id: string) => [...agentLogKeys.all, "detail", id] as const,
};

// ---------------------------------------------------------------------------
// Fetch agent logs
// ---------------------------------------------------------------------------
async function fetchAgentLogs(params?: {
  dealId?: string;
  status?: string;
  limit?: number;
}): Promise<AgentLogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  let query = supabase
    .from("agent_logs")
    .select("*")
    .order("created_at", { ascending: false });

  if (params?.dealId) {
    query = query.eq("deal_id", params.dealId);
  }
  if (params?.status) {
    query = query.eq("status", params.status);
  }
  if (params?.limit) {
    query = query.limit(params.limit);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export function useAgentLogs(params?: {
  dealId?: string;
  status?: string;
  limit?: number;
}) {
  return useQuery({
    queryKey: agentLogKeys.list(params),
    queryFn: () => fetchAgentLogs(params),
  });
}

// ---------------------------------------------------------------------------
// Real-time subscription (for live log streaming)
// ---------------------------------------------------------------------------
export function useAgentLogsSubscription(params?: { dealId?: string }) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const channel = supabase
      .channel("agent_logs_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "agent_logs",
          ...(params?.dealId ? { filter: `deal_id=eq.${params.dealId}` } : {}),
        },
        () => {
          queryClient.invalidateQueries({ queryKey: agentLogKeys.all });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, params?.dealId]);
}

// ---------------------------------------------------------------------------
// Get latest log for a deal (for status tracking)
// ---------------------------------------------------------------------------
export function useLatestAgentLog(dealId: string) {
  return useQuery({
    queryKey: [...agentLogKeys.all, "latest", dealId] as const,
    queryFn: async () => {
      const logs = await fetchAgentLogs({ dealId, limit: 1 });
      return logs[0] ?? null;
    },
    enabled: !!dealId,
    refetchInterval: 5_000, // Poll every 5s for status updates
  });
}

// ---------------------------------------------------------------------------
// Create agent log (triggered by server actions)
// ---------------------------------------------------------------------------
async function createAgentLog(input: AgentLogInsert): Promise<AgentLogRow> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("agent_logs")
    .insert(input)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export function useCreateAgentLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAgentLog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: agentLogKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
