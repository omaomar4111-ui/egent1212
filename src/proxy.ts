import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/supabase";

// ---------------------------------------------------------------------------
// Role → route access matrix
// ---------------------------------------------------------------------------
const roleAccess: Record<string, string[]> = {
  ceo: ["/dashboard", "/crm", "/agents", "/manager"],
  account_manager: ["/dashboard", "/crm", "/agents", "/manager"],
  sales: ["/dashboard", "/crm", "/agents"], // no /manager
  designer: ["/dashboard", "/agents"], // no /crm (financial), no /manager
};

const publicRoutes = ["/", "/auth/login", "/auth/signup", "/auth/callback"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Create Supabase client
  const response = NextResponse.next();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            response.cookies.set(name, value)
          );
        },
      },
    }
  );

  // Get session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Not authenticated → redirect to login
  if (!session) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Check role-based access
  const role = (session.user.user_metadata?.role as string) ?? "sales";
  const allowedRoutes = roleAccess[role] ?? [];

  const isRouteAllowed = allowedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (!isRouteAllowed) {
    // Redirect to dashboard as fallback
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    // Match all routes except static files, _next, images, etc.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
