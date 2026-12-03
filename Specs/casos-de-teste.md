# KohiTracker — Casos de Teste

**Projeto:** KohiTracker (Aplicação Web de Catalogação Unificada de Mídias)  
---

## 1. Funcionalidades e Requisitos Cobertos

* **Conta e Perfil (`HU01`, `HU02`, `HU03`):** Criação de conta com e-mail único, personalização de perfil (avatar, banner, biografia) e gestão do "Hall de Destaques" com limite de itens.
* **Catálogo e Busca (`HU04`):** Consulta de obras (filmes, séries, livros, mangás, animes e jogos) com filtros por tipo de mídia.
* **Registro de Catálogo / Tracker (`HU05` / `RN01`):** Inclusão de mídias na lista pessoal, alteração de status (`PLANEJO`, `FAZENDO`, `CONCLUIDO`, `ABANDONADO`), registro de progresso numérico e prevenção de duplicidade.
* **Avaliações (`HU06` / `RN02`):** Criação de notas e comentários vinculados ao registro de consumo, respeitando pré-requisitos de status e faixas válidas.

---

## 2. Matriz de Rastreabilidade

| ID | Título | Requisito / Regra | Tipo | Prioridade | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `CT-01` | Criar conta válida no KohiTracker | `HU01` | Positivo | Alta | Não executado |
| `CT-02` | Bloquear cadastro duplicado para o mesmo e-mail | `HU01` | Negativo | Alta | Não executado |
| `CT-03` | Atualizar biografia no limite máximo de caracteres | `HU02` | Valor-Limite | Média | Não executado |
| `CT-04` | Filtrar catálogo de mídias por tipo (`Jogo`) | `HU04` | Positivo | Alta | Não executado |
| `CT-05` | Registrar mídia no catálogo com status `PLANEJO` | `HU05` | Positivo | Alta | Não executado |
| `CT-06` | Bloquear segunda entrada idêntica para a mesma obra | `HU05` / `RN01` | Negativo | Alta | Não executado |
| `CT-07` | Atualizar progresso até o total máximo da obra | `HU05` | Valor-Limite | Média | Não executado |
| `CT-08` | Impedir avaliação de obra ainda não iniciada (`PLANEJO`) | `HU06` / `RN02` | Negativo | Alta | Não executado |
| `CT-09` | Registrar avaliação com nota no limite superior (`10`) | `HU06` | Positivo / Limite | Alta | Não executado |

---

## 3. Especificação Detalhada dos Casos de Teste

### CT-01 — Criar conta válida no KohiTracker

* **Identificador:** `CT-01`
* **Requisito Relacionado:** `HU01` — Criação de conta de usuário
* **Tipo / Prioridade:** Positivo / Alta
* **Pré-condições:** Usuário não autenticado; e-mail `ana.silva@exemplo.com` ainda não cadastrado no sistema.
* **Dados de Entrada:** Apelido: `AnaSilva`, E-mail: `ana.silva@exemplo.com`, Senha: `Senha@1234`
* **Passos para Execução:**
  1. Acessar a tela de cadastro do sistema.
  2. Preencher os campos Apelido, E-mail e Senha com os dados de entrada.
  3. Submeter o formulário de cadastro.
* **Resultado Esperado:** Conta criada com sucesso, senha armazenada com hash seguro, perfil padrão instanciado automaticamente e usuário redirecionado ou autenticado.
* **Resultado Obtido:** *(Preencher após execução)*
* **Status / Evidências:** *(Aprovado / Reprovado — anexar print, log ou resposta da API)*

---

### CT-02 — Bloquear cadastro duplicado para o mesmo e-mail

* **Identificador:** `CT-02`
* **Requisito Relacionado:** `HU01` — Validação de e-mail único
* **Tipo / Prioridade:** Negativo / Alta
* **Pré-condições:** Já existe uma conta cadastrada com o e-mail `ana.silva@exemplo.com`.
* **Dados de Entrada:** Apelido: `Ana2`, E-mail: `ana.silva@exemplo.com`, Senha: `OutraSenha@456`
* **Passos para Execução:**
  1. Acessar a tela de cadastro.
  2. Informar um e-mail já existente e dados válidos nos demais campos.
  3. Enviar o formulário.
* **Resultado Esperado:** Cadastro rejeitado com mensagem clara informando que o e-mail já está em uso; nenhum novo registro de usuário ou perfil é criado.
* **Resultado Obtido:** *(Preencher após execução)*
* **Status / Evidências:** *(Aprovado / Reprovado — anexar print, log ou resposta da API)*

---

### CT-03 — Atualizar biografia no limite máximo de caracteres

* **Identificador:** `CT-03`
* **Requisito Relacionado:** `HU02` — Personalizar perfil (limite da biografia)
* **Tipo / Prioridade:** Valor-Limite / Média
* **Pré-condições:** Usuário autenticado na edição do próprio perfil; limite máximo da biografia definido em `200` caracteres.
* **Dados de Entrada:** Biografia contendo exatamente `200` caracteres.
* **Passos para Execução:**
  1. Acessar as configurações/edição de perfil.
  2. Inserir no campo de biografia um texto com exatamente `200` caracteres.
  3. Salvar as alterações e recarregar a página do perfil.
* **Resultado Esperado:** Salvamento bem-sucedido com os `200` caracteres preservados integralmente na exibição pública do perfil.
* **Resultado Obtido:** *(Preencher após execução)*
* **Status / Evidências:** *(Aprovado / Reprovado — anexar print, log ou resposta da API)*

---

### CT-04 — Filtrar catálogo de mídias por tipo (`Jogo`)

* **Identificador:** `CT-04`
* **Requisito Relacionado:** `HU04` — Buscar obras e filtrar por tipo de mídia
* **Tipo / Prioridade:** Positivo / Alta
* **Pré-condições:** Catálogo global possui mídias de diferentes categorias (ex.: jogos, filmes, livros e animes).
* **Dados de Entrada:** Termo de busca: `Persona`, Filtro de categoria: `Jogo`
* **Passos para Execução:**
  1. Acessar a tela de busca/catálogo.
  2. Selecionar o filtro `Jogo` e informar o termo `Persona`.
  3. Executar a busca.
* **Resultado Esperado:** Sistema retorna apenas mídias classificadas como `Jogo` correspondentes ao filtro, ocultando filmes, livros ou animes com nome semelhante.
* **Resultado Obtido:** *(Preencher após execução)*
* **Status / Evidências:** *(Aprovado / Reprovado — anexar print, log ou resposta da API)*

---

### CT-05 — Registrar mídia no catálogo com status `PLANEJO`

* **Identificador:** `CT-05`
* **Requisito Relacionado:** `HU05` — Adicionar obra ao catálogo com status de consumo
* **Tipo / Prioridade:** Positivo / Alta
* **Pré-condições:** Usuário autenticado; mídia `Elden Ring` existe no catálogo e ainda não consta no catálogo do usuário.
* **Dados de Entrada:** Mídia: `Elden Ring`, Status: `PLANEJO`, Progresso inicial: `0`
* **Passos para Execução:**
  1. Abrir a página/card da mídia `Elden Ring`.
  2. Selecionar o status `PLANEJO` e confirmar a adição à lista.
  3. Acessar a seção do catálogo pessoal do usuário.
* **Resultado Esperado:** Registro criado vinculando usuário e mídia com status `PLANEJO` e progresso `0`, visível no catálogo pessoal.
* **Resultado Obtido:** *(Preencher após execução)*
* **Status / Evidências:** *(Aprovado / Reprovado — anexar print, log ou resposta da API)*

---

### CT-06 — Bloquear segunda entrada idêntica para a mesma obra

* **Identificador:** `CT-06`
* **Requisito Relacionado:** `HU05` / `RN01` — Unicidade de registro por usuário e mídia
* **Tipo / Prioridade:** Negativo / Alta
* **Pré-condições:** Usuário autenticado já possui `Elden Ring` em seu catálogo pessoal com status `FAZENDO` e progresso `25`.
* **Dados de Entrada:** Mídia: `Elden Ring`, nova tentativa de adicionar com status `PLANEJO`
* **Passos para Execução:**
  1. Localizar `Elden Ring` já presente na lista do usuário.
  2. Acionar novamente a ação de adicionar ao catálogo (ou chamar o endpoint de criação de registro duplicado).
* **Resultado Esperado:** Sistema impede a criação de um segundo registro duplicado, mantendo a unicidade da relação usuário-mídia e preservando o progresso anterior (`25`).
* **Resultado Obtido:** *(Preencher após execução)*
* **Status / Evidências:** *(Aprovado / Reprovado — anexar print, log ou resposta da API)*

---

### CT-07 — Atualizar progresso até o total máximo da obra

* **Identificador:** `CT-07`
* **Requisito Relacionado:** `HU05` — Registro de progresso numérico
* **Tipo / Prioridade:** Valor-Limite / Média
* **Pré-condições:** Usuário possui um livro com `300` páginas no catálogo com status `FAZENDO` e progresso `120`.
* **Dados de Entrada:** Novo progresso: `300`
* **Passos para Execução:**
  1. Abrir o registro do livro no catálogo do usuário.
  2. Alterar o campo de progresso para `300`.
  3. Confirmar a atualização.
* **Resultado Esperado:** Progresso atualizado para `300/300` sem erro de validação de limite superior.
* **Resultado Obtido:** *(Preencher após execução)*
* **Status / Evidências:** *(Aprovado / Reprovado — anexar print, log ou resposta da API)*

---

### CT-08 — Impedir avaliação de obra ainda não iniciada (`PLANEJO`)

* **Identificador:** `CT-08`
* **Requisito Relacionado:** `HU06` / `RN02` — Pré-requisito de consumo para avaliação
* **Tipo / Prioridade:** Negativo / Alta
* **Pré-condições:** Usuário autenticado possui o filme `Duna: Parte 2` no catálogo com status `PLANEJO` e sem avaliação prévia.
* **Dados de Entrada:** Nota: `9`, Comentário: `Ótima fotografia.`
* **Passos para Execução:**
  1. Acessar o registro do filme com status `PLANEJO`.
  2. Tentar submeter uma nota e comentário de avaliação.
* **Resultado Esperado:** Avaliação não é salva; sistema exibe bloqueio/mensagem indicando que a obra precisa estar iniciada (`FAZENDO`) ou concluída (`CONCLUIDO`) para ser avaliada.
* **Resultado Obtido:** *(Preencher após execução)*
* **Status / Evidências:** *(Aprovado / Reprovado — anexar print, log ou resposta da API)*

---

### CT-09 — Registrar avaliação com nota no limite superior (`10`)

* **Identificador:** `CT-09`
* **Requisito Relacionado:** `HU06` — Avaliar com nota e comentário
* **Tipo / Prioridade:** Positivo / Valor-Limite / Alta
* **Pré-condições:** Usuário autenticado possui o anime `Frieren` com status `CONCLUIDO` no catálogo.
* **Dados de Entrada:** Nota: `10` (escala de `1` a `10`), Comentário: `Trilha sonora e ritmo marcantes.`
* **Passos para Execução:**
  1. Acessar a opção de avaliar o registro concluído.
  2. Informar nota `10` e o comentário.
  3. Salvar a avaliação.
* **Resultado Esperado:** Avaliação persistida com nota `10` e comentário vinculado ao registro do usuário, atualizando a exibição da review do usuário.
* **Resultado Obtido:** *(Preencher após execução)*
* **Status / Evidências:** *(Aprovado / Reprovado — anexar print, log ou resposta da API)*
