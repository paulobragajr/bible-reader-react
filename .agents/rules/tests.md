# Regras de testes — Palavra (Leitor da Bíblia)

Estas regras se aplicam ao frontend React + TypeScript e aos testes E2E do projeto.

## Cobertura obrigatória

<critical>**Todo código deve ser coberto por testes automatizados. Esta é uma regra crítica e não deve ser ignorada.**</critical>

A cobertura mínima exigida é de **80%**. O percentual, entretanto, não é o único critério de qualidade: os testes devem validar comportamentos, requisitos e cenários relevantes por meio de boas assertions ou expects.

A prioridade deve ser dada ao código de maior risco para a experiência de leitura. Por exemplo, o carregamento de capítulos com cache/fallback offline (`bibleApi.ts`), o parser de referências (`parseReference`), a persistência de favoritos/destaques no `localStorage` e os fluxos principais de navegação/busca são mais críticos do que ajustes visuais pontuais e devem receber maior profundidade de testes — incluindo cenários de sucesso, falha, limites e recuperação.

Não aumente a cobertura apenas para atingir o percentual mínimo. Código sem comportamento relevante não deve receber testes artificiais, e fluxos críticos não devem ficar sem testes porque o percentual geral já foi alcançado.

## Princípio FIRST

Os testes devem seguir o princípio FIRST. O aspecto **Timely** pode ser ignorado neste projeto.

### Fast

Os testes devem executar rapidamente. Priorize testes unitários e evite dependências externas lentas, como chamadas reais à API `bolls.life`.

Use stubs/mocks para substituir `fetch` e dependências cuja execução externa não seja relevante para o comportamento testado.

```ts
vi.stubGlobal(
  'fetch',
  vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [{ verse: 1, text: 'O Senhor é o meu pastor; nada me faltará.' }],
  }),
);

const result = await fetchChapter('NVIPT', 19, 23);

expect(result.source).toBe('api');
expect(result.verses[0].text).toBe('O Senhor é o meu pastor; nada me faltará.');
```

### Independent

Cada teste deve ser independente dos demais. Um teste não pode depender da ordem de execução, do estado criado por outro teste ou de dados residuais no `localStorage` ou no cache em memória.

Limpe o `localStorage`, restaure mocks e prepare os dados necessários dentro do próprio teste ou em `beforeEach`/`afterEach`.

```ts
it('normaliza acentos e maiúsculas na busca de livros', () => {
  expect(normalizeText('Gênesis')).toBe('genesis');
});
```

### Repeatable

Ao serem executados repetidamente, os testes devem produzir os mesmos resultados. Não dependa do horário atual (`Date.now()`), de rede externa ou de dados mutáveis.

Use mocks para controlar o relógio, `localStorage`, `clipboard` e respostas da API externa.

```ts
vi.setSystemTime(new Date('2026-01-15T12:00:00.000Z'));

expect(Date.now()).toBe(1768478400000);
```

Restaure mocks e spies após cada teste (`vi.restoreAllMocks()` / `vi.unstubAllGlobals()`) para impedir vazamento de estado entre casos.

### Self-validated

O próprio teste deve detectar uma falha de comportamento. Testes que apenas renderizam um componente, verificam cobertura ou não possuem assertions significativas não são suficientes.

Valide o retorno, o conteúdo visível ao usuário, o estado persistido no `localStorage` e as interações relevantes com dependências. Cada assertion deve representar um requisito do comportamento testado.

```ts
it('retorna null quando a referência informa um capítulo fora do livro', () => {
  const result = parseReference('Salmos 151');

  expect(result).toBeNull();
});
```

## Estrutura dos testes

Use uma destas estruturas, mantendo cada teste claro e focado:

- **Given/When/Then**: contexto, ação e resultado esperado.
- **AAA (Arrange/Act/Assert)**: preparação, execução e verificação.

Cada teste deve verificar um único conceito ou comportamento. Não misture requisitos diferentes no mesmo caso. Prefira vários testes pequenos e expressivos a um teste com muitas razões possíveis para falhar.

```ts
it('interpreta referência abreviada com capítulo e versículo', () => {
  const input = 'Jo 3:16';

  const result = parseReference(input);

  expect(result).toEqual({ bookId: 43, chapter: 3, verse: 16 });
});
```

Os nomes dos testes devem descrever o requisito observado, incluindo a condição e o resultado esperado. Evite nomes genéricos como `deve funcionar` ou `teste do componente`.

## Ordem de criação dos testes

Para obter o melhor resultado com eficiência, crie os testes nesta ordem:

1. Identifique os requisitos e classifique os fluxos por risco e impacto na leitura.
2. Comece pelas funções puras e regras críticas: `parseReference`, `normalizeText`, `getBookById` (`src/data/books.ts`) e sanitização/cache/fallback em `src/services/bibleApi.ts`.
3. Adicione testes unitários para o hook `useLocalStorage` e estados de erro, limites e cancelamento (`AbortError`).
4. Crie testes de integração de componentes com **React Testing Library** validando colaboração entre UI, estado e persistência (`Sidebar`, `Header`, `Reader`, `SearchModal`, `BookmarksPanel` e `App`).
5. Finalize com poucos testes E2E em `e2e/` para os fluxos críticos completos do usuário (leitura inicial, troca de livro/capítulo/tradução, busca com `⌘K`/`Ctrl+K`, favorito/destaque e persistência após reload).
6. Execute a suíte, analise falhas e lacunas de cobertura e só então complemente cenários menos críticos.

Essa ordem reduz o tempo de feedback, favorece testes rápidos e evita usar E2E para descobrir problemas que poderiam ser identificados em testes unitários.

## Pirâmide de testes

Distribua os testes conforme a pirâmide de testes:

1. **Base ampla — Unitários:** rápidos e isolados para funções de `src/data/`, `src/services/` e `src/hooks/`.
2. **Camada intermediária — Integração:** componentes e fluxos integrados em `src/components/` e `src/App.tsx` (ex.: favoritar versículo e visualizá-lo no `BookmarksPanel`, buscar referência no `SearchModal` e pular para o capítulo).
3. **Topo enxuto — E2E:** poucos testes cobrindo os fluxos críticos completos pela perspectiva do usuário no navegador real.

Não use testes E2E para substituir testes unitários ou de integração.

## Ferramentas e organização

- **Unitários e integração:** **Vitest** + **React Testing Library** (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`) com ambiente `jsdom` e cobertura via `@vitest/coverage-v8` configurada para falhar abaixo de **80%**.
- **E2E:** **Playwright**, com os testes na pasta `e2e/` na raiz do projeto.

```text
leitor-biblia/
├── src/
│   ├── components/
│   │   └── **/*.test.tsx
│   ├── data/
│   │   └── **/*.test.ts
│   ├── hooks/
│   │   └── **/*.test.ts
│   ├── services/
│   │   └── **/*.test.ts
│   └── App.test.tsx
└── e2e/
    ├── leitura.spec.ts
    └── busca.spec.ts
```

Os testes de componentes devem validar comportamento visível e interações relevantes (`getByRole`, `getByText`, `getByLabelText`), sem acoplamento desnecessário à implementação interna, nomes de funções privadas ou classes CSS.

Mocks, stubs e fakes devem ser usados com intenção: substitua a rede (`fetch`) e APIs do navegador quando necessário, mas não esconda a integração entre componentes e estado que o teste pretende verificar.

Exemplo de teste de componente com Vitest + React Testing Library:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Reader } from './Reader';

it('permite favoritar um versículo ao clicar nele', async () => {
  const user = userEvent.setup();
  const onToggleBookmark = vi.fn();

  render(<Reader {...defaultProps} onToggleBookmark={onToggleBookmark} />);

  await user.click(screen.getByText('O Senhor é o meu pastor; nada me faltará.'));
  await user.click(screen.getByRole('button', { name: 'Favoritar versículo' }));

  expect(onToggleBookmark).toHaveBeenCalledWith({
    verse: 1,
    text: 'O Senhor é o meu pastor; nada me faltará.',
  });
});
```

Exemplo de teste E2E com Playwright:

```ts
import { expect, test } from '@playwright/test';

test('usuário busca uma referência e navega para o versículo', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar na Bíblia' }).click();
  await page.getByPlaceholder(/Buscar palavra ou ir para referência/i).fill('Jo 3:16');
  await page.getByRole('button', { name: /Ir para João 3:16/i }).click();

  await expect(page.getByRole('heading', { name: 'João 3' })).toBeVisible();
});
```

Antes de concluir uma alteração, execute os testes e a verificação de cobertura. Uma alteração só deve ser considerada concluída quando os testes passarem, a cobertura mínima de 80% for respeitada e os cenários críticos estiverem protegidos.
