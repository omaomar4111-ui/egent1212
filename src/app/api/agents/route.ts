import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import type { AgentType } from "@/types/supabase";

// ---------------------------------------------------------------------------
// POST /api/agents
// ---------------------------------------------------------------------------
// Body: { agent_type: AgentType; action: string; deal_id?: string; params?: Record<string, unknown> }
// Response: { log_id: string; status: string }
// ---------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { agent_type, action, deal_id } = body as {
      agent_type: AgentType;
      action: string;
      deal_id?: string;
    };

    if (!agent_type || !action) {
      return NextResponse.json(
        { error: "agent_type and action are required" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const supabase = createServerClient(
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

    // Check authentication
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Create agent log
    const { data: log, error } = await supabase
      .from("agent_logs")
      .insert({
        agent_type,
        deal_id: deal_id ?? null,
        action_taken: action,
        status: "running",
        result_payload: {},
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Simulate async completion
    simulateCompletion(log.id, action);

    return NextResponse.json({
      log_id: log.id,
      status: log.status,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// GET /api/agents?log_id=...
// ---------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  const logId = request.nextUrl.searchParams.get("log_id");

  if (!logId) {
    return NextResponse.json(
      { error: "log_id query parameter required" },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(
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

  const { data, error } = await supabase
    .from("agent_logs")
    .select("*")
    .eq("id", logId)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(data);
}

// ---------------------------------------------------------------------------
// Simulation helper
// ---------------------------------------------------------------------------
async function simulateCompletion(logId: string, action: string) {
  // In production, this would be a job queue worker (Python FastAPI + Redis)
  await new Promise((resolve) => setTimeout(resolve, 3000));

  const cookieStore = await cookies();
  const supabase = createServerClient(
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
