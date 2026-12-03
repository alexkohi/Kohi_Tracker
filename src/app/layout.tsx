import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KohiTracker — Catálogo Unificado de Mídias",
  description: "Acompanhe filmes, séries, jogos, livros, animes e mangás em um único lugar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
