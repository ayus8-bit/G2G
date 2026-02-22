import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  try {
    const history = db.prepare("SELECT * FROM negotiation_history ORDER BY created_at DESC").all();
    return NextResponse.json(history);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { vendor_name, original_quote, counter_offer, final_price, status } = await request.json();
    const insert = db.prepare("INSERT INTO negotiation_history (vendor_name, original_quote, counter_offer, final_price, status) VALUES (?, ?, ?, ?, ?)");
    insert.run(vendor_name, original_quote, counter_offer, final_price, status);
    return NextResponse.json({ message: "History recorded" }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to record history" }, { status: 500 });
  }
}
