# Estrutura de pastas

Este documento define a organização do projeto **Palavra (Leitor da Bíblia)** e dos seus testes. Os diretórios de código ficam dentro de `src/`, salvo quando indicado de outra forma.

## Frontend

```text
leitor-biblia/
├── .agents/
│   └── rules/                  # Regras do projeto para agentes (padrões, estrutura e testes)
├── e2e/                        # Testes E2E com Playwright (*.spec.ts)
├── public/                     # Arquivos estáticos servidos diretamente, sem bundler
│   └── favicon.svg
├── src/
│   ├── components/             # Componentes de interface e seus testes (*.test.tsx)
│   │   ├── BookmarksPanel.tsx
│   │   ├── Header.tsx
│   │   ├── Reader.tsx
│   │   ├── SearchModal.tsx
│   │   └── Sidebar.tsx
│   ├── data/                   # Catálogos estáticos, helpers puros e fallback offline
│   │   ├── books.ts
│   │   └── sampleChapters.ts
│   ├── hooks/                  # Hooks React reutilizáveis e seus testes (*.test.ts)
│   │   └── useLocalStorage.ts
│   ├── services/               # Integração com a API externa (bolls.life), cache e sanitização
│   │   └── bibleApi.ts
│   ├── test/                   # Configuração global do Vitest/Testing Library
│   │   └── setup.ts
│   ├── types/                  # Tipos e interfaces TypeScript compartilhados
│   │   └── bible.ts
│   ├── App.tsx                 # Orquestração de estado, atalhos, carregamento e layout
│   ├── App.test.tsx
│   ├── main.tsx                # Entry point React
│   └── index.css               # Tailwind CSS 4 e variáveis de tema (light, sepia, dark)
├── AGENTS.md                   # Guia geral da arquitetura e convenções
├── tests.md                    # Regras e estratégia de testes do projeto
├── index.html                  # HTML raiz (lang="pt-BR") e Google Fonts
├── package.json                # Dependências e scripts (dev, build, lint, test, test:coverage)
├── vite.config.ts              # Configuração do Vite, Tailwind CSS 4 e Vitest (cobertura 80%)
├── tsconfig.json               # Referências TypeScript (app e node)
└── .oxlintrc.json              # Configuração do linter Oxlint
```

- `components/`: componentes de interface reutilizáveis. Componentes específicos de uma funcionalidade podem ficar em subpastas próprias conforme crescerem.
- `data/`: dados estáticos (os 66 livros e traduções), funções puras de apoio (`normalizeText`, `parseReference`, `getBookById`) e passagens locais de contingência (`sampleChapters.ts`).
- `services/`: acesso à API externa (`bolls.life`), sanitização de HTML, cache em memória/`localStorage` e fallback offline.
- `hooks/`: hooks React reutilizáveis e lógica de estado compartilhada.
- `types/`: tipos TypeScript usados pela aplicação.
- `test/`: setup global dos testes (`@testing-library/jest-dom`, cleanup e stubs do `jsdom`).
- `public/`: arquivos estáticos servidos diretamente, sem processamento pelo bundler.
- `*.test.ts` e `*.test.tsx`: testes unitários, de hooks e de componentes ficam próximos ao código testado, dentro de `src/`.

### Fluxo esperado

```text
App / components → hooks / data / services → API externa (bolls.life) / localStorage
```

Componentes não devem acessar a API diretamente via `fetch`; esse acesso deve permanecer encapsulado em `services/`.

## Testes E2E

```text
e2e/
└── *.spec.ts
```

Os testes E2E usam Playwright e validam fluxos completos pela perspectiva do usuário. Ficam na pasta `e2e/` na raiz do projeto, enquanto os testes unitários e de integração permanecem junto ao código em `src/`.

## Convenções

- Crie uma pasta nova somente quando ela representar uma responsabilidade clara e recorrente (por exemplo, `views/` quando a aplicação passar a ter múltiplas rotas/telas).
- Evite colocar regras de acesso à API ou transformação de respostas em `components/`; use `services/`.
- Mantenha funções puras de domínio e catálogos estáticos em `data/` (ou em `utils/` se crescerem fora do escopo de dados).
- Mantenha os arquivos de configuração (`vite.config.ts`, `tsconfig.json`, `.oxlintrc.json`) na raiz do projeto.
