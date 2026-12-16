# Nexo Gestão

ERP web para pequeno negócio (hoje: revenda de cosméticos que vende no balcão, WhatsApp, site e marketplaces).
React 19 + TypeScript + Vite, Supabase (Postgres, Auth, Edge Functions), TanStack Query, react-hook-form + zod, Tailwind.

Estado atual e próximos passos: [docs/PROXIMOS-PASSOS.md](docs/PROXIMOS-PASSOS.md). Leia antes de começar.

## Como trabalhar com o Lucas

- Respostas em português simples, sem termo técnico. Ele não é programador.
- O Lucas testa sozinho no site: não rodar teste ao vivo nem reativar contas de teste sem ele pedir.
- Antes de dizer "pronto", prever o que falta: conferir também os dados reais (ex.: clientes importados do Bling),
  não só o código. Toda tela com começo, meio, fim e recomeço: sempre ter "Voltar", nada de botão que "salva" sem
  mudança nem confirmação falsa.
- Commit e envio para o GitHub só quando ele pedir.

## As telas: no jeito do Bling, só que mais simples

O Lucas e a equipe já usam o Bling todo dia. O Nexo segue a mesma organização para ninguém se perder.

1. **Bling como modelo**: toda tela nova ou refeita segue a tela equivalente do Bling (abas, ordem dos passos,
   colunas, filtros, lugar dos botões). Antes de mexer, pedir o print da tela no Bling e no Nexo. Não inventar layout.
2. **Passo a passo**: escolher primeiro, depois aparecem só os campos daquela escolha (ex.: clicar na forma de
   pagamento e só então ver troco ou vencimento). Nunca tudo aberto de uma vez. Coisa pouco usada fica num link
   ("+ Dar desconto").
3. **Uma tela por vez**: terminar, o Lucas conferir no site, e só então ir para a próxima.
4. **Texto**: título + no máximo uma frase curta dizendo para que a tela serve. Se precisar de mais, um `LearnMore`
   ([src/components/ui/LearnMore.tsx](src/components/ui/LearnMore.tsx); `PageTitle` aceita `learnMore`) com até duas
   frases. Linguagem do dia a dia; termo técnico só explicado ("SKU (código do produto)"). Botões com verbo claro
   ("Registrar compra"). Número que depende de período diz o período ("deste mês", "nos próximos 7 dias").
5. **Lista vazia** diz o que fazer a seguir ("Cadastre o primeiro produto...").
6. **Erro** nunca mostra detalhe técnico (migração, código, tabela, "autenticado"): diz em palavras simples que algo
   deu errado, que o responsável foi avisado, e oferece saídas ligadas ao que a pessoa fazia (tentar de novo, voltar...).

## Sistema inteligente: o Nexo faz o trabalho pela pessoa

Não basta ter o campo; a tela deve preencher, calcular, sugerir e avisar sozinha. Ao criar ou refazer uma tela,
perguntar: "o que o sistema já sabe e pode fazer sozinho aqui?". Exemplos do que se espera:

- **Produto**: código (SKU) gerado sozinho; preço de venda sugerido pela margem e margem calculada pelo preço;
  buscar dados pelo código de barras; avisar código repetido; sugerir categoria, NCM e peso de produtos parecidos;
  avisar produto sem custo, sem foto, sem peso (o frete precisa) ou parado sem venda; mostrar quanto vende por mês
  e quando o estoque acaba; kit com estoque calculado pelos itens.
- **Venda e pedido**: cliente pelo telefone ou CPF; endereço pelo CEP; frete calculado; aviso de estoque baixo,
  de cliente devendo e de limite de fiado; repetir pedido antigo.
- **Compras e estoque**: o que comprar pelas vendas; entrada pelo XML da nota do fornecedor.
- **Financeiro**: vencidos destacados; lembrete pelo WhatsApp; taxa da forma de pagamento descontada.

Regra de negócio (cálculo, sugestão, aviso) fica em `.rules.ts` ou services, com teste. Nunca na tela.

## Responsivo de verdade: nada pode quebrar

O sistema é usado no celular, no tablet, no notebook e no computador do balcão. **Toda tela precisa funcionar bem
de 320px até monitor grande.** Nada de rolagem para o lado na página, texto cortado, botão fora da tela ou
elemento em cima do outro.

- **Conferir nestas larguras antes de dar por pronto**: 320 e 375 (celular pequeno), 414 (celular grande),
  768 (tablet em pé), 1024 (tablet deitado / notebook pequeno), 1280 e 1440 (notebook), 1920 (monitor).
  Pontos de quebra do Tailwind: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536.
- **Comece pelo celular**: classes sem prefixo são o celular; `sm:`, `lg:`... acrescentam para telas maiores.
- **Colunas**: no celular, uma coluna; lado a lado só onde cabe (`lg:` ou `xl:`). Use `minmax(0,1fr)` em grids e
  `min-w-0` em itens flex com texto, para texto longo encolher (`truncate`) em vez de empurrar a tela.
- **Tabelas**: largas rolam de lado dentro do próprio cartão; no celular viram cartões.
- **Filtros**: busca numa linha, filtros na de baixo, alinhados. Campos com a mesma altura (`h-11`).
  Nada sobrando sozinho numa linha.
- **Botões**: de uma coluna com lugar fixo (o que não aparece deixa o espaço vazio, para alinhar). Em telas
  menores viram só ícone, com `title`. Área de toque de pelo menos 40px de altura no celular.
- **Janelas (Modal)**: cabem no celular (rolam por dentro), com botão de fechar sempre visível.
- **Barras fixas** (`sticky`) só a partir de `lg:`; no celular elas tapam o conteúdo.
- Estilos de elementos (`button`, `a`...) só dentro de `@layer base` em globals.css, para não anular as classes.

## Comandos

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: checagem de tipos + build de produção
- `npm run lint`: regras de estilo e arquitetura (precisa terminar sem erros)
- `npm test`: testes automáticos (Vitest), arquivos `*.test.ts` ao lado do código. Rode sempre por `npm test`:
  `npx vitest` direto falha (falta o `--pool=forks` que o script usa).
- `npm run test:db`: testes das regras do banco numa empresa de teste ([tests/db/README.md](tests/db/README.md)).
  Rode só depois de um conjunto de melhorias e quando o Lucas pedir. Toda regra nova do banco ganha um teste novo
  na suíte, mesmo sem rodar na hora.

Depois de qualquer mudança: `npx tsc -b`, `npm run lint` e `npm test`. Toda regra de negócio nova ganha teste.

## Publicar sem quebrar o site

A Cloudflare publica o site direto da `main`. Código que chama função ou tabela nova do banco quebra a tela se
chegar antes da migração.

1. Migração nova? Avisar o Lucas para rodar no SQL Editor do Supabase e **esperar ele confirmar**.
2. Só então enviar o código (a credencial padrão do Windows é de outra conta; use a do `gh`):
   `git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin refactor/arquitetura refactor/arquitetura:main`
3. Atualizar o [docs/PROXIMOS-PASSOS.md](docs/PROXIMOS-PASSOS.md) (o que foi feito, o que falta testar, próxima migração).

Edge Function: `npx supabase functions deploy <nome> --project-ref ymhxyscxpfwhhvbonfgo --use-api`.

## Banco de dados (Supabase)

- Migrações em `supabase/migrations/NNN_nome.sql`, numeradas em sequência (a próxima está no PROXIMOS-PASSOS).
  Cada uma diz no topo o que faz e "Rode depois da NNN".
- Tabela nova precisa de `GRANT` para `authenticated`: este projeto não dá acesso sozinho.
- Função nova: `SECURITY DEFINER`, `SET search_path = public`, `REVOKE ... FROM PUBLIC, anon`, `GRANT` só para
  quem usa (função interna: sem `GRANT`), e `NOTIFY pgrst, 'reload schema'` no fim.
- Filtrar sempre por `organization_id` (empresa), nunca por `user_id`: a empresa tem vários usuários.
  Algumas funções antigas ainda filtram por `user_id`; ao mexer nelas, corrigir.
- Conferir permissão com `public.has_permission('<área>', '<ação>')` e mensagens de erro em português simples.
- **Nunca troque a `FISCAL_SECRET_KEY`**: os logins guardados dos provedores de nota param de abrir.

## Arquitetura

1. **Por features**: cada funcionalidade de negócio vive em `src/features/<feature>/`.
2. **Camadas**: cada arquivo tem um papel só e só conversa com a camada vizinha.
3. **Arquivos e funções pequenos**, cada um fazendo uma coisa.

```
src/
├── app/                 → App, providers, rotas (routes.tsx), "Voltar" das telas (page-parents.ts), menu (navigation.ts)
├── components/layout/   → estrutura da aplicação (Header, TopMenu no alto, menu do celular...)
├── components/ui/       → componentes visuais genéricos (Button, Modal...), sem regra de negócio
├── hooks/               → hooks genéricos, sem regra de negócio
├── lib/                 → clientes de bibliotecas (supabase, queryClient)
├── utils/               → funções puras genéricas (formatação, datas)
├── features/<feature>/
│   ├── components/      → pedaços de tela (subpasta quando um componente vira vários arquivos)
│   ├── hooks/           → <feature>.keys.ts (cache), .queries.ts (leituras), .mutations.ts (escritas), use<Nome>.ts
│   ├── services/        → regras de negócio (validações, cálculos, fluxos)
│   ├── repositories/    → acesso ao banco (único lugar com `supabase`) + <x>.mapper.ts (linha ⇄ modelo)
│   ├── <feature>.types.ts / .inputs.ts / .schema.ts (zod)
│   ├── <feature>.rules.ts      → regras puras de domínio (com teste)
│   ├── <feature>.constants.ts  → opções fixas (abas, rótulos)
│   └── <feature>.format.ts     → formatação de texto para a tela
└── pages/<area>/        → telas ligadas a rotas: só montam componentes
```

Fluxo: `Page → Component → Hook → Service → Repository → Supabase`

| Camada | Pode | Não pode |
|---|---|---|
| **Page** | montar layout, ler parâmetros da rota, usar hooks | ter regra de negócio ou chamar services |
| **Component** | exibir dados, controlar estado visual, disparar eventos | importar `supabase`, repositories ou services |
| **Hook** | chamar services, cuidar de cache, loading e invalidação | ter regra de negócio ou importar `supabase` |
| **Service** | validar, calcular, orquestrar repositories | importar React ou `supabase` |
| **Repository** | consultar e gravar no Supabase, mapear linhas | ter regra de negócio |

- Repository lança `Error` com mensagem em português quando a consulta falha.
- Usuário e empresa atuais: `@/features/auth/services/current-user.service` e
  `@/features/organization/services/organization.service`.
- Uma feature pode usar hooks, services, componentes e arquivos `.rules/.constants/.format/.types` de outra;
  nunca os repositories dela.
- Tela nova: registrar a rota em `src/app/routes.tsx` (com módulo e permissão) e o "Voltar" em `src/app/page-parents.ts`.
- Limites (o ESLint confere): arquivo 200 linhas, função `.ts` 60, componente `.tsx` 150, 4 parâmetros
  (acima disso, um objeto), complexidade 15, aninhamento 3. Passou do limite: dividir por seção, bloco ou assunto
  (componente por seção, hook `use<Nome>`, service por assunto, repository por tabela).

## Convenções

- Arquivos: `PascalCase.tsx` para componentes, `<feature>.<papel>.ts` para o resto.
- Imports absolutos com `@/`; sem imports relativos.
- Sem `any`: tipe as linhas do banco no repository (`interface CustomerRow`).
- Sem `index.ts` só para reexportar.
- Textos da interface e mensagens de erro em português.
