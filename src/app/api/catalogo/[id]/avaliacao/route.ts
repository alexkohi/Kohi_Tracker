import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { avaliacaoService } from "@/services/avaliacao.service";
import { handleApiError } from "@/lib/http";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const userId = getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }
    const body = await req.json();
    const avaliacao = await avaliacaoService.salvarAvaliacao(userId, params.id, body);
    return NextResponse.json({ avaliacao }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
