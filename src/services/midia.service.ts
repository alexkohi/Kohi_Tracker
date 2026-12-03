import { midiaRepository } from "@/repositories/midia.repository";

export const midiaService = {
  // ServicoAvaliacaoMidia: agrega avaliações e calcula nota média global
  async listarMidias(filters: { tipo?: string; busca?: string }) {
    const midias = await midiaRepository.findAll(filters);

    return midias.map((m) => {
      const notas = m.registros
        .map((r) => r.avaliacao?.nota)
        .filter((n): n is number => typeof n === "number");

      const notaMedia =
        notas.length > 0
          ? Number((notas.reduce((acc, n) => acc + n, 0) / notas.length).toFixed(1))
          : null;

      return {
        id: m.id,
        titulo: m.titulo,
        tipo: m.tipo,
        sinopse: m.sinopse,
        capaUrl: m.capaUrl,
        anoLancamento: m.anoLancamento,
        unidade: m.unidade,
        totalProgresso: m.totalProgresso,
        criador: m.criador,
        notaMedia,
        totalAvaliacoes: notas.length,
      };
    });
  },
};
