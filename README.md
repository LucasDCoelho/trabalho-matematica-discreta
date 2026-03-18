# Watson Formula Prover

Aplicação web para análise de fórmulas da lógica proposicional.

O sistema recebe uma fórmula, valida se ela está bem formada, monta a tabela-verdade completa e classifica o resultado como:

- Tautologia
- Contradição
- Contingência

## Funcionalidades

- Entrada de fórmula lógica em notação textual.
- Validação léxica e sintática com mensagens de erro para o usuário.
- Geração automática da tabela-verdade.
- Classificação final da fórmula.
- Testes automatizados do motor lógico.

## Operadores aceitos

- `~` negação
- `^` conjunção (AND)
- `v` disjunção (OR)
- `xor` ou-exclusivo
- `->` implicação
- `<->` bicondicional
- `(` e `)` para agrupamento

Observações:

- As proposições atômicas devem ser letras maiúsculas (`A`, `B`, `P`, `Q`...).
- Espaços em branco são ignorados.

## Exemplos de fórmulas

- `A v ~A`
- `A ^ ~A`
- `((P -> Q) ^ P) -> Q`
- `(A ^ B) -> C`

## Validações implementadas

Alguns erros tratados:

- Fórmula vazia.
- Símbolo inválido.
- Parênteses não balanceados.
- Conectivos binários consecutivos.
- Conectivo binário sem operando.
- Negação mal posicionada.
- Adjacência inválida entre átomos e parênteses.

Quando há erro, a mensagem é exibida diretamente na interface.

## Tecnologias

- React
- TypeScript
- Vite
- Vitest
- ESLint

## Como executar o projeto

### Pré-requisitos

- Node.js 18+ (recomendado)
- npm

### Instalação

```bash
npm install
```

### Ambiente de desenvolvimento

```bash
npm run dev
```

### Build de produção

```bash
npm run build
```

### Pré-visualizar build

```bash
npm run preview
```

### Rodar testes

```bash
npm test
```

### Rodar lint

```bash
npm run lint
```

## Estrutura principal

```text
src/
  App.tsx
  App.css
  core/
    LogicEngine.tsx
    LogicEngine.test.tsx
```

## Objetivo acadêmico

Este projeto foi desenvolvido para apoiar estudos de lógica discreta, com foco em:

- fórmulas bem formadas
- análise semântica por tabela-verdade
- identificação de tautologias, contradições e contingências
