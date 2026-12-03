"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Coffee,
  Search,
  Star,
  Plus,
  Check,
  Trash2,
  User,
  Compass,
  Library,
  LogOut,
  LogIn,
  Award,
  MessageSquare,
  X,
} from "lucide-react";

type Usuario = {
  id: string;
  email: string;
  apelido: string;
  biografia: string;
  avatarUrl: string;
  bannerUrl: string;
};

type Midia = {
  id: string;
  titulo: string;
  tipo: string;
  sinopse: string;
  capaUrl: string;
  anoLancamento: number;
  unidade: string;
  totalProgresso: number;
  criador: string;
  notaMedia: number | null;
  totalAvaliacoes: number;
};

type Avaliacao = {
  id: string;
  nota: number;
  comentario: string;
  dataPublicacao: string;
};

type RegistroCatalogo = {
  id: string;
  midiaId: string;
  status: "PLANEJO" | "FAZENDO" | "CONCLUIDO" | "ABANDONADO";
  progressoAtual: number;
  favorito: boolean;
  midia: Midia;
  avaliacao: Avaliacao | null;
};

const TIPOS = ["TODOS", "JOGO", "FILME", "SERIE", "ANIME", "MANGA", "LIVRO"];
const STATUS_LIST = ["PLANEJO", "FAZENDO", "CONCLUIDO", "ABANDONADO"] as const;

const STATUS_LABEL: Record<string, string> = {
  PLANEJO: "Planejo",
  FAZENDO: "Fazendo",
  CONCLUIDO: "Concluído",
  ABANDONADO: "Abandonado",
};

const STATUS_COLOR: Record<string, string> = {
  PLANEJO: "bg-slate-700 text-slate-200",
  FAZENDO: "bg-blue-600/30 text-blue-300 border border-blue-500/40",
  CONCLUIDO: "bg-emerald-600/30 text-emerald-300 border border-emerald-500/40",
  ABANDONADO: "bg-rose-600/30 text-rose-300 border border-rose-500/40",
};

export default function HomePage() {
  const [aba, setAba] = useState<"explorar" | "catalogo" | "perfil">("explorar");
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [midias, setMidias] = useState<Midia[]>([]);
  const [registros, setRegistros] = useState<RegistroCatalogo[]>([]);
  const [tipoFiltro, setTipoFiltro] = useState("TODOS");
  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] = useState("TODOS");

  // Feedback toast
  const [feedback, setFeedback] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  // Auth modal
  const [authModal, setAuthModal] = useState(false);
  const [authModo, setAuthModo] = useState<"login" | "register">("login");
  const [authForm, setAuthForm] = useState({ apelido: "", email: "", senha: "" });

  // Review modal
  const [reviewAlvo, setReviewAlvo] = useState<RegistroCatalogo | null>(null);
  const [reviewForm, setReviewForm] = useState({ nota: 8, comentario: "" });

  // Perfil form
  const [perfilForm, setPerfilForm] = useState({
    apelido: "",
    biografia: "",
    avatarUrl: "",
    bannerUrl: "",
  });

  const mostrarFeedback = (tipo: "ok" | "erro", texto: string) => {
    setFeedback({ tipo, texto });
    setTimeout(() => setFeedback(null), 3800);
  };

  const carregarUsuario = useCallback(async () => {
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    setUsuario(data.usuario);
    if (data.usuario) {
      setPerfilForm({
        apelido: data.usuario.apelido,
        biografia: data.usuario.biografia,
        avatarUrl: data.usuario.avatarUrl,
        bannerUrl: data.usuario.bannerUrl,
      });
    }
  }, []);

  const carregarMidias = useCallback(async () => {
    const params = new URLSearchParams();
    if (tipoFiltro !== "TODOS") params.set("tipo", tipoFiltro);
    if (busca.trim()) params.set("busca", busca.trim());
    const res = await fetch(`/api/midias?${params.toString()}`);
    const data = await res.json();
    setMidias(data.midias || []);
  }, [tipoFiltro, busca]);

  const carregarCatalogo = useCallback(async () => {
    const res = await fetch("/api/catalogo");
    if (res.ok) {
      const data = await res.json();
      setRegistros(data.registros || []);
    } else {
      setRegistros([]);
    }
  }, []);

  useEffect(() => {
    carregarUsuario();
  }, [carregarUsuario]);

  useEffect(() => {
    carregarMidias();
  }, [carregarMidias]);

  useEffect(() => {
    if (usuario) carregarCatalogo();
    else setRegistros([]);
  }, [usuario, carregarCatalogo]);

  // Handlers de Autenticação
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = authModo === "login" ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(authForm),
    });
    const data = await res.json();
    if (!res.ok) {
      mostrarFeedback("erro", data.error || "Erro na autenticação.");
      return;
    }
    setUsuario(data.usuario);
    setPerfilForm({
      apelido: data.usuario.apelido,
      biografia: data.usuario.biografia,
      avatarUrl: data.usuario.avatarUrl,
      bannerUrl: data.usuario.bannerUrl,
    });
    setAuthModal(false);
    setAuthForm({ apelido: "", email: "", senha: "" });
    mostrarFeedback("ok", authModo === "login" ? "Bem-vindo de volta!" : "Conta criada com sucesso!");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUsuario(null);
    setRegistros([]);
    setAba("explorar");
    mostrarFeedback("ok", "Sessão encerrada.");
  };

  // Handlers do Catálogo
  const handleAdicionarCatalogo = async (midiaId: string) => {
    if (!usuario) {
      setAuthModal(true);
      return;
    }
    const res = await fetch("/api/catalogo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ midiaId, status: "PLANEJO", progressoAtual: 0 }),
    });
    const data = await res.json();
    if (!res.ok) {
      mostrarFeedback("erro", data.error);
      return;
    }
    mostrarFeedback("ok", "Obra adicionada ao seu catálogo!");
    carregarCatalogo();
  };

  const handleAtualizarRegistro = async (
    registroId: string,
    payload: { status?: string; progressoAtual?: number; favorito?: boolean }
  ) => {
    const res = await fetch(`/api/catalogo/${registroId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      mostrarFeedback("erro", data.error);
      return;
    }
    mostrarFeedback("ok", "Catálogo atualizado!");
    carregarCatalogo();
  };

  const handleRemoverRegistro = async (registroId: string) => {
    const res = await fetch(`/api/catalogo/${registroId}`, { method: "DELETE" });
    if (res.ok) {
      mostrarFeedback("ok", "Removido do catálogo.");
      carregarCatalogo();
      carregarMidias();
    }
  };

  // Handler de Avaliação
  const abrirModalReview = (reg: RegistroCatalogo) => {
    setReviewAlvo(reg);
    setReviewForm({
      nota: reg.avaliacao?.nota ?? 8,
      comentario: reg.avaliacao?.comentario ?? "",
    });
  };

  const handleSalvarReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAlvo) return;
    const res = await fetch(`/api/catalogo/${reviewAlvo.id}/avaliacao`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewForm),
    });
    const data = await res.json();
    if (!res.ok) {
      mostrarFeedback("erro", data.error);
      return;
    }
    setReviewAlvo(null);
    mostrarFeedback("ok", "Avaliação publicada!");
    carregarCatalogo();
    carregarMidias();
  };

  // Handler de Perfil
  const handleSalvarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/perfil", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(perfilForm),
    });
    const data = await res.json();
    if (!res.ok) {
      mostrarFeedback("erro", data.error);
      return;
    }
    setUsuario(data.usuario);
    mostrarFeedback("ok", "Perfil atualizado!");
  };

  const idsNoCatalogo = new Set(registros.map((r) => r.midiaId));
  const favoritos = registros.filter((r) => r.favorito);
  const registrosFiltrados =
    statusFiltro === "TODOS"
      ? registros
      : registros.filter((r) => r.status === statusFiltro);

  return (
    <div className="min-h-screen bg-kohi-bg text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-kohi-border bg-kohi-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-kohi-accent/20 text-kohi-accent">
              <Coffee className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Kohi<span className="text-kohi-accent">Tracker</span>
            </span>
          </div>

          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setAba("explorar")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                aba === "explorar"
                  ? "bg-kohi-accent text-slate-950"
                  : "text-slate-300 hover:bg-kohi-card"
              }`}
            >
              <Compass className="h-4 w-4" /> Explorar
            </button>
            <button
              onClick={() => {
                if (!usuario) return setAuthModal(true);
                setAba("catalogo");
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                aba === "catalogo"
                  ? "bg-kohi-accent text-slate-950"
                  : "text-slate-300 hover:bg-kohi-card"
              }`}
            >
              <Library className="h-4 w-4" /> Meu Catálogo
              {usuario && (
                <span className="rounded-full bg-black/20 px-1.5 text-xs">
                  {registros.length}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                if (!usuario) return setAuthModal(true);
                setAba("perfil");
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                aba === "perfil"
                  ? "bg-kohi-accent text-slate-950"
                  : "text-slate-300 hover:bg-kohi-card"
              }`}
            >
              <User className="h-4 w-4" /> Perfil
            </button>
          </nav>

          <div>
            {usuario ? (
              <div className="flex items-center gap-3">
                <span className="hidden text-sm text-slate-300 sm:inline">
                  {usuario.apelido}
                </span>
                <button
                  onClick={handleLogout}
                  title="Sair"
                  className="rounded-lg border border-kohi-border p-2 text-slate-400 hover:border-rose-500/50 hover:text-rose-400"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthModo("login");
                  setAuthModal(true);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-kohi-accent/50 bg-kohi-accent/10 px-3 py-1.5 text-sm font-medium text-kohi-accent hover:bg-kohi-accent hover:text-slate-950"
              >
                <LogIn className="h-4 w-4" /> Entrar
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-lg px-4 py-3 text-sm font-medium shadow-xl ${
            feedback.tipo === "ok"
              ? "border border-emerald-500/40 bg-emerald-950 text-emerald-200"
              : "border border-rose-500/40 bg-rose-950 text-rose-200"
          }`}
        >
          {feedback.texto}
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* ABA 1: EXPLORAR */}
        {aba === "explorar" && (
          <section className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold">Explorar Catálogo</h1>
                <p className="text-sm text-slate-400">
                  Encontre jogos, filmes, séries, animes, mangás e livros para acompanhar.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar por título..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="w-full rounded-lg border border-kohi-border bg-kohi-card py-2 pl-9 pr-3 text-sm text-slate-100 outline-none focus:border-kohi-accent"
                />
              </div>
            </div>

            {/* Filtros de Categoria */}
            <div className="flex flex-wrap gap-2">
              {TIPOS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTipoFiltro(t)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold tracking-wide transition ${
                    tipoFiltro === t
                      ? "bg-kohi-accent text-slate-950"
                      : "border border-kohi-border bg-kohi-card text-slate-300 hover:border-kohi-accent/50"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Grid de Mídias */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {midias.map((m) => {
                const jaNaLista = idsNoCatalogo.has(m.id);
                return (
                  <div
                    key={m.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-kohi-border bg-kohi-card transition hover:border-kohi-accent/40"
                  >
                    <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                      <img
                        src={m.capaUrl}
                        alt={m.titulo}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-kohi-accent">
                        {m.tipo}
                      </span>
                      {m.notaMedia !== null && (
                        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-xs font-semibold text-amber-400">
                          <Star className="h-3.5 w-3.5 fill-amber-400" /> {m.notaMedia}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="text-base font-bold text-slate-100">{m.titulo}</h3>
                      <p className="text-xs text-slate-400">
                        {m.criador} • {m.anoLancamento} • {m.totalProgresso} {m.unidade}
                      </p>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-300">
                        {m.sinopse}
                      </p>

                      <button
                        onClick={() =>
                          jaNaLista ? setAba("catalogo") : handleAdicionarCatalogo(m.id)
                        }
                        className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition ${
                          jaNaLista
                            ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                            : "bg-kohi-accent text-slate-950 hover:bg-kohi-accentHover"
                        }`}
                      >
                        {jaNaLista ? (
                          <>
                            <Check className="h-4 w-4" /> No meu catálogo
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4" /> Adicionar à Lista
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ABA 2: MEU CATÁLOGO */}
        {aba === "catalogo" && usuario && (
          <section className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold">Meu Catálogo</h1>
                <p className="text-sm text-slate-400">
                  Atualize status, progresso numérico, destaques e suas avaliações.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {["TODOS", ...STATUS_LIST].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFiltro(st)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      statusFiltro === st
                        ? "bg-kohi-accent text-slate-950"
                        : "border border-kohi-border bg-kohi-card text-slate-300"
                    }`}
                  >
                    {st === "TODOS" ? "Todos" : STATUS_LABEL[st]}
                  </button>
                ))}
              </div>
            </div>

            {registrosFiltrados.length === 0 ? (
              <div className="rounded-xl border border-dashed border-kohi-border p-10 text-center text-slate-400">
                Nenhuma mídia encontrada neste filtro. Explore o catálogo para adicionar obras!
              </div>
            ) : (
              <div className="space-y-4">
                {registrosFiltrados.map((reg) => {
                  const pct = Math.min(
                    100,
                    Math.round((reg.progressoAtual / Math.max(1, reg.midia.totalProgresso)) * 100)
                  );
                  return (
                    <div
                      key={reg.id}
                      className="flex flex-col gap-4 rounded-xl border border-kohi-border bg-kohi-card p-4 md:flex-row md:items-center"
                    >
                      <img
                        src={reg.midia.capaUrl}
                        alt={reg.midia.titulo}
                        className="h-24 w-20 rounded-lg object-cover"
                      />

                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-kohi-accent">
                            {reg.midia.tipo}
                          </span>
                          <h3 className="text-base font-bold">{reg.midia.titulo}</h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              STATUS_COLOR[reg.status]
                            }`}
                          >
                            {STATUS_LABEL[reg.status]}
                          </span>
                        </div>

                        {/* Barra de progresso */}
                        <div className="flex items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full bg-kohi-accent transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-400">
                            {reg.progressoAtual} / {reg.midia.totalProgresso} {reg.midia.unidade}
                          </span>
                        </div>

                        {reg.avaliacao && (
                          <div className="rounded-lg bg-slate-900/70 p-2.5 text-xs text-slate-300">
                            <span className="font-bold text-amber-400">
                              ★ {reg.avaliacao.nota}/10
                            </span>
                            {reg.avaliacao.comentario && (
                              <span className="ml-2">— {reg.avaliacao.comentario}</span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Controles */}
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={reg.status}
                          onChange={(e) =>
                            handleAtualizarRegistro(reg.id, { status: e.target.value })
                          }
                          className="rounded-lg border border-kohi-border bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 outline-none"
                        >
                          {STATUS_LIST.map((st) => (
                            <option key={st} value={st}>
                              {STATUS_LABEL[st]}
                            </option>
                          ))}
                        </select>

                        <input
                          type="number"
                          min={0}
                          max={reg.midia.totalProgresso}
                          defaultValue={reg.progressoAtual}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val !== reg.progressoAtual) {
                              handleAtualizarRegistro(reg.id, { progressoAtual: val });
                            }
                          }}
                          title="Progresso atual (pressione Tab ou clique fora para salvar)"
                          className="w-20 rounded-lg border border-kohi-border bg-slate-900 px-2 py-1.5 text-xs text-slate-200 outline-none"
                        />

                        <button
                          onClick={() =>
                            handleAtualizarRegistro(reg.id, { favorito: !reg.favorito })
                          }
                          title="Destacar no Hall do Perfil"
                          className={`rounded-lg border p-2 transition ${
                            reg.favorito
                              ? "border-amber-500/50 bg-amber-500/20 text-amber-400"
                              : "border-kohi-border text-slate-400 hover:text-amber-400"
                          }`}
                        >
                          <Award className="h-4 w-4" />
                        </button>

                        <button
                          onClick={() => abrirModalReview(reg)}
                          title="Avaliar mídia"
                          className="flex items-center gap-1 rounded-lg border border-kohi-border px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-kohi-accent"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          {reg.avaliacao ? "Editar Review" : "Avaliar"}
                        </button>

                        <button
                          onClick={() => handleRemoverRegistro(reg.id)}
                          title="Remover do catálogo"
                          className="rounded-lg border border-kohi-border p-2 text-slate-400 hover:border-rose-500/50 hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ABA 3: PERFIL & HALL DE DESTAQUES */}
        {aba === "perfil" && usuario && (
          <section className="space-y-8">
            {/* Banner e Cabeçalho do Perfil */}
            <div className="overflow-hidden rounded-2xl border border-kohi-border bg-kohi-card">
              <div className="h-44 w-full bg-slate-900">
                <img
                  src={usuario.bannerUrl}
                  alt="Banner"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-end">
                <img
                  src={usuario.avatarUrl}
                  alt={usuario.apelido}
                  className="-mt-16 h-24 w-24 rounded-2xl border-4 border-kohi-card bg-slate-800 object-cover"
                />
                <div className="flex-1">
                  <h1 className="text-2xl font-bold">{usuario.apelido}</h1>
                  <p className="mt-1 text-sm text-slate-300">
                    {usuario.biografia || "Sem biografia cadastrada."}
                  </p>
                </div>
                <div className="flex gap-4 text-center">
                  <div className="rounded-lg bg-slate-900/70 px-4 py-2">
                    <div className="text-lg font-bold text-kohi-accent">{registros.length}</div>
                    <div className="text-xs text-slate-400">No Catálogo</div>
                  </div>
                  <div className="rounded-lg bg-slate-900/70 px-4 py-2">
                    <div className="text-lg font-bold text-emerald-400">
                      {registros.filter((r) => r.status === "CONCLUIDO").length}
                    </div>
                    <div className="text-xs text-slate-400">Concluídos</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Hall de Destaques */}
            <div className="space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Award className="h-5 w-5 text-amber-400" /> Hall de Destaques ({favoritos.length}/4)
              </h2>
              {favoritos.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Marque obras com o ícone de medalha em &quot;Meu Catálogo&quot; para exibi-las aqui.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                  {favoritos.map((fav) => (
                    <div
                      key={fav.id}
                      className="overflow-hidden rounded-xl border border-amber-500/30 bg-kohi-card"
                    >
                      <img
                        src={fav.midia.capaUrl}
                        alt={fav.midia.titulo}
                        className="h-36 w-full object-cover"
                      />
                      <div className="p-3">
                        <span className="text-[10px] font-bold text-kohi-accent">
                          {fav.midia.tipo}
                        </span>
                        <div className="truncate text-sm font-bold">{fav.midia.titulo}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Formulário de Personalização */}
            <form
              onSubmit={handleSalvarPerfil}
              className="space-y-4 rounded-xl border border-kohi-border bg-kohi-card p-6"
            >
              <h2 className="text-lg font-bold">Personalizar Perfil</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Apelido</label>
                  <input
                    type="text"
                    value={perfilForm.apelido}
                    onChange={(e) => setPerfilForm({ ...perfilForm, apelido: e.target.value })}
                    className="w-full rounded-lg border border-kohi-border bg-slate-900 px-3 py-2 text-sm outline-none focus:border-kohi-accent"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    URL do Avatar
                  </label>
                  <input
                    type="url"
                    value={perfilForm.avatarUrl}
                    onChange={(e) => setPerfilForm({ ...perfilForm, avatarUrl: e.target.value })}
                    className="w-full rounded-lg border border-kohi-border bg-slate-900 px-3 py-2 text-sm outline-none focus:border-kohi-accent"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  URL do Banner
                </label>
                <input
                  type="url"
                  value={perfilForm.bannerUrl}
                  onChange={(e) => setPerfilForm({ ...perfilForm, bannerUrl: e.target.value })}
                  className="w-full rounded-lg border border-kohi-border bg-slate-900 px-3 py-2 text-sm outline-none focus:border-kohi-accent"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-400">
                  <label className="font-medium">Biografia</label>
                  <span>{perfilForm.biografia.length} / 200</span>
                </div>
                <textarea
                  rows={3}
                  maxLength={200}
                  value={perfilForm.biografia}
                  onChange={(e) => setPerfilForm({ ...perfilForm, biografia: e.target.value })}
                  className="w-full rounded-lg border border-kohi-border bg-slate-900 px-3 py-2 text-sm outline-none focus:border-kohi-accent"
                />
              </div>

              <button
                type="submit"
                className="rounded-lg bg-kohi-accent px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-kohi-accentHover"
              >
                Salvar Alterações
              </button>
            </form>
          </section>
        )}
      </main>

      {/* Modal de Login / Cadastro */}
      {authModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-kohi-border bg-kohi-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {authModo === "login" ? "Entrar no KohiTracker" : "Criar Conta"}
              </h2>
              <button onClick={() => setAuthModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authModo === "register" && (
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Apelido</label>
                  <input
                    required
                    type="text"
                    value={authForm.apelido}
                    onChange={(e) => setAuthForm({ ...authForm, apelido: e.target.value })}
                    className="w-full rounded-lg border border-kohi-border bg-slate-900 px-3 py-2 text-sm outline-none focus:border-kohi-accent"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs text-slate-400">E-mail</label>
                <input
                  required
                  type="email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full rounded-lg border border-kohi-border bg-slate-900 px-3 py-2 text-sm outline-none focus:border-kohi-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Senha</label>
                <input
                  required
                  type="password"
                  value={authForm.senha}
                  onChange={(e) => setAuthForm({ ...authForm, senha: e.target.value })}
                  className="w-full rounded-lg border border-kohi-border bg-slate-900 px-3 py-2 text-sm outline-none focus:border-kohi-accent"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-kohi-accent py-2.5 text-sm font-semibold text-slate-950 hover:bg-kohi-accentHover"
              >
                {authModo === "login" ? "Entrar" : "Criar Conta"}
              </button>
            </form>

            {authModo === "login" && (
              <p className="mt-3 rounded-lg bg-slate-900/80 p-2.5 text-center text-xs text-slate-400">
                Conta demo: <strong className="text-slate-200">demo@kohitracker.com</strong> /{" "}
                <strong className="text-slate-200">Senha@1234</strong>
              </p>
            )}

            <button
              onClick={() => setAuthModo(authModo === "login" ? "register" : "login")}
              className="mt-4 w-full text-center text-xs text-kohi-accent hover:underline"
            >
              {authModo === "login"
                ? "Ainda não tem conta? Cadastre-se"
                : "Já tem uma conta? Faça login"}
            </button>
          </div>
        </div>
      )}

      {/* Modal de Avaliação */}
      {reviewAlvo && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-kohi-border bg-kohi-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Avaliar: {reviewAlvo.midia.titulo}</h2>
              <button onClick={() => setReviewAlvo(null)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSalvarReview} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Nota (1 a 10)</label>
                <input
                  required
                  type="number"
                  min={1}
                  max={10}
                  value={reviewForm.nota}
                  onChange={(e) => setReviewForm({ ...reviewForm, nota: Number(e.target.value) })}
                  className="w-full rounded-lg border border-kohi-border bg-slate-900 px-3 py-2 text-sm outline-none focus:border-kohi-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Comentário (opcional)</label>
                <textarea
                  rows={4}
                  value={reviewForm.comentario}
                  onChange={(e) => setReviewForm({ ...reviewForm, comentario: e.target.value })}
                  placeholder="O que você achou desta obra?"
                  className="w-full rounded-lg border border-kohi-border bg-slate-900 px-3 py-2 text-sm outline-none focus:border-kohi-accent"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-kohi-accent py-2.5 text-sm font-semibold text-slate-950 hover:bg-kohi-accentHover"
              >
                Salvar Avaliação
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
