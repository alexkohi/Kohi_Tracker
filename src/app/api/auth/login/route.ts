import { NextResponse } from "next/server";
import { authService } from "@/services/auth.service";
import { setSessionCookie } from "@/lib/session";
import { handleApiError } from "@/lib/http";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const usuario = await authService.autenticar(body);
    setSessionCookie(usuario.id);
    return NextResponse.json({ usuario }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
