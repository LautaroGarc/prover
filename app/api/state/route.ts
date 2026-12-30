import { NextResponse } from "next/server";
import { readStore, resetStore } from "@/lib/store";

export async function GET() {
  const data = await readStore();
  return NextResponse.json(data);
}

export async function POST() {
  const data = await resetStore();
  return NextResponse.json(data);
}
