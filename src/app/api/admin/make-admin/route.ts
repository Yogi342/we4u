import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/**
 * A secure developer utility route to elevate any user account to the 'admin' role.
 * Usage: GET /api/admin/make-admin?email=user@example.com&secret=<SUPABASE_SERVICE_ROLE_KEY>
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const secret = searchParams.get("secret");

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    if (!email || !secret) {
      return NextResponse.json({ error: "Missing email or secret parameter" }, { status: 400 });
    }

    // Verify secret matches the server's service role key
    if (secret !== supabaseServiceKey) {
      return NextResponse.json({ error: "Unauthorized: Invalid secret" }, { status: 401 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Update the role in public.users table
    const { data, error } = await supabase
      .from("users")
      .update({ role: "admin" })
      .eq("email", email.trim().toLowerCase())
      .select();

    if (error) {
      console.error("Make Admin DB error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: "User profile not found. Make sure the user has logged in once to sync their profile." }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      message: `User ${email} has been successfully elevated to the 'admin' role.`,
      profile: data[0]
    });
  } catch (err) {
    console.error("Make Admin API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
