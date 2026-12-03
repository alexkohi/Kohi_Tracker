import { prisma } from "@/lib/prisma";

export const usuarioRepository = {
  findByEmail(email: string) {
    return prisma.usuario.findUnique({ where: { email } });
  },

  findById(id: string) {
    return prisma.usuario.findUnique({ where: { id } });
  },

  create(data: { email: string; senhaHash: string; apelido: string }) {
    return prisma.usuario.create({
      data: {
        ...data,
        avatarUrl: `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(data.apelido)}`,
      },
    });
  },

  updatePerfil(
    id: string,
    data: { apelido?: string; biografia?: string; avatarUrl?: string; bannerUrl?: string }
  ) {
    return prisma.usuario.update({
      where: { id },
      data,
    });
  },
};
