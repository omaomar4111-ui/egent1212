"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Database } from "@/types/supabase";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
async function getServerClient() {
  const cookieStore = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    }
  );
}

// ---------------------------------------------------------------------------
// Sign Up
// ---------------------------------------------------------------------------
export async function signup(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("full_name") as string;
  const role = (formData.get("role") as string) || "sales";

  const supabase = await getServerClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // Trigger is handling public.users row creation.
  // Redirect to login with confirmation message.
  return { success: true, message: "Check your email to confirm your account." };
}

// ---------------------------------------------------------------------------
// Sign In
// ---------------------------------------------------------------------------
export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await getServerClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard");
}

// ---------------------------------------------------------------------------
// Sign Out
// ---------------------------------------------------------------------------
export async function signout() {
  const supabase = await getServerClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}

// ---------------------------------------------------------------------------
// Get current user with role
// ---------------------------------------------------------------------------
export async function getCurrentUser() {
  const supabase = await getServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user) return null;

  const role = session.user.user_metadata?.role as string | undefined;

  return {
    id: session.user.id,
    email: session.user.email!,
    fullName: (session.user.user_metadata?.full_name as string) || session.user.email!.split("@")[0],
    role: (role as Database["public"]["Enums"]["user_role"]) || "sales",
  };
}
