import { DomainError, validarNotaAvaliacao } from "@/domain/types";
import { avaliacaoRepository } from "@/repositories/avaliacao.repository";
import { catalogoRepository } from "@/repositories/catalogo.repository";

export const avaliacaoService = {
  async salvarAvaliacao(
    usuarioId: string,
    registroId: string,
    input: { nota: number; comentario?: string }
  ) {
    const registro = await catalogoRepository.findById(registroId);
    if (!registro || registro.usuarioId !== usuarioId) {
      throw new DomainError("Registro não encontrado no seu catálogo.", 404);
    }

    // CT-08 / RN02: Não é permitido avaliar obra com status PLANEJO
    if (registro.status === "PLANEJO") {
      throw new DomainError(
        "Você precisa iniciar (FAZENDO) ou concluir (CONCLUIDO) a obra antes de avaliá-la."
      );
    }

    // CT-09: Nota entre 1 e 10
    const nota = validarNotaAvaliacao(Number(input.nota));
    const comentario = (input.comentario || "").trim();

    return avaliacaoRepository.upsert(registroId, { nota, comentario });
  },
};
