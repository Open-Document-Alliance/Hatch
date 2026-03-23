import { NextResponse } from "next/server";
import { bootstrapAdminSchema } from "@hatch/types";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  const parsed = bootstrapAdminSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? "Invalid setup payload." },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  const { data: settings, error: settingsError } = await supabase
    .from("hackathon_settings")
    .select("id, is_initialized")
    .eq("id", 1)
    .single();

  if (settingsError) {
    return NextResponse.json(
      { error: "Unable to read event settings." },
      { status: 500 }
    );
  }

  if (settings.is_initialized) {
    return NextResponse.json(
      { error: "This deployment has already been initialized." },
      { status: 409 }
    );
  }

  const { count: adminCount, error: adminsError } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");

  if (adminsError) {
    return NextResponse.json(
      { error: "Unable to verify admin state." },
      { status: 500 }
    );
  }

  if ((adminCount ?? 0) > 0) {
    return NextResponse.json(
      { error: "Admin accounts already exist for this deployment." },
      { status: 409 }
    );
  }

  const { data: createdUser, error: createUserError } =
    await supabase.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: {
        full_name: parsed.data.full_name,
        role: "admin",
      },
    });

  if (createUserError || !createdUser.user) {
    return NextResponse.json(
      { error: createUserError?.message ?? "Unable to create the first admin." },
      { status: 400 }
    );
  }

  const { data: updatedSettings, error: updateError } = await supabase
    .from("hackathon_settings")
    .update({
      hackathon_name: parsed.data.hackathon_name,
      is_initialized: true,
      initialized_at: new Date().toISOString(),
      initialized_by: createdUser.user.id,
      portal_active: false,
      portal_active_from: null,
      portal_active_until: null,
    })
    .eq("id", 1)
    .eq("is_initialized", false)
    .select("id")
    .single();

  if (updateError || !updatedSettings) {
    await supabase.auth.admin.deleteUser(createdUser.user.id);
    return NextResponse.json(
      { error: "Unable to finalize event setup." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Event initialized. You can now sign in as the first admin.",
  });
}
