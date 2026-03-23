import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@hatch/supabase";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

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
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options as Record<string, unknown>)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const { data: settings } = await supabase
    .from("hackathon_settings")
    .select("is_initialized")
    .eq("id", 1)
    .single();
  const isInitialized = settings?.is_initialized ?? false;

  if (!isInitialized) {
    if (pathname.startsWith("/closed")) {
      return supabaseResponse;
    }

    return NextResponse.redirect(new URL("/closed", request.url));
  }

  // Auth routes: redirect to dashboard if already logged in
  if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
    if (user) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return supabaseResponse;
  }

  // Portal routes: require auth + check portal status
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/team")) {
    if (!user) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Check if portal is open
    const { data: isOpen } = await supabase.rpc("is_portal_open");
    if (!isOpen) {
      return NextResponse.redirect(new URL("/closed", request.url));
    }

    return supabaseResponse;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api|auth).*)",
  ],
};
