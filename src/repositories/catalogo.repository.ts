import { prisma } from "@/lib/prisma";

export const catalogoRepository = {
  findByUsuario(usuarioId: string) {
    return prisma.registroCatalogo.findMany({
      where: { usuarioId },
      include: {
        midia: true,
        avaliacao: true,
      },
      orderBy: { dataAtualizado: "desc" },
    });
  },

  findById(id: string) {
    return prisma.registroCatalogo.findUnique({
      where: { id },
      include: { midia: true, avaliacao: true },
    });
  },

  findByUsuarioAndMidia(usuarioId: string, midiaId: string) {
    return prisma.registroCatalogo.findUnique({
      where: {
        usuarioId_midiaId: { usuarioId, midiaId },
      },
    });
  },

  countFavoritos(usuarioId: string) {
    return prisma.registroCatalogo.count({
      where: { usuarioId, favorito: true },
    });
  },

  create(data: { usuarioId: string; midiaId: string; status: string; progressoAtual: number }) {
    return prisma.registroCatalogo.create({
      data,
      include: { midia: true, avaliacao: true },
    });
  },

  update(
    id: string,
    data: { status?: string; progressoAtual?: number; favorito?: boolean }
  ) {
    return prisma.registroCatalogo.update({
      where: { id },
      data,
      include: { midia: true, avaliacao: true },
    });
  },

  delete(id: string) {
    return prisma.registroCatalogo.delete({ where: { id } });
  },
};
