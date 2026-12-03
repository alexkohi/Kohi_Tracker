import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { authService } from "@/services/auth.service";

export async function GET() {
  const userId = getSessionUserId();
  if (!userId) {
    return NextResponse.json({ usuario: null }, { status: 200 });
  }
  const usuario = await authService.obterPerfilAtual(userId);
  return NextResponse.json({ usuario }, { status: 200 });
}
