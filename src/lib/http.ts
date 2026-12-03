import { NextResponse } from "next/server";
import { DomainError } from "@/domain/types";

export function handleApiError(error: unknown) {
  if (error instanceof DomainError) {
    return NextResponse.json({ error: error.message }, { status: error.statusCode });
  }
  console.error("Erro interno:", error);
  return NextResponse.json({ error: "Erro interno no servidor." }, { status: 500 });
}
