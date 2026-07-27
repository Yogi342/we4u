import { getSupabaseServer } from "./server";

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: Date;
}

/**
 * ponytail: database-backed rate limiting introduces an extra database roundtrip per request.
 * Ceiling: ~100 requests/second. Upgrade path: switch to Redis (e.g. Upstash) or an in-memory store like LRU.
 */
export async function checkRateLimit(
  ipAddress: string,
  route: string,
  limit = 60,
  windowMs = 60000
): Promise<RateLimitResult> {
  const supabase = getSupabaseServer(true); // Must use service role key for write access on protected table
  const now = new Date();

  try {
    // 1. Fetch current hit record
    const { data: record, error } = await supabase
      .from("rate_limit_hits")
      .select("hit_count, reset_at")
      .eq("ip_address", ipAddress)
      .eq("route", route)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 is code for 'zero rows returned' - other errors we log and fail open to protect UX
      console.error("Rate limiter db select error:", error);
      return { success: true, limit, remaining: limit - 1, reset: now };
    }

    const resetAtDate = record ? new Date(record.reset_at) : new Date(now.getTime() + windowMs);

    // 2. Check if window has expired
    if (!record || now > resetAtDate) {
      const newResetAt = new Date(now.getTime() + windowMs);
      const { error: upsertError } = await supabase
        .from("rate_limit_hits")
        .upsert({
          ip_address: ipAddress,
          route,
          hit_count: 1,
          reset_at: newResetAt.toISOString(),
        }, { onConflict: "ip_address,route" });

      if (upsertError) {
        console.error("Rate limiter db upsert error:", upsertError);
      }

      return {
        success: true,
        limit,
        remaining: limit - 1,
        reset: newResetAt,
      };
    }

    // 3. Check if limit exceeded
    if (record.hit_count >= limit) {
      return {
        success: false,
        limit,
        remaining: 0,
        reset: resetAtDate,
      };
    }

    // 4. Increment hit count
    const { error: updateError } = await supabase
      .from("rate_limit_hits")
      .update({ hit_count: record.hit_count + 1 })
      .eq("ip_address", ipAddress)
      .eq("route", route);

    if (updateError) {
      console.error("Rate limiter db update error:", updateError);
    }

    return {
      success: true,
      limit,
      remaining: limit - (record.hit_count + 1),
      reset: resetAtDate,
    };
  } catch (err) {
    console.error("Rate limiter exception:", err);
    // Fail open if the database check crashes, keeping the app accessible
    return { success: true, limit, remaining: limit - 1, reset: now };
  }
}
