import { NextResponse } from "next/server";
import { congressContactEmail } from "@/lib/congress-contact";

export async function POST() {
  return NextResponse.json(
    { error: "This form is closed.", contactEmail: congressContactEmail },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
