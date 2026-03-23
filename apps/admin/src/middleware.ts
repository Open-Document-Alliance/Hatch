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

  // Timer display is public (castable to screens)
  if (pathname.startsWith("/timer/") && pathname.endsWith("/display")) {
    return supabaseResponse;
  }

  if (pathname.startsWith("/setup")) {
    if (!isInitialized) {
      return supabaseResponse;
    }

    if (!user) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.redirect(new URL("/participants", request.url));
  }

  if (!isInitialized) {
    return NextResponse.redirect(new URL("/setup", request.url));
  }

  // Auth routes: redirect to dashboard if logged in
  if (pathname.startsWith("/login")) {
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role === "admin") {
        return NextResponse.redirect(new URL("/participants", request.url));
      }
      await supabase.auth.signOut();
      return NextResponse.redirect(
        new URL("/login?error=not_admin", request.url)
      );
    }
    return supabaseResponse;
  }

  // All dashboard routes require admin
  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return NextResponse.redirect(
      new URL("/login?error=not_admin", request.url)
    );
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api|auth|timer/.*?/display).*)",
  ],
};
