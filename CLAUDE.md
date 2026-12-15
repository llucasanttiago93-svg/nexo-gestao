# Nexo Gestão: regras de arquitetura

ERP web em React 19 + TypeScript + Vite, com Supabase (Postgres, Auth, Edge Functions) como backend.
Dados remotos via TanStack Query; formulários com react-hook-form + zod; estilos com Tailwind.

Estado atual do projeto e próximos passos: [docs/PROXIMOS-PASSOS.md](docs/PROXIMOS-PASSOS.md).

Toda alteração deve seguir as regras abaixo. O ESLint ([eslint.config.js](eslint.config.js)) verifica
boa parte delas automaticamente: `npm run lint` precisa terminar sem erros.

## Comandos

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: checagem de tipos + build de produção
- `npm run lint`: regras de estilo e arquitetura
- `npm test`: testes automáticos (Vitest), arquivos `*.test.ts` ao lado do código testado
- `npm run test:db`: testes das regras do banco numa empresa de teste ([tests/db/README.md](tests/db/README.md)).
  Rode só depois de um conjunto de melhorias (não a cada mudança) e quando o Lucas pedir.
  Toda regra nova do banco ganha um teste novo na suíte, mesmo sem rodar na hora.

Depois de qualquer mudança, rode `npx tsc -b`, `npm run lint` e `npm test`.
Toda regra de negócio nova (cálculo, validação, status) ganha teste.

## Princípios

1. **Arquitetura por features**: cada funcionalidade de negócio vive em `src/features/<feature>/`.
2. **Camadas**: cada arquivo tem um papel só, e só conversa com a camada vizinha.
3. **Responsabilidade única (SRP)**: arquivos e funções pequenos, cada um fazendo uma coisa.
4. **Simples de usar**: quem usa o sistema é dono de pequeno negócio, não especialista.
   Toda tela nova ou alterada deve ser intuitiva:
   - título + uma frase curta dizendo para que a tela serve;
   - linguagem do dia a dia; termo técnico só com explicação curta (ex.: "SKU (código do produto)");
   - lista vazia diz o que fazer a seguir ("Cadastre o primeiro produto...");
   - erro nunca mostra detalhe técnico (migração, código, tabela, "autenticado"): diz em palavras
     simples que algo deu errado, que o responsável pelo sistema foi avisado, e oferece opções
     ligadas ao que a pessoa fazia (tentar de novo, voltar, salvar depois...);
   - botões com verbo claro ("Registrar compra", "Ajustar estoque").
   - explicar sem poluir: título que já explica + no máximo uma frase curta; se ainda precisar,
     um `LearnMore` ("Saiba mais", [src/components/ui/LearnMore.tsx](src/components/ui/LearnMore.tsx)) com até
     duas frases curtas que complementam (nunca um texto longo). `PageTitle` aceita `learnMore`;
   - número ou bloco que depende de período diz o período no título ("deste mês", "agora", "nos próximos 7 dias");
5. **Responsivo de verdade, em todos os tamanhos** (celular de 320px até monitor grande): nada sobrando sozinho
   numa linha, filtros alinhados em linhas organizadas (busca numa linha, filtros na de baixo), campos com a
   mesma altura, botões de uma coluna com lugar fixo (o que não aparece deixa o espaço vazio, para alinhar),
   em telas menores botões viram só ícone (com `title`), tabelas largas rolam de lado e no celular viram cartões.
   Estilos de elementos (`button`, `a`...) só dentro de `@layer base` em globals.css, para não anular as classes.

## Estrutura de pastas

```
src/
├── app/                 → inicialização: App, providers, rotas, ProtectedRoute
│   └── routes/          → definição das rotas por área
├── components/
│   ├── layout/          → estrutura da aplicação (Sidebar, Header...)
│   └── ui/              → componentes visuais genéricos (Button, Modal...), sem regra de negócio
├── hooks/               → hooks genéricos, sem regra de negócio (useDebounce...)
├── lib/                 → clientes de bibliotecas (supabase, queryClient)
├── utils/               → funções puras genéricas (formatação, datas)
├── features/<feature>/
│   ├── components/      → pedaços de tela da feature
│   │   └── <componente>/ → subpasta quando um componente vira vários arquivos
│   ├── hooks/           → "controllers": ligam a tela aos services (React Query)
│   │   ├── <feature>.keys.ts       → chaves de cache
│   │   ├── <feature>.queries.ts    → leituras (useQuery)
│   │   └── <feature>.mutations.ts  → escritas (useMutation)
│   ├── services/        → regras de negócio (validações, cálculos, fluxos)
│   ├── repositories/    → acesso ao banco (único lugar com `supabase`)
│   │   ├── <x>.repository.ts
│   │   └── <x>.mapper.ts           → converte linha do banco ⇄ modelo da aplicação
│   ├── <feature>.types.ts          → modelos da aplicação
│   ├── <feature>.inputs.ts         → (opcional) parâmetros de listagem e dados de cadastro
│   ├── <feature>.schema.ts         → validação de formulário (zod)
│   ├── <feature>.rules.ts          → (opcional) regras puras de domínio, usadas por services e telas
│   ├── <feature>.constants.ts      → (opcional) opções fixas (abas, rótulos, formas de pagamento)
│   └── <feature>.format.ts         → (opcional) formatação de texto para a tela
└── pages/<area>/        → telas ligadas a rotas: só montam componentes
```

## Fluxo entre camadas

```
Page → Component → Hook → Service → Repository → Supabase
```

| Camada | Pode | Não pode |
|---|---|---|
| **Page** | montar layout, ler parâmetros da rota, usar hooks da feature | ter regra de negócio ou chamar services diretamente |
| **Component** | exibir dados, controlar estado visual, disparar eventos | importar `supabase`, repositories ou services |
| **Hook** | chamar services, cuidar de cache, loading e invalidação | ter regra de negócio ou importar `supabase` |
| **Service** | validar, calcular, orquestrar repositories | importar React ou `supabase` |
| **Repository** | consultar e gravar no Supabase, mapear linhas | ter regra de negócio (ex.: "não pode excluir se...") |

- Um repository lança `Error` com mensagem em português quando a consulta falha.
- O usuário e a organização atuais vêm de `@/features/auth/services/current-user.service`
  e `@/features/organization/services/organization.service`.
- Uma feature pode usar hooks e services de outra feature, nunca os repositories dela.
- Arquivos `.rules.ts`, `.constants.ts` e `.format.ts` são funções puras e dados: podem ser
  importados por qualquer camada da própria feature.
- O ESLint bloqueia: `supabase` fora dos repositories, repositories fora dos services,
  services em componentes e páginas, React em services e imports relativos (`./`, `../`).

## Limites de tamanho (verificados pelo ESLint)

| O quê | Limite |
|---|---|
| Arquivo | 200 linhas (sem contar linhas em branco e comentários) |
| Função em `.ts` | 60 linhas |
| Componente em `.tsx` | 150 linhas |
| Parâmetros de função | 4 (acima disso, receba um objeto) |
| Complexidade ciclomática | 15 |
| Aninhamento de blocos | 3 níveis |

## Como dividir quando algo cresce

- **Página grande** → um componente por seção ou aba, em `features/<feature>/components/`.
- **Formulário grande** → um componente por bloco (dados, itens, pagamento) + um hook `use<Nome>Form`.
- **Estado e efeitos dentro do componente** → extraia para um hook da feature.
- **Service grande** → um arquivo por assunto (`orders.totals.service.ts`, `orders.status.service.ts`).
- **Repository grande** → um arquivo por tabela ou agregado.
- **Código usado por várias features** → `components/ui`, `hooks`, `utils` ou `lib`.

## Convenções

- Nomes de arquivo: `PascalCase.tsx` para componentes, `<feature>.<papel>.ts` para o resto.
- Imports absolutos com `@/` (ex.: `@/features/customers/hooks/customers.queries`).
- Textos da interface e mensagens de erro em português.
- Sem `any`: tipe as linhas do banco no repository (`interface CustomerRow`).
- Não crie arquivos `index.ts` só para reexportar.
