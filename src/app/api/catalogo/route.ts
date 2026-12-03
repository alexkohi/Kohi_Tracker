import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { catalogoService } from "@/services/catalogo.service";
import { handleApiError } from "@/lib/http";

export async function GET() {
  try {
    const userId = getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }
    const registros = await catalogoService.listarDoUsuario(userId);
    return NextResponse.json({ registros }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const userId = getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "Faça login para adicionar obras ao catálogo." }, { status: 401 });
    }
    const body = await req.json();
    const registro = await catalogoService.adicionarMidia(userId, body);
    return NextResponse.json({ registro }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
