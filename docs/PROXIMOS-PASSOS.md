# Onde paramos (atualizado em 11/12/2026)

Este arquivo existe para continuar o trabalho em qualquer computador.
Quem for continuar (pessoa ou Claude): leia este arquivo e o [CLAUDE.md](../CLAUDE.md) primeiro.

## Situação atual

- Código: branch `refactor/arquitetura`, já enviada também para a `main`. A Cloudflare publica o site a partir da `main`.
- Banco (Supabase, projeto `ymhxyscxpfwhhvbonfgo`): **todas as migrações até a 034 já foram rodadas**
  (a 034 dá acesso às tabelas para as Edge Functions). **todas até a 035 já rodaram** (a 035: categorias de produto, leitura de planos).
  A próxima migração nova deve ser a **036**.
- DotCompany já conectada no Nexo com a chave de teste (14/12/2026).
- Este projeto do Supabase **não dá acesso automático** às tabelas novas: toda tabela nova precisa de
  `GRANT` para `authenticated`. Para o `service_role` (Edge Functions), a 034 já deixa o acesso automático.
- Edge Functions publicadas: `fiscal-documents` (nota fiscal) e `invite-organization-user` (convites).
- Secrets já criados no Supabase: `FISCAL_SECRET_KEY` e `SITE_URL`.
  **Nunca troque a `FISCAL_SECRET_KEY`**: os logins guardados dos provedores de nota param de abrir.
- Conta na DotCompany (provedor de nota) criada como "Somente via API", com R$ 2,00 de bônus.

## Próximo passo: primeiro teste de nota fiscal (homologação)

1. No painel da DotCompany (app.dotcompany.com.br/api-dev/keys), criar a chave **sandbox** (`dc_test_...`)
   com os escopos `nfe:emit` e `nfce:emit`. A chave aparece uma vez só: guardar num lugar seguro.
2. No Nexo, em **Configurações › Perfil da empresa**: CNPJ e endereço completo (pelo CEP).
3. Em **Notas fiscais › Configurar nota fiscal**, bloco Empresa: regime (**MEI** para o teste com o CNPJ do Lucas),
   razão social, inscrição estadual. Ambiente **Teste**. Salvar.
4. Colar a chave da DotCompany e clicar em **Conectar**.
5. Enviar o certificado digital A1 (.pfx) e a senha.
6. Emitir uma nota de teste a partir de um pedido. Na DotCompany, a série de teste é a 777.

Dúvidas em aberto antes de usar de verdade:
- O Lucas (MEI) tem inscrição estadual e certificado A1? Sem os dois, o teste real não sai.
  Alternativa: a DotCompany tem um "modo simulado" (cabeçalho `X-Sandbox-Mode: simulado`), que testa sem certificado.
  O Nexo ainda **não** tem essa opção.
- As notas de verdade serão da empresa da cunhada (regime maior que MEI): usar o certificado dela.
- A API de NF-e da DotCompany **não tem o campo de intermediador** (`infIntermed`), exigido em vendas por marketplace.
  Perguntar ao suporte da DotCompany. A Dados Jah (provedor reserva) envia esse campo.

## O que entrou recentemente (para testar no site)

- Nota fiscal completa: emissão, cancelamento, carta de correção, cupom (NFC-e) no PDV, PDF/XML, fechamento do mês.
- Orçamentos (criar, aprovar, mandar no WhatsApp, imprimir, transformar em pedido).
- Contagem de estoque com leitor de código de barras (Produtos › Contar estoque).
- Conferir extrato do banco (OFX) no Financeiro.
- Cobrar por PIX (QR Code + copia e cola) no PDV, pedido, orçamento e parcelas. A chave PIX fica no Perfil da empresa.
- O que comprar (Compras), pelas vendas dos últimos dias.
- Histórico do cliente (na tela do cliente).

Nada disso foi testado ainda no site funcionando.

## Ideias para depois

- Modo simulado da DotCompany (testar nota sem certificado).
- Inutilização de numeração e nota de devolução (pedir orientação ao contador sobre os impostos).
- Marketplaces (Mercado Livre, Shopee...) e Melhor Envio.
- Cobrança recorrente da assinatura (falta escolher o provedor de pagamento).

## Comandos úteis

- Verificar: `npx tsc -b`, `npm run lint`, `npm test`, `npm run build`.
- Enviar para o GitHub (a credencial padrão do Windows é de outra conta; usar a do `gh`):
  `git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin refactor/arquitetura refactor/arquitetura:main`
- Publicar a função de nota: `npx supabase functions deploy fiscal-documents --project-ref ymhxyscxpfwhhvbonfgo --use-api`
- Conferir o banco: rodar `supabase/audit/verificacao_banco.sql` no SQL Editor do Supabase.

Em outro computador: `git clone`, `npm install`, e fazer login no `gh` e no `npx supabase login`.
