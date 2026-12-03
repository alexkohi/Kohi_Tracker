import bcrypt from "bcryptjs";
import { DomainError, validarEmail } from "@/domain/types";
import { usuarioRepository } from "@/repositories/usuario.repository";

export const authService = {
  async registrar(input: { apelido: string; email: string; senha: string }) {
    const email = validarEmail(input.email);
    const apelido = input.apelido?.trim();

    if (!apelido || apelido.length < 2) {
      throw new DomainError("O apelido deve ter pelo menos 2 caracteres.");
    }
    if (!input.senha || input.senha.length < 6) {
      throw new DomainError("A senha deve ter pelo menos 6 caracteres.");
    }

    // CT-02: Bloquear e-mail duplicado
    const existente = await usuarioRepository.findByEmail(email);
    if (existente) {
      throw new DomainError("Este e-mail já está em uso.", 409);
    }

    const senhaHash = await bcrypt.hash(input.senha, 10);
    const usuario = await usuarioRepository.create({ email, senhaHash, apelido });

    return {
      id: usuario.id,
      email: usuario.email,
      apelido: usuario.apelido,
      biografia: usuario.biografia,
      avatarUrl: usuario.avatarUrl,
      bannerUrl: usuario.bannerUrl,
    };
  },

  async autenticar(input: { email: string; senha: string }) {
    const email = validarEmail(input.email);
    const usuario = await usuarioRepository.findByEmail(email);

    if (!usuario) {
      throw new DomainError("E-mail ou senha inválidos.", 401);
    }

    const senhaValida = await bcrypt.compare(input.senha, usuario.senhaHash);
    if (!senhaValida) {
      throw new DomainError("E-mail ou senha inválidos.", 401);
    }

    return {
      id: usuario.id,
      email: usuario.email,
      apelido: usuario.apelido,
      biografia: usuario.biografia,
      avatarUrl: usuario.avatarUrl,
      bannerUrl: usuario.bannerUrl,
    };
  },

  async obterPerfilAtual(userId: string) {
    const usuario = await usuarioRepository.findById(userId);
    if (!usuario) return null;
    return {
      id: usuario.id,
      email: usuario.email,
      apelido: usuario.apelido,
      biografia: usuario.biografia,
      avatarUrl: usuario.avatarUrl,
      bannerUrl: usuario.bannerUrl,
    };
  },
};
