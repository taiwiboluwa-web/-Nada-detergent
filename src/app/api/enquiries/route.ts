import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const enquirySchema = z.object({
  category: z.enum(["general", "product", "retailer", "distribution", "corporate", "media"]),
  fullName: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  phone: z.string().trim().max(40).optional().default(""),
  subject: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(0).optional()
});

export async function POST(request: Request) {
  try {
    const payload: unknown = await request.json();
    const parsed = enquirySchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please check the details and try again.", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const data = parsed.data;
    // Honeypot: silently accept automated submissions without storing them.
    if (data.website) return NextResponse.json({ ok: true });
    await db.query(
      `INSERT INTO enquiries (category, full_name, email, phone, subject, message)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [data.category, data.fullName, data.email, data.phone, data.subject, data.message]
    );
    return NextResponse.json({ ok: true, message: "Thank you. Your enquiry has been received." }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "We couldn't submit your enquiry right now. Please try again shortly." }, { status: 503 });
  }
}
