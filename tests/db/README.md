# Testes do banco (`npm run test:db`)

Testam as regras que vivem no Supabase, do jeito que as telas usam: estoque, dinheiro, kits,
devoluções, crédito do cliente, PDV e caixa, compras, contas a pagar, orçamentos, importação do Bling,
painel e **segurança entre empresas**.

Rodam no banco de verdade, mas numa empresa só de teste ("Empresa Teste"). O script confere a empresa
antes de começar e para se não for a de teste. Cada execução cria produtos e clientes novos com um
código no nome (ex.: "Shampoo wtnld1").

## Configurar (uma vez por computador)

Crie o arquivo `.env.test.local` na raiz do projeto (ele fica fora do Git):

```
E2E_EMAIL=<e-mail da conta de teste>
E2E_PASSWORD=<senha da conta de teste>
E2E_ORG_ID=<id da Empresa Teste>
```

## Quando rodar

- Depois de rodar uma migração nova no Supabase.
- Antes de enviar mudanças em funções do banco (estoque, financeiro, PDV, kits...).

Resultado: `OK`, `ATENÇÃO` (comportamento para conferir) ou `FALHOU`. O comando termina com erro se
algum teste falhar.

## Escrevendo um teste novo

Use `step("o que deve acontecer", async () => { ... })` dentro do grupo certo. Para regras que devem
recusar algo, use `fails(...)`. Crie produtos com `product(...)` para não depender de outros testes.
