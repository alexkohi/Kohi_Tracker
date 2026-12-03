import {
  DomainError,
  MAX_HALL_DESTAQUES,
  validarStatusConsumo,
} from "@/domain/types";
import { catalogoRepository } from "@/repositories/catalogo.repository";
import { midiaRepository } from "@/repositories/midia.repository";

export const catalogoService = {
  async listarDoUsuario(usuarioId: string) {
    return catalogoRepository.findByUsuario(usuarioId);
  },

  async adicionarMidia(
    usuarioId: string,
    input: { midiaId: string; status?: string; progressoAtual?: number }
  ) {
    const midia = await midiaRepository.findById(input.midiaId);
    if (!midia) {
      throw new DomainError("Mídia não encontrada.", 404);
    }

    // CT-06 / RN01: Unicidade de registro por usuário e mídia
    const existente = await catalogoRepository.findByUsuarioAndMidia(usuarioId, input.midiaId);
    if (existente) {
      throw new DomainError("Esta mídia já está no seu catálogo. Atualize o registro existente.", 409);
    }

    const status = validarStatusConsumo(input.status || "PLANEJO");
    const progressoAtual = input.progressoAtual ?? 0;

    if (progressoAtual < 0 || progressoAtual > midia.totalProgresso) {
      throw new DomainError(
        `O progresso deve estar entre 0 e ${midia.totalProgresso} ${midia.unidade}.`
      );
    }

    return catalogoRepository.create({
      usuarioId,
      midiaId: midia.id,
      status,
      progressoAtual,
    });
  },

  async atualizarRegistro(
    usuarioId: string,
    registroId: string,
    input: { status?: string; progressoAtual?: number; favorito?: boolean }
  ) {
    const registro = await catalogoRepository.findById(registroId);
    if (!registro || registro.usuarioId !== usuarioId) {
      throw new DomainError("Registro não encontrado no seu catálogo.", 404);
    }

    const dados: { status?: string; progressoAtual?: number; favorito?: boolean } = {};

    if (input.status !== undefined) {
      dados.status = validarStatusConsumo(input.status);
    }

    // CT-07: Validação de limite de progresso numérico
    if (input.progressoAtual !== undefined) {
      const prog = Number(input.progressoAtual);
      if (!Number.isInteger(prog) || prog < 0 || prog > registro.midia.totalProgresso) {
        throw new DomainError(
          `Progresso inválido. Informe um valor entre 0 e ${registro.midia.totalProgresso}.`
        );
      }
      dados.progressoAtual = prog;
    }

    // HU03: Limite do Hall de Destaques
    if (input.favorito !== undefined) {
      if (input.favorito && !registro.favorito) {
        const totalFavoritos = await catalogoRepository.countFavoritos(usuarioId);
        if (totalFavoritos >= MAX_HALL_DESTAQUES) {
          throw new DomainError(
            `O Hall de Destaques permite no máximo ${MAX_HALL_DESTAQUES} mídias favoritas.`
          );
        }
      }
      dados.favorito = input.favorito;
    }

    return catalogoRepository.update(registroId, dados);
  },

  async removerRegistro(usuarioId: string, registroId: string) {
    const registro = await catalogoRepository.findById(registroId);
    if (!registro || registro.usuarioId !== usuarioId) {
      throw new DomainError("Registro não encontrado no seu catálogo.", 404);
    }
    await catalogoRepository.delete(registroId);
  },
};
