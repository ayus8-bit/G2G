import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  try {
    const benchmarks = db.prepare("SELECT * FROM historical_prices ORDER BY item_name ASC").all();
    return NextResponse.json(benchmarks);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch benchmarks" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { item_name, unit_price, vendor_name } = await request.json();
    const insert = db.prepare("INSERT INTO historical_prices (item_name, unit_price, vendor_name) VALUES (?, ?, ?)");
    insert.run(item_name, unit_price, vendor_name);
    return NextResponse.json({ message: "Benchmark added" }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to add benchmark" }, { status: 500 });
  }
}
