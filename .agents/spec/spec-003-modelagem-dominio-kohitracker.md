# SPEC-003: Modelagem do Domínio — KohiTracker

---

## 1. Domínio do Projeto e Principais Conceitos

O domínio central (*Core Domain*) do **KohiTracker** é a **Gestão Unificada de Catálogo Pessoal de Entretenimento**. O sistema concentra o rastreamento (*tracking*) de consumo de múltiplas mídias — filmes, séries, livros, mangás, animes e jogos — em um único ecossistema social.

### Linguagem Ubíqua (Conceitos-Chave)
* **Obra / Mídia:** Item cultural global cadastrado na plataforma (ex.: um jogo, livro ou anime), compartilhado como referência por todos os usuários.
* **Catálogo Pessoal (Tracker):** Coleção individual de obras acompanhadas por um usuário, com status e progresso numérico.
* **Status de Consumo:** Estado atual da relação do usuário com a obra (`PLANEJO`, `FAZENDO`, `CONCLUIDO`, `ABANDONADO`).
* **Avaliação (Review):** Opinião estruturada (nota e comentário textual) vinculada a uma obra do catálogo pessoal.
* **Hall de Destaques:** Vitrine curada no perfil público exibindo as obras favoritas do usuário.

---

## 2. Entidades, Objetos de Valor e Regras de Negócio

### 2.1 Entidades e Agregados
* **`Usuario` *(Aggregate Root — Agregado de Identidade)*:** Possui identidade única (`UUID`), gerencia credenciais de autenticação (`email`, `senhaHash`) e encapsula o ciclo de vida do **`Perfil`** (apelido, avatar, banner e biografia) e do **`HallDestaque`**.
* **`Midia` *(Aggregate Root — Agregado de Catálogo Global)*:** Entidade com identidade global que representa os dados imutáveis da obra (título, tipo, sinopse, capa, criador, unidade e `totalProgresso`).
* **`RegistroCatalogo` *(Aggregate Root — Agregado de Rastreamento)*:** Entidade associativa que vincula um `Usuario` a uma `Midia`, mantendo o estado de consumo (`status`), `progressoAtual` e sinalizador de destaque (`favorito`).
* **`Avaliacao` *(Entidade interna ao Agregado de Rastreamento)*:** Registra `nota`, `comentario` e `dataPublicacao`, existindo exclusivamente vinculada a um `RegistroCatalogo`.

### 2.2 Objetos de Valor (Value Objects)
Objetos imutáveis, sem identidade própria, responsáveis por garantir autovalidação no domínio:
* **`Email`:** Normaliza (minúsculas/trim) e valida o formato estrutural do endereço de e-mail.
* **`StatusConsumo`:** Enumeração fechada (`PLANEJO`, `FAZENDO`, `CONCLUIDO`, `ABANDONADO`) que impede estados arbitrários.
* **`NotaAvaliacao`:** Garante que a nota atribuída seja um número inteiro estritamente entre `1` e `10`.
* **`ProgressoConsumo`:** Encapsula a invariante `0 <= progressoAtual <= midia.totalProgresso` (páginas, episódios, capítulos, minutos ou horas).

### 2.3 Regras de Negócio Relevantes
| Código | Regra de Negócio | Impacto no Domínio |
| :--- | :--- | :--- |
| **RN-01** | **Unicidade de E-mail:** Não podem existir duas contas com o mesmo `Email`. | Validado antes da criação de `Usuario`. |
| **RN-02** | **Unicidade no Catálogo:** Um `Usuario` não pode possuir mais de um `RegistroCatalogo` para a mesma `Midia`. | Garante integridade na chave composta `(usuarioId, midiaId)`. |
| **RN-03** | **Pré-requisito de Avaliação:** Uma `Avaliacao` não pode ser criada enquanto o `RegistroCatalogo` estiver com status `PLANEJO`. | Impede notas sobre obras ainda não iniciadas ou consumidas. |
| **RN-04** | **Limites de Progresso:** O `progressoAtual` deve ser inteiro, não negativo e menor ou igual ao `totalProgresso` da `Midia`. | Protege a consistência do rastreamento. |
| **RN-05** | **Limite de Biografia:** A biografia do perfil suporta no máximo `200` caracteres. | Mantém padronização de exibição no perfil. |
| **RN-06** | **Limite do Hall de Destaques:** O usuário pode destacar no máximo `4` mídias favoritas simultaneamente. | Preserva a integridade visual da vitrine do perfil. |

---

## 3. Serviços de Domínio e Repositórios

### 3.1 Serviços de Domínio
* **`ServicoAvaliacaoMidia`:** Calcula a nota média global de uma `Midia` agregando as notas de todas as instâncias de `Avaliacao` associadas a ela. Foi modelado como Serviço de Domínio por cruzar múltiplos agregados (`Midia` e diversos `RegistroCatalogo`).

### 3.2 Repositórios (Contratos de Persistência)
Cada repositório opera sobre uma Raiz de Agregação, isolando o domínio da tecnologia de banco de dados:
* **`IUsuarioRepository`:** `findByEmail()`, `findById()`, `create()`, `updatePerfil()`.
* **`IMidiaRepository`:** `findAll(tipo, busca)`, `findById()`.
* **`IRegistroCatalogoRepository`:** `findByUsuario()`, `findById()`, `findByUsuarioAndMidia()`, `countFavoritos()`, `create()`, `update()`, `delete()`.
* **`IAvaliacaoRepository`:** `upsert(registroId, nota, comentario)`.

---

## 4. Revisão da Modelagem da Sprint 2 à Luz das Regras de Negócio

Ao confrontar o Diagrama de Classes da Sprint 2 com os princípios de DDD e as regras de negócio levantadas, foram aplicadas as seguintes evoluções:

1. **Elevação de `RegistroCatalogo` a Raiz de Agregação:** Na Sprint 2, `Usuario` compunha diretamente `0..*` `RegistroCatalogo`. No DDD, manter essa composição carregaria toda a biblioteca do usuário na memória a cada operação de login ou perfil. Separar `RegistroCatalogo` em agregado próprio (referenciando `usuarioId` e `midiaId` por ID) melhora desempenho e isola a validação de **RN-02** e **RN-03**.
2. **Introdução de Objetos de Valor (`Email`, `NotaAvaliacao`, `ProgressoConsumo`):** Atributos primitivos (`String`, `float`, `int`) da Sprint 2 foram encapsulados em Objetos de Valor para impedir estados inválidos (obsessão por primitivos) e centralizar validações.
3. **Simplificação da Herança de `Midia` para Persistência:** Embora conceitualmente `Jogo`, `Filme`, `Livro`, `Serie`, `Anime` e `Manga` sejam especializações de `Midia`, no modelo de domínio do MVP adotou-se a discriminação por `tipo` + `unidade` + `totalProgresso`, evitando explosão de tabelas e mantendo o polimorfismo de progresso uniforme.
4. **Refinamento do `HallDestaque`:** Em vez de uma classe intermediária complexa para o MVP, a regra **RN-06** (máximo de 4 favoritos) passou a ser controlada via atributo `favorito` no `RegistroCatalogo` validado pelo serviço de catálogo.

---

## 5. Justificativa das Decisões de Modelagem

* **Delimitação de Agregados Pequenos:** Reduz contenção em banco de dados e evita carregamento desnecessário de grafos inteiros de objetos.
* **Regras no Domínio/Aplicação e não na UI:** Garantir `RN-01` a `RN-06` na camada de domínio/serviço assegura que mesmo chamadas diretas à API REST não consigam corromper os dados.
* **Desacoplamento por Repositórios:** Permite iniciar com banco local (SQLite) e migrar para PostgreSQL (Supabase/Neon) ou plugar APIs externas (TMDB, IGDB, AniList) sem reescrever regras de negócio.

---

## 6. Diagrama do Domínio (DDD)

```mermaid
classDiagram
    namespace AgregadoIdentidade {
        class Usuario {
            <<Aggregate Root>>
            +UUID id
            -Email email
            -String senhaHash
            -String apelido
            -String biografia
            -String avatarUrl
            -String bannerUrl
        }
        class Email {
            <<Value Object>>
            -String endereco
            +validar()
        }
    }

    namespace AgregadoMidia {
        class Midia {
            <<Aggregate Root>>
            +UUID id
            -String titulo
            -TipoMidia tipo
            -String sinopse
            -String unidade
            -int totalProgresso
        }
    }

    namespace AgregadoRastreamento {
        class RegistroCatalogo {
            <<Aggregate Root>>
            +UUID id
            -UUID usuarioId
            -UUID midiaId
            -StatusConsumo status
            -ProgressoConsumo progresso
            -boolean favorito
        }
        class Avaliacao {
            <<Entity>>
            +UUID id
            -NotaAvaliacao nota
            -String comentario
            -Date dataPublicacao
        }
        class StatusConsumo {
            <<Value Object>>
            PLANEJO
            FAZENDO
            CONCLUIDO
            ABANDONADO
        }
        class NotaAvaliacao {
            <<Value Object>>
            -int valor
        }
        class ProgressoConsumo {
            <<Value Object>>
            -int atual
            -int total
        }
    }

    class ServicoAvaliacaoMidia {
        <<Domain Service>>
        +calcularNotaMediaGlobal(midiaId) double
    }

    Usuario "1" --> "1" Email : valida
    RegistroCatalogo "*" --> "1" Usuario : referencia por ID
    RegistroCatalogo "*" --> "1" Midia : referencia por ID
    RegistroCatalogo "1" --> "1" StatusConsumo : possui
    RegistroCatalogo "1" --> "1" ProgressoConsumo : valida
    RegistroCatalogo "1" *-- "0..1" Avaliacao : contem
    Avaliacao "1" --> "1" NotaAvaliacao : valida
    ServicoAvaliacaoMidia ..> Midia : calcula media
    ServicoAvaliacaoMidia ..> Avaliacao : agrega notas
```
