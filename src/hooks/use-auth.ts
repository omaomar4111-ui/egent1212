"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase";
import type { UserRole } from "@/types/supabase";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: import("@supabase/supabase-js").Session | null } }) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email!,
          fullName:
            (session.user.user_metadata?.full_name as string) ??
            session.user.email!.split("@")[0],
          role: (session.user.user_metadata?.role as UserRole) ?? "sales",
        });
      }
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    }: { data: { subscription: { unsubscribe: () => void } } } = supabase.auth.onAuthStateChange((_event: string, session: import("@supabase/supabase-js").Session | null) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email!,
          fullName:
            (session.user.user_metadata?.full_name as string) ??
            session.user.email!.split("@")[0],
          role: (session.user.user_metadata?.role as UserRole) ?? "sales",
        });
      } else {
        setUser(null);
      }
      setLoading(false);
      router.refresh();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  return { user, loading, isAuthenticated: !!user };
}
