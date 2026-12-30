import { connection, NextResponse } from "next/server";
import { readStore, resetStore } from "@/lib/store";

export async function GET() {
  await connection();
  const data = await readStore();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST() {
  const data = await resetStore();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
