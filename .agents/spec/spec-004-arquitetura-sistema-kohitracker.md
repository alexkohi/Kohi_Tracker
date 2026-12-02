# SPEC-003: Arquitetura do Sistema e Comunicação — KohiTracker
---

## 1. Arquitetura Escolhida

O KohiTracker adota uma **Arquitetura em Camadas (Layered Architecture)** no modelo **Cliente-Servidor**, estruturada sobre o fluxo unidirecional **`Controller -> Service -> Repository`**, alinhada aos princípios de DDD definidos na `SPEC-002`.

```text
src/
├── domain/        # Value Objects, Enums e DomainError (regras puras)
├── repositories/  # Acesso a dados via ORM (Prisma)
├── services/      # Casos de uso, orquestração e regras de negócio
├── lib/           # Infraestrutura transversal (Prisma Client, Sessão, HTTP)
└── app/
    ├── api/       # Controllers REST (Route Handlers)
    └── page.tsx   # Camada de Apresentação (Cliente Web React/Next.js)
```

---

## 2. Responsabilidades dos Componentes

| Componente | Camada | Responsabilidades | Restrições (Guardrails) |
| :--- | :--- | :--- | :--- |
| **Cliente Web (UI)** | Apresentação | Renderizar telas (Explorar, Meu Catálogo, Perfil), capturar inputs do usuário e consumir a API REST. | Não acessa banco de dados diretamente; não implementa regras críticas isoladamente. |
| **Controllers (`app/api/*`)** | Interface / API | Receber requisições HTTP, extrair parâmetros/JSON, verificar sessão autenticada, acionar o `Service` e traduzir resultados/erros em códigos HTTP (`200`, `201`, `400`, `401`, `404`, `409`). | Não contém regras de negócio nem queries de banco de dados. |
| **Services (`services/*`)** | Aplicação / Domínio | Orquestrar fluxos de negócio, aplicar validações (`RN-01` a `RN-06`), invocar Value Objects (`domain/`) e coordenar chamadas aos repositórios. | Desconhece detalhes de HTTP (Request/Response) e detalhes de SQL. |
| **Repositories (`repositories/*`)** | Infraestrutura | Executar operações CRUD no banco de dados via ORM (Prisma) e retornar entidades estruturadas para os `Services`. | Não toma decisões de regra de negócio; apenas persiste e consulta dados. |

---

## 3. Comunicação entre Componentes e API REST

### 3.1 Comunicação Externa (Cliente Web ↔ Backend via REST/JSON)
A comunicação entre frontend e backend ocorre sobre HTTP utilizando o padrão **REST** com payloads **JSON** e autenticação via cookie `HTTP-only` assinado.

| Recurso | Método | Endpoint | Responsabilidade | Status HTTP |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Cria conta (`Usuario`) validando e-mail único (`RN-01`) | `201`, `400`, `409` |
| **Auth** | `POST` | `/api/auth/login` | Autentica credenciais e inicia sessão | `200`, `401` |
| **Auth** | `GET` | `/api/auth/me` | Retorna dados do usuário autenticado | `200` |
| **Perfil** | `PUT` | `/api/perfil` | Atualiza apelido, bio (`RN-05`), avatar e banner | `200`, `400`, `401` |
| **Mídias** | `GET` | `/api/midias?tipo=&busca=` | Lista catálogo global com filtros e nota média | `200` |
| **Catálogo** | `GET` | `/api/catalogo` | Lista registros de consumo do usuário logado | `200`, `401` |
| **Catálogo** | `POST` | `/api/catalogo` | Adiciona obra validando unicidade (`RN-02`) | `201`, `400`, `409` |
| **Catálogo** | `PUT` | `/api/catalogo/{id}` | Atualiza status, progresso (`RN-04`) e destaque (`RN-06`) | `200`, `400`, `404` |
| **Catálogo** | `DELETE` | `/api/catalogo/{id}` | Remove obra do catálogo pessoal | `200`, `404` |
| **Avaliação** | `POST` | `/api/catalogo/{id}/avaliacao` | Cria/edita nota e review validando `RN-03` e faixa `1..10` | `200`, `400`, `404` |

### 3.2 Comunicação Interna (Fluxo de Requisição)
1. O **Cliente Web** envia uma requisição REST (ex.: `POST /api/catalogo/{id}/avaliacao`).
2. O **Controller** valida o cookie de sessão, lê o corpo JSON e chama `avaliacaoService.salvarAvaliacao(...)`.
3. O **Service** consulta `catalogoRepository.findById()`, valida **RN-03** (status ≠ `PLANEJO`) e invoca `validarNotaAvaliacao()` do módulo `domain/`.
4. Caso alguma regra falhe, o Service lança `DomainError`, capturado pelo utilitário HTTP do Controller para retornar o código adequado (`400`/`404`/`409`).
5. Com os dados válidos, o Service chama `avaliacaoRepository.upsert()` para persistência no banco e retorna o objeto criado ao Controller, que responde em JSON ao cliente.

---

## 4. Justificativa das Decisões Arquiteturais

1. **Separação de Responsabilidades e Testabilidade:** Isolar regras em `Services` e `Domain` permite testar os casos de negócio (como os casos de teste `CT-01` a `CT-09`) sem precisar subir servidor HTTP ou interface gráfica.
2. **Evolução Gradual (Desenvolvimento Solo/Acadêmico):** O uso de um monolito modular em camadas entrega a velocidade necessária no MVP mantendo fronteiras limpas para futura evolução (ex.: extração de API dedicada ou app mobile consumindo os mesmos endpoints REST).
3. **Independência de Persistência e Integrações:** A camada de `Repositories` permite trocar SQLite por PostgreSQL (Supabase/Neon) sem impacto nos `Services`, e prepara o terreno para integrar APIs externas (TMDB, IGDB, AniList, Google Books) na V2.

---

## 5. Diagrama da Arquitetura

```mermaid
flowchart TD
    Cliente[Cliente Web\nNext.js / React + Tailwind] -->|HTTP REST / JSON + Cookie Sessão| Controller

    subgraph Backend [Backend API — Arquitetura em Camadas]
        direction TB
        Controller[Controllers\napp/api/* — Rotas, Auth e HTTP Status]
        Service[Services\nservices/* — Regras de Negócio e Casos de Uso]
        Domain[Domain\ndomain/* — Value Objects e DomainError]
        Repository[Repositories\nrepositories/* — Acesso a Dados via Prisma]

        Controller -->|Invoca casos de uso| Service
        Service -->|Valida invariantes| Domain
        Service -->|Persiste / Consulta agregados| Repository
    end

    Repository -->|SQL via Prisma ORM| DB[(Banco de Dados Relacional\nSQLite Dev / PostgreSQL Prod)]
    Service -.->|V2: HTTP/GraphQL| APIs[APIs Externas\nTMDB, IGDB, AniList, Google Books]
```
