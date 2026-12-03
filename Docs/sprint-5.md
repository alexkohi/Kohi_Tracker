# Entrega da Sprint 5 — Implementação do MVP Assistida por IA

**Projeto:** KohiTracker (Catálogo Unificado de Mídias)  
**Repositório:** Arquitetura em camadas (`Controller -> Service -> Repository`) + DDD  
**Especificações preservadas:** `.agents/spec/` (`spec-000` a `spec-004`) e `.agents/documentos-dominio/dominio-problema.md`

---

## 1. Implementação do MVP

Foi desenvolvida uma versão funcional do MVP do **KohiTracker** utilizando **Next.js 14 (App Router), React, TypeScript, Tailwind CSS e Prisma ORM (SQLite local)**, garantindo um fluxo completo de **entrada → processamento → saída** aderente às especificações das sprints anteriores.

### Estrutura Implementada (`src/`)
* **`src/domain/types.ts`:** Value Objects e validações puras (`validarEmail`, `validarNotaAvaliacao`, `validarStatusConsumo`) e exceção de domínio (`DomainError`).
* **`src/repositories/`:** Camada de persistência isolada via Prisma (`usuario`, `midia`, `catalogo`, `avaliacao`).
* **`src/services/`:** Regras de negócio e orquestração de casos de uso (`auth`, `perfil`, `midia`, `catalogo`, `avaliacao`).
* **`src/app/api/`:** Controllers REST responsáveis por autenticação de sessão, parsing de JSON e retorno de status HTTP.
* **`src/app/page.tsx`:** Interface web com abas de **Explorar**, **Meu Catálogo** e **Perfil (Hall de Destaques)**.

### Fluxos Funcionais Entregues
1. **Autenticação e Perfil:** Cadastro com e-mail único (`RN-01`), senha protegida com `bcryptjs`, sessão via cookie HTTP-only e edição de perfil com limite de 200 caracteres na biografia (`RN-05`).
2. **Exploração de Catálogo:** Busca por título e filtragem por categoria (`JOGO`, `FILME`, `SERIE`, `ANIME`, `MANGA`, `LIVRO`) com cálculo dinâmico de nota média global.
3. **Tracker Pessoal:** Adição de mídias bloqueando duplicidade (`RN-02`), atualização de status (`PLANEJO`, `FAZENDO`, `CONCLUIDO`, `ABANDONADO`), controle numérico de progresso (`RN-04`) e Hall de Destaques limitado a 4 obras (`RN-06`).
4. **Avaliações:** Criação e edição de notas (1 a 10) e comentários, impedindo avaliação enquanto o status for `PLANEJO` (`RN-03`).

### Ajustes Justificados em Relação às Specs
* **Banco SQLite no MVP:** Adotado localmente para permitir execução imediata (`npm run db:setup`) sem necessidade de servidor externo, mantendo o schema Prisma preparado para migração direta para PostgreSQL em produção.
* **Tabela física unificada de `Usuario` e `Perfil`:** A separação lógica foi mantida nos serviços (`auth.service.ts` e `perfil.service.ts`), enquanto a persistência física foi unificada para reduzir complexidade de joins no MVP.

---

## 2. Testes Realizados e Evidências

Foram implementados e executados testes unitários automatizados com **Vitest (`v2.1.9`)** no arquivo `src/tests/catalogo-avaliacao.test.ts`, validando as regras de negócio de catálogo e avaliações diretamente na camada de `Services` com repositórios mockados.

### Resultados da Execução (`npm test`)

| ID / Regra | Cenário Testado | Resultado Esperado | Resultado Observado | Status |
| :--- | :--- | :--- | :--- | :---: |
| `CT-05` | Adicionar obra válida com status `PLANEJO` | Registro criado com status `PLANEJO` e progresso `0` | Registro criado conforme esperado | ✅ Aprovado |
| `CT-06` (`RN-02`) | Adicionar obra já existente no catálogo do usuário | Bloquear duplicidade lançando `DomainError` | Exceção `DomainError` lançada | ✅ Aprovado |
| `CT-07` (`RN-04`) | Atualizar progresso no limite máximo (`300/300`) | Permitir atualização sem erro | Progresso atualizado para `300` | ✅ Aprovado |
| `RN-04` (Negativo) | Atualizar progresso acima do total (`301/300`) | Rejeitar com erro de progresso inválido | Erro lançado bloqueando a operação | ✅ Aprovado |
| `CT-08` (`RN-03`) | Avaliar obra com status `PLANEJO` | Impedir avaliação antes do consumo | Erro lançado exigindo início/conclusão | ✅ Aprovado |
| `CT-09` | Avaliar obra concluída com nota `10` | Persistir avaliação com nota `10` | Avaliação salva com nota `10` | ✅ Aprovado |
| `RN-06` | Adicionar 5ª obra ao Hall de Destaques | Bloquear ao exceder limite de 4 favoritos | Erro lançado no limite de 4 itens | ✅ Aprovado |

* **Resumo da suíte:** `1 passed (1)` arquivo de teste | `7 passed (7)` testes | Tempo total: `1.19s`.

### Evidência de Execução
![Evidência da execução dos testes com Vitest](./evidencias/testes-vitest.png)

---

## 3. Utilização de Inteligência Artificial e Revisão de Código

* **Ferramenta utilizada:** Gemini (Google).
* **Como as specs orientaram o desenvolvimento:** Os arquivos da pasta `.agents/spec/` (`spec-000` a `spec-004`) e o documento de domínio foram fornecidos como contexto base para a IA. Isso garantiu que a geração do código respeitasse os contratos REST, a separação em `Controller -> Service -> Repository` e os casos de teste definidos anteriormente.

### Exemplos de Revisão, Correção e Adaptação
1. **Separação de Regras de Negócio (Código de Domínio e Serviços):** Durante a revisão da implementação frente às specs `SPEC-003` e `SPEC-004`, garantiu-se que nenhuma regra de negócio (como o bloqueio de avaliação em `PLANEJO` ou a validação da faixa de nota `1..10`) ficasse acoplada às rotas HTTP (`src/app/api/`). Todas as invariantes foram centralizadas em `src/domain/types.ts` e `src/services/avaliacao.service.ts`, deixando os controllers responsáveis apenas por autenticação e resposta HTTP.
2. **Correção de Dependências e Ambiente de Testes (`package.json`):** Ao configurar o Vitest sugerido pela IA, foram identificados dois problemas durante a validação local: um conflito de `peerDependencies` entre `vitest@5` e `@types/node@20`, e uma versão inexistente declarada para o `postcss` (`^10.4.20`). O arquivo `package.json` foi revisado e corrigido manualmente para `"postcss": "^8.4.47"` e instalação do `vitest@2`, viabilizando a execução limpa dos 7 testes automatizados.

---
