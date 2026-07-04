"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabase";
import type { ClientRow, ClientInsert, ClientUpdate } from "@/types/supabase";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Query key factory
// ---------------------------------------------------------------------------
export const clientKeys = {
  all: ["clients"] as const,
  list: () => [...clientKeys.all, "list"] as const,
  detail: (id: string) => [...clientKeys.all, "detail", id] as const,
};

// ---------------------------------------------------------------------------
// Fetch all clients
// ---------------------------------------------------------------------------
async function fetchClients(): Promise<ClientRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export function useClients() {
  return useQuery({
    queryKey: clientKeys.list(),
    queryFn: fetchClients,
  });
}

// ---------------------------------------------------------------------------
// Fetch single client
// ---------------------------------------------------------------------------
async function fetchClient(id: string): Promise<ClientRow | null> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export function useClient(id: string) {
  return useQuery({
    queryKey: clientKeys.detail(id),
    queryFn: () => fetchClient(id),
    enabled: !!id,
  });
}

// ---------------------------------------------------------------------------
// Create client
// ---------------------------------------------------------------------------
async function createClient(input: ClientInsert): Promise<ClientRow> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("clients")
    .insert(input)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export function useCreateClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.list() });
      toast.success("Client created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

// ---------------------------------------------------------------------------
// Update client
// ---------------------------------------------------------------------------
async function updateClient({
  id,
  ...input
}: ClientUpdate & { id: string }): Promise<ClientRow> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("clients")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export function useUpdateClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateClient,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: clientKeys.list() });
      queryClient.invalidateQueries({ queryKey: clientKeys.detail(data.id) });
      toast.success("Client updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

// ---------------------------------------------------------------------------
// Delete client
// ---------------------------------------------------------------------------
async function deleteClient(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export function useDeleteClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.list() });
      toast.success("Client deleted");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
