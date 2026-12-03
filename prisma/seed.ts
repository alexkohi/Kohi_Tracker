import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const midiasIniciais = [
  // JOGOS
  {
    titulo: "Elden Ring",
    tipo: "JOGO",
    sinopse: "Um RPG de ação em mundo aberto ambientado nas Terras Intermédias, criado por Hidetaka Miyazaki e George R. R. Martin.",
    capaUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 2022,
    unidade: "horas",
    totalProgresso: 100,
    criador: "FromSoftware",
  },
  {
    titulo: "Persona 5 Royal",
    tipo: "JOGO",
    sinopse: "Junte-se aos Phantom Thieves of Hearts para invadir palácios mentais e reformar a sociedade em Tóquio.",
    capaUrl: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 2020,
    unidade: "horas",
    totalProgresso: 120,
    criador: "Atlus",
  },
  {
    titulo: "Hollow Knight",
    tipo: "JOGO",
    sinopse: "Explore o vasto reino subterrâneo em ruínas de Hallownest neste metroidvania desenhado à mão.",
    capaUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 2017,
    unidade: "horas",
    totalProgresso: 40,
    criador: "Team Cherry",
  },
  // FILMES
  {
    titulo: "Duna: Parte 2",
    tipo: "FILME",
    sinopse: "Paul Atreides se une a Chani e aos Fremen em busca de vingança contra os conspiradores que destruíram sua família.",
    capaUrl: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 2024,
    unidade: "minutos",
    totalProgresso: 166,
    criador: "Denis Villeneuve",
  },
  {
    titulo: "Interestelar",
    tipo: "FILME",
    sinopse: "Uma equipe de exploradores viaja através de um buraco de minhoca no espaço na tentativa de garantir a sobrevivência da humanidade.",
    capaUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 2014,
    unidade: "minutos",
    totalProgresso: 169,
    criador: "Christopher Nolan",
  },
  {
    titulo: "A Viagem de Chihiro",
    tipo: "FILME",
    sinopse: "Chihiro entra em um mundo governado por deuses, bruxas e espíritos, onde humanos são transformados em animais.",
    capaUrl: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 2001,
    unidade: "minutos",
    totalProgresso: 125,
    criador: "Hayao Miyazaki",
  },
  // SERIES
  {
    titulo: "Breaking Bad",
    tipo: "SERIE",
    sinopse: "Um professor de química do ensino médio diagnosticado com câncer se une a um ex-aluno para garantir o futuro financeiro da família.",
    capaUrl: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 2008,
    unidade: "episodios",
    totalProgresso: 62,
    criador: "Vince Gilligan",
  },
  {
    titulo: "Severance",
    tipo: "SERIE",
    sinopse: "Funcionários de uma empresa passam por um procedimento cirúrgico que separa suas memórias profissionais das pessoais.",
    capaUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 2022,
    unidade: "episodios",
    totalProgresso: 19,
    criador: "Dan Erickson",
  },
  // ANIMES
  {
    titulo: "Frieren: Beyond Journey's End",
    tipo: "ANIME",
    sinopse: "Após derrotar o Rei Demônio, a maga elfa Frieren embarca em uma jornada introspectiva para compreender a natureza humana e a passagem do tempo.",
    capaUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 2023,
    unidade: "episodios",
    totalProgresso: 28,
    criador: "Madhouse",
  },
  {
    titulo: "Steins;Gate",
    tipo: "ANIME",
    sinopse: "Um grupo de amigos descobre acidentalmente um método para enviar mensagens ao passado, desencadeando consequências imprevisíveis.",
    capaUrl: "https://images.unsplash.com/photo-1501139083538-0139583c060f?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 2011,
    unidade: "episodios",
    totalProgresso: 24,
    criador: "White Fox",
  },
  // MANGAS
  {
    titulo: "Vagabond",
    tipo: "MANGA",
    sinopse: "A jornada filosófica e brutal de Shinmen Takezo para se tornar o lendário espadachim Miyamoto Musashi.",
    capaUrl: "https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 1998,
    unidade: "capitulos",
    totalProgresso: 327,
    criador: "Takehiko Inoue",
  },
  {
    titulo: "Berserk",
    tipo: "MANGA",
    sinopse: "Guts, o Espadachim Negro, luta pela sobrevivência em um mundo sombrio de fantasia medieval repleto de demônios e destino.",
    capaUrl: "https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 1989,
    unidade: "capitulos",
    totalProgresso: 376,
    criador: "Kentaro Miura",
  },
  // LIVROS
  {
    titulo: "O Hobbit",
    tipo: "LIVRO",
    sinopse: "Bilbo Bolseiro é convidado pelo mago Gandalf para acompanhar treze anões em uma jornada para recuperar a Montanha Solitária.",
    capaUrl: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 1937,
    unidade: "paginas",
    totalProgresso: 300,
    criador: "J. R. R. Tolkien",
  },
  {
    titulo: "1984",
    tipo: "LIVRO",
    sinopse: "Em um regime totalitário governado pelo Grande Irmão, Winston Smith questiona a vigilância constante e a manipulação da verdade.",
    capaUrl: "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80",
    anoLancamento: 1949,
    unidade: "paginas",
    totalProgresso: 328,
    criador: "George Orwell",
  },
];

async function main() {
  console.log("Iniciando seed do KohiTracker...");

  const midiasCriadas = [];
  for (const m of midiasIniciais) {
    const existing = await prisma.midia.findFirst({ where: { titulo: m.titulo } });
    if (!existing) {
      const created = await prisma.midia.create({ data: m });
      midiasCriadas.push(created);
    } else {
      midiasCriadas.push(existing);
    }
  }

  // Usuário de demonstração
  const demoEmail = "demo@kohitracker.com";
  let demoUser = await prisma.usuario.findUnique({ where: { email: demoEmail } });

  if (!demoUser) {
    const senhaHash = await bcrypt.hash("Senha@1234", 10);
    demoUser = await prisma.usuario.create({
      data: {
        email: demoEmail,
        senhaHash,
        apelido: "KohiExplorer",
        biografia: "Catalogando jogos, animes, filmes e livros em um só lugar.",
        avatarUrl: "https://api.dicebear.com/9.x/thumbs/svg?seed=KohiExplorer",
        bannerUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1400&q=80",
      },
    });

    const eldenRing = midiasCriadas.find((m) => m.titulo === "Elden Ring");
    const frieren = midiasCriadas.find((m) => m.titulo === "Frieren: Beyond Journey's End");
    const duna = midiasCriadas.find((m) => m.titulo === "Duna: Parte 2");
    const hobbit = midiasCriadas.find((m) => m.titulo === "O Hobbit");

    if (eldenRing) {
      await prisma.registroCatalogo.create({
        data: {
          usuarioId: demoUser.id,
          midiaId: eldenRing.id,
          status: "FAZENDO",
          progressoAtual: 45,
          favorito: true,
        },
      });
    }

    if (frieren) {
      const regFrieren = await prisma.registroCatalogo.create({
        data: {
          usuarioId: demoUser.id,
          midiaId: frieren.id,
          status: "CONCLUIDO",
          progressoAtual: 28,
          favorito: true,
        },
      });
      await prisma.avaliacao.create({
        data: {
          registroId: regFrieren.id,
          nota: 10,
          comentario: "Trilha sonora, animação e ritmo contemplativo impecáveis.",
        },
      });
    }

    if (duna) {
      await prisma.registroCatalogo.create({
        data: {
          usuarioId: demoUser.id,
          midiaId: duna.id,
          status: "PLANEJO",
          progressoAtual: 0,
          favorito: false,
        },
      });
    }

    if (hobbit) {
      await prisma.registroCatalogo.create({
        data: {
          usuarioId: demoUser.id,
          midiaId: hobbit.id,
          status: "FAZENDO",
          progressoAtual: 120,
          favorito: false,
        },
      });
    }
  }

  console.log(`Seed concluído! ${midiasCriadas.length} mídias disponíveis.`);
  console.log("Conta demo: demo@kohitracker.com / Senha@1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
