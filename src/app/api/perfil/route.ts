import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { perfilService } from "@/services/perfil.service";
import { handleApiError } from "@/lib/http";

export async function PUT(req: Request) {
  try {
    const userId = getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }
    const body = await req.json();
    const usuario = await perfilService.atualizarPerfil(userId, body);
    return NextResponse.json({ usuario }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
