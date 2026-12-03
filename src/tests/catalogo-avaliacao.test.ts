import { describe, it, expect, vi, beforeEach } from "vitest";
import { catalogoService } from "@/services/catalogo.service";
import { avaliacaoService } from "@/services/avaliacao.service";
import { catalogoRepository } from "@/repositories/catalogo.repository";
import { midiaRepository } from "@/repositories/midia.repository";
import { avaliacaoRepository } from "@/repositories/avaliacao.repository";
import { DomainError } from "@/domain/types";

vi.mock("@/repositories/catalogo.repository");
vi.mock("@/repositories/midia.repository");
vi.mock("@/repositories/avaliacao.repository");

describe("KohiTracker — Regras de Negócio do Catálogo e Avaliações", () => {
  const usuarioId = "user-1";
  const midiaMock = {
    id: "midia-1",
    titulo: "O Hobbit",
    tipo: "LIVRO",
    unidade: "paginas",
    totalProgresso: 300,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("CT-05: deve adicionar uma mídia válida ao catálogo com status PLANEJO", async () => {
    vi.mocked(midiaRepository.findById).mockResolvedValue(midiaMock as any);
    vi.mocked(catalogoRepository.findByUsuarioAndMidia).mockResolvedValue(null);
    vi.mocked(catalogoRepository.create).mockResolvedValue({
      id: "reg-1",
      usuarioId,
      midiaId: midiaMock.id,
      status: "PLANEJO",
      progressoAtual: 0,
      favorito: false,
    } as any);

    const resultado = await catalogoService.adicionarMidia(usuarioId, {
      midiaId: midiaMock.id,
      status: "PLANEJO",
      progressoAtual: 0,
    });

    expect(resultado.status).toBe("PLANEJO");
    expect(resultado.progressoAtual).toBe(0);
  });

  it("CT-06 (RN-02): deve bloquear duplicidade da mesma mídia no catálogo do usuário", async () => {
    vi.mocked(midiaRepository.findById).mockResolvedValue(midiaMock as any);
    vi.mocked(catalogoRepository.findByUsuarioAndMidia).mockResolvedValue({
      id: "reg-existente",
    } as any);

    await expect(
      catalogoService.adicionarMidia(usuarioId, { midiaId: midiaMock.id })
    ).rejects.toThrow(DomainError);
  });

  it("CT-07 (RN-04): deve aceitar progresso exatamente no limite máximo da obra (300/300)", async () => {
    vi.mocked(catalogoRepository.findById).mockResolvedValue({
      id: "reg-1",
      usuarioId,
      status: "FAZENDO",
      progressoAtual: 120,
      favorito: false,
      midia: midiaMock,
    } as any);

    vi.mocked(catalogoRepository.update).mockResolvedValue({
      id: "reg-1",
      progressoAtual: 300,
    } as any);

    const atualizado = await catalogoService.atualizarRegistro(usuarioId, "reg-1", {
      progressoAtual: 300,
    });

    expect(atualizado.progressoAtual).toBe(300);
  });

  it("RN-04 (Negativo): deve rejeitar progresso acima do total da obra (301/300)", async () => {
    vi.mocked(catalogoRepository.findById).mockResolvedValue({
      id: "reg-1",
      usuarioId,
      status: "FAZENDO",
      progressoAtual: 120,
      favorito: false,
      midia: midiaMock,
    } as any);

    await expect(
      catalogoService.atualizarRegistro(usuarioId, "reg-1", { progressoAtual: 301 })
    ).rejects.toThrow(/Progresso inválido/);
  });

  it("CT-08 (RN-03): deve impedir avaliação quando o status ainda é PLANEJO", async () => {
    vi.mocked(catalogoRepository.findById).mockResolvedValue({
      id: "reg-1",
      usuarioId,
      status: "PLANEJO",
      midia: midiaMock,
    } as any);

    await expect(
      avaliacaoService.salvarAvaliacao(usuarioId, "reg-1", {
        nota: 9,
        comentario: "Ainda nem assisti",
      })
    ).rejects.toThrow(/iniciar \(FAZENDO\) ou concluir \(CONCLUIDO\)/);
  });

  it("CT-09: deve salvar avaliação válida com nota no limite superior (10)", async () => {
    vi.mocked(catalogoRepository.findById).mockResolvedValue({
      id: "reg-1",
      usuarioId,
      status: "CONCLUIDO",
      midia: midiaMock,
    } as any);

    vi.mocked(avaliacaoRepository.upsert).mockResolvedValue({
      id: "av-1",
      registroId: "reg-1",
      nota: 10,
      comentario: "Obra impecável.",
    } as any);

    const avaliacao = await avaliacaoService.salvarAvaliacao(usuarioId, "reg-1", {
      nota: 10,
      comentario: "Obra impecável.",
    });

    expect(avaliacao.nota).toBe(10);
  });

  it("RN-06: deve bloquear mais de 4 itens no Hall de Destaques", async () => {
    vi.mocked(catalogoRepository.findById).mockResolvedValue({
      id: "reg-5",
      usuarioId,
      status: "CONCLUIDO",
      favorito: false,
      midia: midiaMock,
    } as any);
    vi.mocked(catalogoRepository.countFavoritos).mockResolvedValue(4);

    await expect(
      catalogoService.atualizarRegistro(usuarioId, "reg-5", { favorito: true })
    ).rejects.toThrow(/no máximo 4 mídias favoritas/);
  });
});