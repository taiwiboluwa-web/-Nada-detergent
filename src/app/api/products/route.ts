import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const revalidate = 60;

export async function GET() {
  try {
    const result = await db.query(
      `SELECT id, slug, name, category, summary, description, features, sizes, images, usage_instructions
       FROM products WHERE is_published = true ORDER BY sort_order ASC, created_at DESC`
    );
    return NextResponse.json({ products: result.rows }, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }
    });
  } catch {
    return NextResponse.json({ error: "Product information is temporarily unavailable." }, { status: 503 });
  }
}
