import { NextResponse } from "next/server";
import { createAdminSchema } from "@hatch/types";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const parsed = createAdminSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? "Invalid admin payload." },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();
  const { data: createdUser, error } = await adminClient.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: {
      full_name: parsed.data.full_name,
      role: "admin",
    },
  });

  if (error || !createdUser.user) {
    return NextResponse.json(
      { error: error?.message ?? "Unable to create admin account." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Admin account created.",
  });
}
