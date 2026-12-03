import { NextResponse } from "next/server";
import { midiaService } from "@/services/midia.service";
import { handleApiError } from "@/lib/http";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const tipo = searchParams.get("tipo") || undefined;
    const busca = searchParams.get("busca") || undefined;
    const midias = await midiaService.listarMidias({ tipo, busca });
    return NextResponse.json({ midias }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
