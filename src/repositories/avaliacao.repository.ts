import { prisma } from "@/lib/prisma";

export const avaliacaoRepository = {
  upsert(registroId: string, data: { nota: number; comentario: string }) {
    return prisma.avaliacao.upsert({
      where: { registroId },
      update: {
        nota: data.nota,
        comentario: data.comentario,
        dataPublicacao: new Date(),
      },
      create: {
        registroId,
        nota: data.nota,
        comentario: data.comentario,
      },
    });
  },
};
