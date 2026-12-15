# Onde paramos (atualizado em 14/12/2026)

Este arquivo existe para continuar o trabalho em qualquer computador.
Quem for continuar (pessoa ou Claude): leia este arquivo e o [CLAUDE.md](../CLAUDE.md) primeiro.

## Situação atual

- Código: branch `refactor/arquitetura`, já enviada também para a `main`. A Cloudflare publica o site a partir da `main`.
- Banco (Supabase, projeto `ymhxyscxpfwhhvbonfgo`): **todas as migrações até a 034 já foram rodadas**
  (a 034 dá acesso às tabelas para as Edge Functions). **todas até a 035 já rodaram** (a 035: categorias de produto, leitura de planos).
  **Todas até a 044 já rodaram (14/12/2026).** O que cada uma fez:
  - 036: caixa do PDV, pagamento dividido, fiado no PDV, estorno ao cancelar venda paga.
  - 037: devoluções de pedido (troca/devolução com estorno e volta ao estoque).
  - 038: reajustar preços de vários produtos de uma vez.
  - 039: limite de fiado no cadastro do cliente. **Sem ela, salvar cliente dá erro.**
  - 040: marca de "estoque baixo" para filtrar a lista de produtos.
  - 041: lançar a cobrança do pedido no financeiro (à vista ou parcelada).
  - 042: crédito do cliente (saldo a favor), receber o fiado de uma vez, pagar com o saldo no PDV.
    A 037 usa a tabela da 042 (devolução que vira crédito): por isso rode **todas**, na ordem.
  - 043: tela Estoque (resumo, valor do estoque, entrada avulsa, perda e uso interno).
  - 044: importar do Bling (Configurações › Trazer dados do Bling).
  - 045: correções da importação do Bling (código de barras repetido) e leitura da assinatura.
  **046, 047 e 048 já rodaram (14/12/2026).**
  - 046: importação do Bling cria o cliente da venda que não estava nos contatos (e liga as vendas já
    importadas sem cliente: é só importar o backup de novo) e acerta a numeração da NF-e pelo nfe.zip.
  - 047: canal de venda no pedido, taxas das formas de pagamento, marca, peso e medidas do produto.
  - 048: kits (estoque calculado pelos itens; vender/cancelar/devolver kit mexe nos itens).
  049 rodada: situação das vendas do Bling (cancelada quando todas as contas foram canceladas;
    o backup não traz a situação) e venda importada não devolve estoque nem estorna caixa ao mudar de situação.
  050 rodada: painel novo (saldos, a receber/a pagar da semana, pedidos para enviar, lucro bruto,
    meta do mês, canais, mais vendidos, clientes sumidos, aniversariantes), estoque baixo só do que importa,
    data de nascimento do cliente e data de cadastro certa dos clientes do Bling. Depois dela, importar o
    backup de novo traz "Cliente desde" e a data de nascimento.
  051 rodada: cobrança do pedido parcela de verdade (antes ficava sempre em 1 parcela).
  **052 pendente**: notas antigas do Bling em "Notas fiscais" (só consulta, com XML) e notas de fornecedores
    viram compras. Depois dela, importar o backup de novo.
  A próxima migração nova deve ser a **053**.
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

## Feito em 14/12/2026 (noite), falta testar no site
- Importar o backup do Bling de novo (depois da 046 e 047): liga as 169 vendas sem cliente, preenche
  marca/peso/medidas e ajusta a próxima NF-e para a nº 1049 (série 1), a seguinte à última do Bling.
- Nota de marketplace pela Dotcompany fica **bloqueada** com aviso: a documentação pública dela não mostra
  o campo do intermediador (infIntermed). Perguntar ao suporte (WhatsApp no site) se aceita e qual o nome
  do campo; se não aceitar, usar a Dados Jah só com **outra série** (para não repetir número).
- Financeiro › Taxas de pagamento: cadastrar % e valor fixo de cada forma. A DRE desconta como estimativa.
  Ainda não lança a taxa no caixa nem separa por maquininha/parcelas (Pix Inter x Pix MP etc.).
- Pedido novo pergunta "Onde foi a venda?" (PDV entra como Loja física). Relatórios: "Vendas por canal".
  Vendas antigas do Bling ficam "Não informado".
- Kits: cadastrar em cada produto KIT (tela do produto › Kit) quais itens vão dentro (68 produtos no Bling).

## Marketplaces (próximo passo, depende do Lucas)
Ordem: Mercado Livre → Shopee → TikTok Shop. Fases por marketplace: 1) pedidos entram sozinhos;
2) estoque sai sozinho; 3) nota e etiqueta; 4) anúncios (por último).
Antes de programar, precisa de:
- Mercado Livre: criar o app em developers.mercadolivre.com.br (gera App ID e Secret Key; URL de retorno
  = endereço do Nexo + /settings/marketplaces/callback).
- Shopee Open Platform e TikTok Shop Partner Center: pedir cadastro de parceiro (demora para aprovar).
- Saber se usam Mercado Envios Full / Shopee Full (estoque no galpão deles muda a fase 2).
- Ligação produto ↔ anúncio pelo SKU: conferir se o SKU do anúncio é igual ao código no Nexo.

## Importação do Bling (14/12/2026)

- Dados do Bling importados na empresa **Liveno** (login atual do Lucas): 264 produtos, 1.953 clientes,
  19 fornecedores, 7.774 vendas, 31 fiados (R$ 6.036,36), 373 contas a pagar, 26 compras.
- Busca de pedido agora acha pelo número do Bling, e a lista mostra "Bling nº X".
- **Pendente:**
  - 169 vendas importadas ficaram sem cliente (comprador não estava nos contatos). Plano: migração 046
    em que `bling_import_orders` cria o cliente com nome/telefone/endereço da venda e liga também as
    vendas já importadas sem cliente; depois rodar a importação de novo (o resto é pulado).
  - A planilha de vendas do Bling não traz a situação. Com a 049, importar de novo marca como "Cancelado"
    os 4 pedidos com todas as contas canceladas. Os "Em aberto" do Bling (8001, 8003, 8004, 8006, 8007)
    precisam ser mudados à mão para "Pendente".
  - O script de limpeza apagou os dados de teste da empresa "Nexo Gestão", que é de **outro login**
    (criado em 30/09). Perguntar ao Lucas se esse login é dele.
  - Lançar o saldo de hoje de cada caixa/banco (não existe botão ainda).

## O que entrou recentemente (para testar no site)

**14/12/2026, terceira leva (precisa das migrações 036 a 043):**
- **Crédito do cliente (saldo a favor)**: cliente que deve R$ 50 e paga R$ 70 fica com R$ 20 de crédito.
  Na tela do cliente, card "Crédito e fiado": receber (abate o fiado da conta mais antiga para a mais nova;
  o que sobra vira crédito), usar o saldo numa conta aberta e dar crédito à mão. Em "Quem está devendo",
  botão "Receber" em cada cliente. No PDV, forma "Saldo do cliente" (Alt+6). Devolução pode virar crédito.
  Cancelar uma venda paga com saldo devolve o saldo ao cliente.
- **Contas a receber e a pagar**: "Vencido" pela data (antes só quando alguém marcava), filtro de
  vencidas de verdade, filtro por data de vencimento (antes era ignorado) e busca pelo nome do cliente.
- **Importar clientes e produtos**: depois de carregar a planilha, marque ou desmarque as linhas que entram
  (com busca e "marcar/desmarcar os mostrados").
- **Tela Estoque** (menu Estoque e compras): unidades, valor pelo custo e pela venda, zerados e no mínimo;
  histórico de entradas e saídas de todos os produtos (filtro por produto, tipo e período);
  botão "Lançar entrada ou saída" (entrada avulsa, perda ou avaria, uso interno) que nunca deixa o estoque negativo.

**14/12/2026, segunda leva (precisa das migrações 036 a 041):**
- **Busca rápida (Ctrl+K)** no topo de todas as telas: acha produto, cliente, pedido (número ou nome) e telas do menu.
- **Cobrança do pedido** (tela do pedido, card "Cobrança"): lança no financeiro à vista ou em até 12x
  (a cada 30, 15 ou 7 dias), mostra as parcelas antes e recebe cada uma ali mesmo. O "pago" do pedido acompanha.
  Antes, pedido feito em "Novo pedido" não ia para o financeiro.
- **Fiado no PDV** (Alt+5): precisa de cliente, escolhe a data de pagamento e respeita o **limite de fiado**
  do cliente (campo novo no cadastro). O PDV mostra quanto ele já deve e quanto ainda pode comprar fiado.
- **Cadastro rápido de cliente** no PDV ("+ Novo cliente").
- **Devoluções** na tela do pedido: escolhe os itens, volta ao estoque e devolve o dinheiro (ou vira crédito).
  Relatórios e DRE descontam as devoluções.
- **Repetir pedido** (tela do pedido): abre um pedido novo com o mesmo cliente e produtos, preço e estoque de hoje.
- **Imprimir pedido** (A4) e mandar no **WhatsApp**.
- **Pedidos**: filtro por período (hoje, 7 dias, mês...) e busca pelo nome do cliente.
- **Produtos**: reajustar preços em massa (% por categoria, arredondar em ,90), etiquetas com código de barras,
  importar/exportar planilha, duplicar produto, margem de lucro no cadastro, filtro de estoque baixo/zerado.
- **Clientes**: importar/exportar planilha (contatos do Bling).
- **Compras**: entrada pelo XML da nota do fornecedor (cadastra o que falta). Compras do fornecedor na tela dele.
- **Financeiro**: conta a pagar repetida (mensal) ou parcelada, "Quem está devendo" com lembrete no WhatsApp,
  categorias de entradas e saídas (criar, renomear, remover) na Visão geral.
- **DRE**: despesas pagas no período, separadas por categoria, sem contar duas vezes as compras de mercadoria.
- **Painel**: faixa "Hoje" (vendas de hoje e de ontem), avisos (contas vencendo, caixa aberto há muito tempo),
  e a comparação do mês agora é com o mesmo período do mês passado.

**14/12/2026 (precisa da migração 036):**
- **PDV (frente de caixa)**: abrir caixa com troco inicial, retirada (sangria), reforço de troco e fechar
  conferindo o dinheiro da gaveta. Pagamento dividido em várias formas, troco, desconto em R$ ou %.
  Atalhos: F2 busca, F4 desconto, Alt+1 a 4 forma de pagamento, F9 finaliza, Esc limpa a busca.
  "3*código" lança 3 unidades. Recibo para impressora térmica de 80 mm.
- **Caixas fechados** (menu Vendas): cada caixa com vendas por forma, retiradas e se o dinheiro bateu.
- **Cancelar venda paga** agora estorna o financeiro (saída na conta, conta a receber "Estornado").
  Reativar reabre a cobrança. A tela pede confirmação explicando isso.
- **Menu** reorganizado: Vendas, Cadastros, Estoque e compras, Financeiro. Categorias e Contagem de estoque no menu.
- **Nota fiscal** de venda dividida sai com uma forma de pagamento por linha.
- **Relatório por forma de pagamento** separa as partes da venda dividida.


- Nota fiscal completa: emissão, cancelamento, carta de correção, cupom (NFC-e) no PDV, PDF/XML, fechamento do mês.
- Orçamentos foram retirados (14/12/2026): orçamento é um pedido em aberto. A tabela quotes continua no banco, sem uso.
- Contagem de estoque com leitor de código de barras (Produtos › Contar estoque).
- Conferir extrato do banco (OFX) no Financeiro.
- Cobrar por PIX (QR Code + copia e cola) no PDV, pedido e parcelas. A chave PIX fica no Perfil da empresa.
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
