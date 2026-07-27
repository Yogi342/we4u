import { createClient } from "@supabase/supabase-js";

/**
 * Validates the Authorization: Bearer <JWT> token from request headers,
 * retrieves the authenticated user from Supabase, and checks if the
 * corresponding record in the 'users' table has the 'admin' role.
 * 
 * Returns the authenticated user object if they are an admin, or throws
 * an error/returns null if unauthorized.
 */
export async function verifyAdmin(request: Request) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }
    const token = authHeader.substring(7);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("verifyAdmin: Missing Supabase configurations.");
      return null;
    }

    // Create admin Supabase client with Service Role Key
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Authenticate user JWT using the token directly in the auth namespace
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError || !user) {
      console.error("verifyAdmin: JWT validation failed:", userError?.message);
      return null;
    }

    // 2. Query user profile role using service role client
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("users")
      .select("role, email")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile) {
      console.error("verifyAdmin: Profile fetch failed or user not found:", profileError?.message);
      return null;
    }

    if (profile.role !== "admin") {
      console.warn(`verifyAdmin: Access denied for non-admin user: ${profile.email}`);
      return null;
    }

    return user;
  } catch (err) {
    console.error("verifyAdmin: Unexpected exception:", err);
    return null;
  }
}
