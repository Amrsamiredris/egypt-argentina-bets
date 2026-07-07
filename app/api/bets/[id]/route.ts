import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin";
import { removeBet } from "@/lib/bets";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(request: Request, context: RouteContext) {
  const passcode = request.headers.get("x-admin-passcode");
  if (!isAdminAuthorized(passcode)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const deleted = await removeBet(id);
    if (!deleted) {
      return NextResponse.json({ error: "Bet not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/bets failed:", error);
    return NextResponse.json(
      { error: "Could not delete bet." },
      { status: 500 },
    );
  }
}
