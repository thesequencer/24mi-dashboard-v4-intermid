import { NextRequest, NextResponse } from "next/server";
import { getDb, ensureTable } from "@/lib/db";

// Everything is stored under one fixed user_id since this is a personal,
// single-user dashboard. If you ever wanted multiple people using it,
// this is the piece you'd change to a real per-person id from a login.
const USER_ID = "primary";

function checkAuth(req: NextRequest): boolean {
  const passcode = req.headers.get("x-dashboard-passcode");
  const expected = process.env.DASHBOARD_PASSCODE;
  // Trimmed comparison: a trailing space or newline pasted into Vercel's
  // environment variable field (very easy to do by accident, and
  // invisible once saved) would otherwise cause every single passcode
  // attempt to fail forever with no visible reason why.
  if (!passcode || !expected) return false;
  return passcode.trim() === expected.trim();
}

export async function GET(req: NextRequest) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await ensureTable();
    const sql = getDb();
    const rows = await sql`
      SELECT data FROM dashboard_data WHERE user_id = ${USER_ID}
    `;
    if (rows.length === 0) {
      return NextResponse.json({ data: null });
    }
    return NextResponse.json({ data: rows[0].data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await ensureTable();
    const body = await req.json();
    const sql = getDb();
    await sql`
      INSERT INTO dashboard_data (user_id, data, updated_at)
      VALUES (${USER_ID}, ${JSON.stringify(body)}, NOW())
      ON CONFLICT (user_id)
      DO UPDATE SET data = ${JSON.stringify(body)}, updated_at = NOW()
    `;
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
