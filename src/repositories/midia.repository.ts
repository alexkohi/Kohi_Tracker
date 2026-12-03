import { prisma } from "@/lib/prisma";

export const midiaRepository = {
  findAll(filters: { tipo?: string; busca?: string }) {
    return prisma.midia.findMany({
      where: {
        ...(filters.tipo && filters.tipo !== "TODOS" ? { tipo: filters.tipo } : {}),
        ...(filters.busca
          ? {
              titulo: {
                contains: filters.busca,
              },
            }
          : {}),
      },
      include: {
        registros: {
          include: {
            avaliacao: true,
          },
        },
      },
      orderBy: { titulo: "asc" },
    });
  },

  findById(id: string) {
    return prisma.midia.findUnique({ where: { id } });
  },
};
