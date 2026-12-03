import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { catalogoService } from "@/services/catalogo.service";
import { handleApiError } from "@/lib/http";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const userId = getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }
    const body = await req.json();
    const registro = await catalogoService.atualizarRegistro(userId, params.id, body);
    return NextResponse.json({ registro }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const userId = getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }
    await catalogoService.removerRegistro(userId, params.id);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
