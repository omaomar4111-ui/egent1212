"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabase";
import type { DealRow, DealInsert, DealUpdate, DealWithClient } from "@/types/supabase";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Query key factory
// ---------------------------------------------------------------------------
export const dealKeys = {
  all: ["deals"] as const,
  list: () => [...dealKeys.all, "list"] as const,
  detail: (id: string) => [...dealKeys.all, "detail", id] as const,
};

// ---------------------------------------------------------------------------
// Fetch all deals with client info
// ---------------------------------------------------------------------------
async function fetchDeals(): Promise<DealWithClient[]> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("deals")
    .select("*, clients(company_name, industry)")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as DealWithClient[];
}

export function useDeals() {
  return useQuery({
    queryKey: dealKeys.list(),
    queryFn: fetchDeals,
  });
}

// ---------------------------------------------------------------------------
// Fetch single deal with client info
// ---------------------------------------------------------------------------
async function fetchDeal(id: string): Promise<DealWithClient | null> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("deals")
    .select("*, clients(company_name, industry)")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return data as unknown as DealWithClient | null;
}

export function useDeal(id: string) {
  return useQuery({
    queryKey: dealKeys.detail(id),
    queryFn: () => fetchDeal(id),
    enabled: !!id,
  });
}

// ---------------------------------------------------------------------------
// Create deal
// ---------------------------------------------------------------------------
async function createDeal(input: DealInsert): Promise<DealRow> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("deals")
    .insert(input)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export function useCreateDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dealKeys.list() });
      toast.success("Deal created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

// ---------------------------------------------------------------------------
// Update deal
// ---------------------------------------------------------------------------
async function updateDeal({
  id,
  ...input
}: DealUpdate & { id: string }): Promise<DealRow> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("deals")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export function useUpdateDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateDeal,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.list() });
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(data.id) });
      toast.success("Deal updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

// ---------------------------------------------------------------------------
// Update deal stage (quick action)
// ---------------------------------------------------------------------------
async function updateDealStage(id: string, stage: DealRow["stage"]): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { error } = await supabase.from("deals").update({ stage }).eq("id", id);
  if (error) throw new Error(error.message);
}

export function useUpdateDealStage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: DealRow["stage"] }) =>
      updateDealStage(id, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dealKeys.list() });
      toast.success("Deal stage updated");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

// ---------------------------------------------------------------------------
// Update ai_insights (for AI agents)
// ---------------------------------------------------------------------------
async function updateAiInsights(
  id: string,
  insights: Record<string, unknown>
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { error } = await supabase
    .from("deals")
    .update({ ai_insights: insights })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export function useUpdateAiInsights() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, insights }: { id: string; insights: Record<string, unknown> }) =>
      updateAiInsights(id, insights),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: dealKeys.list() });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

// ---------------------------------------------------------------------------
// Delete deal
// ---------------------------------------------------------------------------
async function deleteDeal(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { error } = await supabase.from("deals").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export function useDeleteDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteDeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dealKeys.list() });
      toast.success("Deal deleted");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
