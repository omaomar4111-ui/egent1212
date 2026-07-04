"use client";

import { useQuery } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabase";
import type { UserRow } from "@/types/supabase";

// ---------------------------------------------------------------------------
// Query key factory
// ---------------------------------------------------------------------------
export const userKeys = {
  all: ["users"] as const,
  list: () => [...userKeys.all, "list"] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
};

// ---------------------------------------------------------------------------
// Fetch all team members
// ---------------------------------------------------------------------------
async function fetchUsers(): Promise<UserRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export function useUsers() {
  return useQuery({
    queryKey: userKeys.list(),
    queryFn: fetchUsers,
  });
}

// ---------------------------------------------------------------------------
// Fetch single user by ID
// ---------------------------------------------------------------------------
async function fetchUser(id: string): Promise<UserRow | null> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => fetchUser(id),
    enabled: !!id,
  });
}

// ---------------------------------------------------------------------------
// Fetch current user's profile
// ---------------------------------------------------------------------------
async function fetchCurrentUser(): Promise<UserRow | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return null;

  return fetchUser(session.user.id);
}

export function useCurrentUser() {
  return useQuery({
    queryKey: userKeys.detail("me"),
    queryFn: fetchCurrentUser,
  });
}
