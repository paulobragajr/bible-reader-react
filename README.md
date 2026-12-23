# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Traduções em português

O leitor utiliza os arquivos JSON de [thiagobodruk/bible](https://github.com/thiagobodruk/bible/tree/4df01c77a3d91e261db756e9230a77ad0f0bb582/json). A TB (Tradução Brasileira) acompanha o build em arquivo separado. As demais edições são baixadas do GitHub por demanda. O leitor mantém a última tradução em memória para leitura e busca. A NVI permanece como padrão com o identificador NVIPT para preservar preferências.

O catálogo inclui as 17 edições em português compatíveis com os 66 livros e 1.189 capítulos do leitor. A numeração dos versículos segue a posição em cada capítulo do JSON e pode variar entre edições. Para atualizar os dados, revise a constante REVISION em src/services/translationData.ts e o arquivo src/data/pt_tb.json em conjunto.

A [licença MIT do projeto de origem](https://github.com/thiagobodruk/bible/blob/4df01c77a3d91e261db756e9230a77ad0f0bb582/README.pt-br.md) cobre a estrutura e as ferramentas. Confira os direitos de uso e distribuição de cada texto antes de publicar o aplicativo.
