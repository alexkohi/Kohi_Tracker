import { DomainError, MAX_BIO_LENGTH } from "@/domain/types";
import { usuarioRepository } from "@/repositories/usuario.repository";

export const perfilService = {
  async atualizarPerfil(
    userId: string,
    input: { apelido?: string; biografia?: string; avatarUrl?: string; bannerUrl?: string }
  ) {
    const dados: { apelido?: string; biografia?: string; avatarUrl?: string; bannerUrl?: string } = {};

    if (input.apelido !== undefined) {
      const apelido = input.apelido.trim();
      if (apelido.length < 2) {
        throw new DomainError("O apelido deve ter pelo menos 2 caracteres.");
      }
      dados.apelido = apelido;
    }

    // CT-03: Limite de caracteres da biografia
    if (input.biografia !== undefined) {
      if (input.biografia.length > MAX_BIO_LENGTH) {
        throw new DomainError(`A biografia deve ter no máximo ${MAX_BIO_LENGTH} caracteres.`);
      }
      dados.biografia = input.biografia;
    }

    if (input.avatarUrl !== undefined && input.avatarUrl.trim()) {
      dados.avatarUrl = input.avatarUrl.trim();
    }

    if (input.bannerUrl !== undefined && input.bannerUrl.trim()) {
      dados.bannerUrl = input.bannerUrl.trim();
    }

    const atualizado = await usuarioRepository.updatePerfil(userId, dados);
    return {
      id: atualizado.id,
      email: atualizado.email,
      apelido: atualizado.apelido,
      biografia: atualizado.biografia,
      avatarUrl: atualizado.avatarUrl,
      bannerUrl: atualizado.bannerUrl,
    };
  },
};
