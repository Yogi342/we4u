import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyAdmin } from "@/lib/admin";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  price: z.number().min(0, "Price must be >= 0"),
  original_price: z.number().min(0, "Original price must be >= 0"),
  category: z.string().min(1, "Category is required"),
  description: z.string().min(1, "Description is required"),
  details: z.array(z.string()).default([]),
  images: z.array(z.string()).min(1, "At least one image URL is required"),
});

export async function POST(request: Request) {
  try {
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: product, error } = await supabase
      .from("products")
      .insert({
        ...parsed.data,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("Product insert error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, product });
  } catch (err) {
    console.error("Product create API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, ...body } = await request.json();
    if (!id) {
      return NextResponse.json({ error: "Missing product ID" }, { status: 400 });
    }

    // Helper to map product ID string back to UUID format if needed
    const mapIdToUuid = (idString: string) => {
      if (idString.includes("-")) return idString;
      const num = idString.replace("prod_", "");
      return `a0000000-0000-0000-0000-${num.padStart(12, "0")}`;
    };
    const dbUuid = mapIdToUuid(id);

    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: product, error } = await supabase
      .from("products")
      .update({
        ...parsed.data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", dbUuid)
      .select()
      .single();

    if (error) {
      console.error("Product update error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, product });
  } catch (err) {
    console.error("Product update API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing product ID" }, { status: 400 });
    }

    const mapIdToUuid = (idString: string) => {
      if (idString.includes("-")) return idString;
      const num = idString.replace("prod_", "");
      return `a0000000-0000-0000-0000-${num.padStart(12, "0")}`;
    };
    const dbUuid = mapIdToUuid(id);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", dbUuid);

    if (error) {
      console.error("Product delete error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Product delete API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
