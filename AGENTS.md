# AGENTS.md — Palavra (Leitor da Bíblia)

Guia de referência da estrutura, arquitetura e convenções do projeto para agentes e desenvolvedores.

## Visão geral

Aplicação web React + TypeScript para leitura da Bíblia em português, com navegação pelos 66 livros, troca de tradução, busca por palavra-chave ou referência, favoritos, destaques em cores e temas de leitura (Claro, Sépia e Escuro).

## Stack

- **Framework:** React 19 + TypeScript
- **Build / Dev Server:** Vite 8
- **Estilização:** Tailwind CSS 4 (`@tailwindcss/vite`) + CSS Custom Properties para temas
- **Ícones:** `lucide-react`
- **Lint:** `oxlint` (configurado em `.oxlintrc.json`)
- **Tipografia:** Google Fonts (`Lora` para leitura serifada e `Inter` para UI)

## Comandos

```bash
npm run dev            # Inicia o servidor de desenvolvimento Vite
npm run build          # Valida tipos (tsc -b) e gera o build de produção em dist/
npm run lint           # Executa o linter Oxlint
npm run preview        # Serve localmente o build gerado em dist/
npm test               # Executa os testes com Vitest
npm run test:watch     # Executa os testes em modo watch
npm run test:coverage  # Executa os testes e valida cobertura mínima de 80%
```

> Sempre execute `npm run test:coverage` e `npm run build` após alterações em TypeScript ou componentes para garantir que os testes, a cobertura mínima de 80% e o empacotamento estão íntegros.

## Regras do projeto (`.agents/rules/`)

Antes de criar ou alterar código, siga as regras definidas em `.agents/rules/`:

- **[Padrões de codificação](.agents/rules/code-standards.md):**
  - Não inserir comentários no código (salvo exceções estritamente necessárias).
  - Limitar arquivos `.ts`/classes a **100 linhas** e funções/métodos a **30 linhas**.
  - Preferir cláusulas de guarda (`early return`), evitando mais de 3 níveis de aninhamento.
  - Limitar parâmetros a **3** (agrupar contexto relacionado em objeto nomeado).
  - Evitar linhas em branco dentro de funções/métodos.
  - Extrair números e strings mágicos para constantes nomeadas.
  - Declarar variáveis próximas ao local de uso.
  - Manter dados sensíveis fora do código (`.env` fora do git).
- **[Estrutura de pastas](.agents/rules/folder-structure.md):**
  - Organização esperada de `src/`, `components/`, `data/`, `hooks/`, `services/`, `test/`, `types/` e `e2e/`.
  - Fluxo de dependências: `App / components → hooks / data / services → API externa (bolls.life) / localStorage`.
  - Testes unitários/componentes co-localizados (`*.test.ts`/`*.test.tsx` em `src/`) e E2E com Playwright em `e2e/`.
- **[Regras de testes](.agents/rules/tests.md)** (conteúdo completo em [tests.md](tests.md)):
  - Cobertura obrigatória mínima de **80%** (Vitest + `@vitest/coverage-v8`).
  - Princípio **FIRST** (exceto *Timely*), estrutura **AAA / Given-When-Then**, ordem de criação e pirâmide de testes.

## Estrutura do projeto

```text
leitor-biblia/
├── .agents/rules/              # Regras obrigatórias do projeto (code-standards, folder-structure, tests)
├── tests.md                    # Regras e estratégia de testes (cobertura mínima de 80%)
├── index.html                  # HTML raiz (lang="pt-BR"), título e fontes Google Fonts
├── package.json                # Dependências e scripts
├── vite.config.ts              # Configuração Vite com plugins React e Tailwind
├── tsconfig.json               # Referências TypeScript (app e node)
├── .oxlintrc.json              # Configuração do Oxlint
├── public/
│   ├── favicon.svg             # Ícone da aplicação
│   └── icons.svg               # Assets estáticos herdados do template
└── src/
    ├── main.tsx                # Entry point React (renderiza <App />)
    ├── App.tsx                 # Orquestração de estado, atalhos, carregamento e layout
    ├── index.css               # Tailwind, fontes e tokens de tema (light, sepia, dark)
    ├── components/
    │   ├── Header.tsx          # Barra superior: sidebar toggle, referência, tradução, busca, salvos e popover de aparência
    │   ├── Sidebar.tsx         # Navegação lateral responsiva por Testamento (AT/NT), livro e grade de capítulos
    │   ├── Reader.tsx          # Área de leitura, skeleton, erro, ações flutuantes no versículo e navegação anterior/próximo
    │   ├── SearchModal.tsx     # Modal de busca (⌘K / Ctrl+K) por texto ou referência direta (ex: "Jo 3:16", "Sl 23")
    │   └── BookmarksPanel.tsx  # Painel lateral (drawer) de favoritos e destaques salvos
    ├── data/
    │   ├── books.ts            # Catálogo dos 66 livros, traduções disponíveis, normalizeText() e parseReference()
    │   └── sampleChapters.ts   # Passagens locais de contingência (offline/fallback)
    ├── hooks/
    │   └── useLocalStorage.ts  # Hook genérico de estado persistido em localStorage
    ├── services/
    │   └── bibleApi.ts         # Cliente da API bolls.life com sanitização HTML, cache e fallback local
    ├── test/
    │   └── setup.ts            # Setup global do Vitest/Testing Library
    └── types/
        └── bible.ts            # Tipos e interfaces TypeScript compartilhados
```

> **Nota sobre arquivos do template:** `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg` e `public/icons.svg` vieram do scaffold inicial do Vite e não são utilizados pela aplicação atual. Podem ser removidos quando desejar limpar o repositório.

## API e estratégia de dados

- **Provedor externo:** `https://bolls.life`
  - Capítulo: `GET /get-text/{translation}/{bookId}/{chapter}/`
  - Busca: `GET /v2/find/{translation}?search=...&match_case=false&match_whole=false&limit=30`
- **Traduções configuradas** (em `src/data/books.ts`):
  - `NVIPT` (exibida como `NVI`)
  - `ARA`
  - `ARC`
  - `NTLH`
- **Sanitização:** `sanitizeVerseText()` remove tags Strong's (`<S>...</S>`), notas (`<sup>...</sup>`) e HTML residual antes de exibir/salvar.
- **Cache:** em memória (`Map`) + `localStorage` com prefixo `biblia_cache_v1:`.
- **Fallback offline:** caso a requisição falhe (e não seja `AbortError`), `fetchChapter()` recorre a `SAMPLE_CHAPTERS` (`Gn 1`, `Sl 23`, `Jo 1`, `Jo 3`, `1Co 13`) e `searchScripture()` pesquisa nas passagens locais.

## Persistência (`localStorage`)

| Chave | Conteúdo |
| --- | --- |
| `biblia_settings_v1` | Tema (`light` \| `sepia` \| `dark`), tamanho da fonte (`15..26`), `lineHeight` e `fontFamily` |
| `biblia_location_v1` | Último `bookId`, `chapter` e `highlightVerse` opcional |
| `biblia_translation_v1` | Tradução selecionada (`TranslationId`) |
| `biblia_bookmarks_v1` | Mapa de favoritos indexado por `${bookId}:${chapter}:${verse}` |
| `biblia_highlights_v1` | Mapa de destaques (`yellow`, `green`, `blue`, `rose`) indexado por `${bookId}:${chapter}:${verse}` |
| `biblia_cache_v1:*` | Cache dos capítulos já baixados da API |

## Temas e estilização

Os temas são controlados via atributo `data-theme` no `<html>` (`document.documentElement.setAttribute('data-theme', settings.theme)`), utilizando variáveis CSS definidas em `src/index.css`:

- `--bg`, `--bg-elevated`, `--bg-subtle`, `--bg-hover`, `--border`
- `--text`, `--text-muted`, `--text-faint`
- `--accent`, `--accent-soft`
- `--highlight-yellow`, `--highlight-green`, `--highlight-blue`, `--highlight-rose`

Ao criar novos componentes de UI, prefira reutilizar essas variáveis CSS em vez de cores fixas, garantindo consistência automática nos modos **Claro**, **Sépia** e **Escuro**.

## Atalhos de teclado

- `⌘K` / `Ctrl+K`: abre ou fecha o modal de busca (`SearchModal`)
- `←` / `→`: navega para o capítulo anterior / próximo (ignorado quando o foco está em inputs/selects ou com a busca aberta)
- `Esc`: fecha o modal de busca

## Convenções para alterações

- Mantenha a interface, rótulos e mensagens em **português (pt-BR)**.
- Coloque novos tipos em `src/types/bible.ts`, componentes de interface em `src/components/`, regras de acesso a dados em `src/services/` e utilitários/catálogos estáticos em `src/data/`.
- Preserve acessibilidade básica (`aria-label`, foco em modais, suporte a teclado) e responsividade (mobile drawer para a sidebar).
- Trate cancelamentos de requisições com `AbortController` em efeitos que chamam a API.
- Ao adicionar novas funcionalidades persistidas, siga o padrão de versionamento das chaves no `localStorage` (`biblia_<recurso>_v1`).
