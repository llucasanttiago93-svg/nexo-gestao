# Onde paramos (atualizado em 16/12/2026)

Este arquivo existe para continuar o trabalho em qualquer computador.
Quem for continuar (pessoa ou Claude): leia este arquivo e o [CLAUDE.md](../CLAUDE.md) primeiro.

## Continuar daqui (16/12/2026, fim da noite): caixa de outro dia

- PDV com o caixa aberto desde outro dia (passou da meia-noite): janela "Fechar e abrir um novo" ou "Manter o caixa
  aberto" (vale até o fim do dia; no seguinte pergunta de novo). A faixa do caixa fica amarela. Regra em
  `pos.session.rules.ts`. Abrir caixa: campo de troco pode ficar vazio.
- O mesmo aviso aparece no Novo pedido (`PosStaleSessionGuard`), com fechar e abrir o de hoje ali mesmo. "Manter aberto" vale para as duas telas.

## 16/12/2026, fim da noite: menu no alto da tela

- Computador e notebook (a partir de 1024px): o menu lateral saiu. O menu fica no alto, como no Bling
  (`src/components/layout/TopMenu.tsx`): Visão geral, Vendas, Cadastros, Estoque e compras e Financeiro abrem
  uma lista ao clicar. No nome do usuário (canto direito): Equipe, Configurações, Assinatura, Histórico,
  Erros do sistema e Sair.
- Celular e tablet: continuam o menu de gaveta e a barra de baixo.
- O cabeçalho perdeu o fundo embaçado (ele prendia as janelas e listas abertas dentro dele).

## 16/12/2026, fim da noite: PDV sem rolar a página

Sem migração nova (a próxima continua sendo a **059**).
- Do notebook para cima (1280px), o PDV ocupa a tela inteira e a página não rola. Rolam por dentro a aba da esquerda,
  os itens da venda e os pedidos em aberto, e o total na barra de baixo fica sempre à vista
  (`src/hooks/useFillViewportHeight.ts`). Abaixo de 1280px a página rola normalmente.
- Frete: um campo vazio (vazio = sem frete) e, ao lado, "Tipo de frete": Digitar o valor, Calcular pelos Correios ou Motoboy da loja.
- Desconto: botões R$ (já marcado) e % à vista.
- Parcela começa sem forma de pagamento ("Escolha a forma"). "Recebido em dinheiro" e troco só aparecem com parcela em dinheiro.
- Aba Cliente: os dados ficam escondidos até clicar em "Ver dados do cliente".

## 16/12/2026, noite: situação ao finalizar, parcelas e cliente

**058 rodada e código publicado.** Falta o Lucas testar no site.
- "Finalizar venda" abre a janela para escolher a situação: Concluído, Em processamento ou Enviado (com entrega já vem
  "Em processamento"). "Em aberto" e "Cancelado" não entram: para isso existem "Deixar em aberto" e "Limpar".
- Parcelas na ordem Forma de pagamento, Valor, Dias e Data; a observação ficou só a do pedido, no fim.
- Aba Cliente: "Editar cadastro" e "Trocar cliente" no cartão do cliente escolhido.
- Frete pelos Correios no PDV deu "Os Correios não aceitaram o acesso" (o login guardado foi recusado; no dia 15 a
  etiqueta funcionou). Não é o código: refazer em Configurações › Envio e etiquetas › "Testar e salvar de novo";
  se falhar, gerar um código de acesso novo no CWS dos Correios.
- Teste novo no `npm run test:db` (grupo "PDV: situação escolhida ao finalizar (058)"), não rodado.

Próxima migração depois da 058: **059**.

## 16/12/2026, fim do dia: PDV com preço no item, parcelas e frete

**057 rodada e código publicado.** Falta o Lucas testar no site (venda com desconto no item, parcelas com data
futura e fiado, frete pelos Correios com caixa digitada, editar cadastro do cliente, reabrir pedido em aberto).
- **Produto**: na ficha, quantidade, valor unitário e desconto (R$ ou %). Itens da venda: clicar no item abre a
  janela para mudar quantidade, valor e desconto, ou tirar da venda.
- **Barra de baixo**: só "Limpar" (pede confirmação) e "Deixar em aberto". "Finalizar venda" fica no fim da aba Pagamento.
- **Cliente**: sem "onde foi a venda" (PDV é loja física; pedido reaberto mantém o canal). "Alterar cadastro" abre
  uma janela rápida (documento, telefone, endereço com CEP).
- **Pagamento**: Frete (sem frete / frete com valor / Correios com a caixa escolhida ou medida na hora / motoboy
  próprio), Totais (desconto R$ ou %, dinheiro recebido e troco), Parcelas (Dias, Data, Valor, Forma, Observação,
  "Adicionar outra parcela"; valor em branco divide o que falta). Parcela de hoje entra paga; data futura ou fiado
  fica em aberto em Contas a receber.
- Pedido reaberto (no PDV ou em Pedidos › Editar) mantém o preço e o desconto combinados.
- 057: `order_items.discount`; em `orders` o tipo de frete, o serviço dos Correios e a caixa (peso e medidas);
  `finish_pos_sale` com `p_shipping_details` e parcelas com data e observação; `save_open_order` com
  `p_shipping_details`; devolução devolve o valor líquido do item. Nota fiscal já reparte o desconto do item.
- Testes novos no `npm run test:db` (grupo "PDV: preço e desconto no item, parcelas e frete (057)"), não rodados.
- Depois: formas de pagamento cadastráveis (Crédito Máquina 2x, Pix Inter...), etiqueta já preenchida com a caixa
  guardada no pedido, pedidos do site e marketplaces.


## 16/12/2026 (manhã): PDV passo a passo e pedido em aberto

Feito e publicado (16/12/2026; a 056 já rodou). **Falta o Lucas testar no site:**
- **PDV com 3 abas** (Produto Alt+Z, Cliente Alt+C, Pagamento Alt+B). Itens e total sempre à vista ao lado.
  Pagamento passo a passo: 1) entrega (retira na loja ou frete digitado/Correios), 2) clicar na forma de pagamento
  (só os campos dela aparecem; "Trocar" volta), desconto num link (F4). O botão principal anda um passo por vez.
- **Salvar em aberto** (pedido do WhatsApp): estoque sai na hora; lista "Pedidos em aberto" ao lado do PDV
  para reabrir, mudar tudo, salvar de novo ou finalizar (recebe no mesmo pedido).
- Tela do pedido em aberto: **Editar pedido** (`/orders/:id/edit`, mesmo formulário do Novo pedido) e **Abrir no PDV**.
- Venda com frete finalizada no PDV mostra "Agora, prepare o envio": nota fiscal (se precisar) e etiqueta.
- Migração **056** (`056_open_orders.sql`): `save_open_order` e `finish_pos_sale` com `p_order_id` e `p_sales_channel`.
  Só muda pedido em aberto/confirmado sem pagamento, sem nota emitida, sem etiqueta ativa e sem devolução.
  Ao mudar, os preços passam a ser os de hoje; parcelas da conta a receber são repartidas no novo total.
  Testes novos no `npm run test:db` (grupo "Pedido em aberto (056)"), ainda não rodados.

Os itens 2 a 6 da lista abaixo continuam valendo (declaração de conteúdo é o próximo).

## Fim do dia 15/12/2026

**Teste completo feito pelo Lucas na Liveno (15/12):** pedido → NF-e de teste (homologação, nº 1 série 777, autorizada)
→ etiqueta real dos Correios (AP910057239BR, PAC) → PDF da etiqueta → etiqueta cancelada. Tudo funcionou.
O Lucas testa sozinho no site: não rodar teste ao vivo nem reativar contas de teste sem ele pedir.

Corrigido no caminho: listas e somas paravam em 1.000 registros (`src/lib/fetch-all.ts`); clientes do Bling sem código
IBGE da cidade (1.591 preenchidos pela lista do IBGE; a nota agora busca pelo CEP quando falta); "salvar" sem mudança;
"Voltar para ..." em todas as telas de dentro (`src/app/page-parents.ts`); calcular frete no Novo pedido e no PDV (055).

**Próximos, pedidos pelo Lucas (nesta ordem):**
1. **Consultar produto no Novo pedido** (hoje só existe no PDV): o que uma tela de venda tem, a outra também precisa.
2. **Imprimir a declaração de conteúdo** junto da etiqueta quando o pedido não tem NF-e de produção. O PDF da etiqueta
   (`rotulo/assincrono/pdf`) sai só com a etiqueta, e o aviso `LabelDocumentNotice` diz errado que "os Correios imprimem junto".
3. **Guardar no pedido o serviço escolhido no "Calcular frete"** (PAC/SEDEX), para a etiqueta já vir com ele marcado.
4. Conferir o preço: no teste SP→SP o SEDEX saiu mais barato que o PAC (R$ 9,94/6 dias x R$ 15,45/10 dias). Códigos
   03220/03298 estão certos e o valor vem dos Correios; comparar com a cotação do Bling.
5. Ainda não testados pelo Lucas: "Calcular frete" no Novo pedido e no PDV (venda com frete fica "Processando").
6. Rodar `npm run test:db` quando o Lucas pedir (ganhou os testes do frete no PDV).

**Jeito de trabalhar que o Lucas pediu:** toda tela com lógica de começo, meio, fim e recomeço (nada de botão que
"salva" sem mudança ou confirmação falsa; sempre ter Voltar); prever o que falta antes de dizer que está pronto
(conferir também os dados reais, ex.: clientes importados, e não só a configuração); respostas em português simples.

## Envio e etiqueta do pedido (15/12/2026): 053 rodada e função publicada

Feito no código; **ainda não testado com o contrato dos Correios**.

**054 rodada (15/12/2026)** (`054_shipping_boxes.sql`): caixas de envio cadastradas (Configurações › Envio e etiquetas ›
Suas caixas). Na etiqueta, o Nexo sugere a menor caixa onde os produtos cabem e soma o peso da caixa vazia.
**055 rodada (15/12/2026)** (`055_pos_shipping.sql`): PDV com frete (`finish_pos_sale` ganhou `p_shipping`; venda com
frete fica "Processando"). Novo pedido e PDV têm "Calcular frete (Correios)" (ação `quote-zip` da função `shipping`,
publicada). Próxima migração: **056**.

1. ~~Rodar a migração **053**~~ feito (15/12/2026).
2. ~~Publicar a Edge Function nova~~ feito (15/12/2026, versão 2). Para publicar de novo:
   `npx supabase functions deploy shipping --project-ref ymhxyscxpfwhhvbonfgo --use-api`
   (usa a mesma `FISCAL_SECRET_KEY` da nota para cifrar o código de acesso dos Correios; não precisa de secret novo).
3. O Lucas gera o **código de acesso à API** em cws.correios.com.br (login do Meu Correios) e confere se o
   contrato tem liberadas as APIs de **pré-postagem, preço, prazo e rastro** (senão, pedir ao consultor dos Correios).
4. No Nexo: Configurações › Envio e etiquetas › usuário + código de acesso + cartão de postagem.
   Testar primeiro com "ambiente de teste" marcado; conferir os códigos dos serviços (PAC/SEDEX) do contrato.
5. Testar num pedido: Gerar etiqueta (cotar preço/prazo, gerar), Imprimir etiqueta (PDF 10x15 na térmica),
   Atualizar rastreio, Cancelar etiqueta. Também: Informar rastreio (Jadlog) e Imprimir etiqueta de endereço.

Nota fiscal x etiqueta: com NF-e autorizada **de produção** no pedido, a etiqueta vai com a chave da nota;
sem nota, vai com declaração de conteúdo. Empresa que não é MEI vê um aviso para emitir a nota antes
(ordem certa: emitir a nota → gerar a etiqueta). A `shipping` precisa de `verify_jwt = false` (está no `config.toml`).

O que pode precisar de ajuste no primeiro teste (a API dos Correios não foi testada daqui):
- Nomes dos campos da pré-postagem e do rótulo em `supabase/functions/shipping/correios/`.
- Formato 10x15 do PDF (`LINEAR_100_150`); se o contrato recusar, a função cai no formato padrão (A4).
- Valor declarado (seguro) e aviso de recebimento ainda não são enviados.
- Melhor Envio: a estrutura está pronta (`provider.types.ts` / `providers.ts`), falta o provedor.

## Continuar daqui (anotado em 14/12/2026, noite)

Tudo até aqui está no GitHub (`main`) e as migrações até a **052** já rodaram. A 053 (envio) também já rodou.

**Começar o dia (computador do serviço):**
1. `git pull` (ou `git clone` se for a primeira vez), `npm install`.
2. Criar o `.env` (URL e chave pública do Supabase) e, para os testes do banco, o `.env.test.local`
   (login da conta de teste; ver [tests/db/README.md](../tests/db/README.md)). Os dois ficam fora do Git.
3. Login no `gh` (para enviar ao GitHub) e `npx supabase login` (só se for publicar Edge Function).

**1. Conferir no site o que foi publicado ontem (o Lucas faz, manda print do que estiver estranho):**
- Importar o backup do Bling de novo: devem entrar 1.041 notas antigas (Notas fiscais) e 16 compras das
  notas dos fornecedores. Produtos novos dessas notas entram **inativos**: revisar em Produtos › filtro Inativos.
- Pedidos: abre nos "Em aberto" dos últimos 30 dias, com abas (Em aberto, Enviados, Concluídos...),
  linha inteira clicável, atalhos Enviado / Concluir / WhatsApp.
- O backup do Bling não traz a situação da venda: na importação, escolher "vendas a partir do dia X entram
  como Em aberto" (vem com hoje). Importar de novo corrige as vendas que já entraram como concluídas.
- Clientes e fornecedores: linha clicável + WhatsApp; Produtos abre nos ativos; Notas e Compras com busca e
  filtro de data; Orçamentos saiu do sistema (orçamento = pedido em aberto).
- Botões e links: a regra de estilo global foi corrigida; conferir se algum botão ficou pequeno ou com cor errada.

**2. Próxima rodada da revisão geral (Claude faz, sem economizar):**
- Telas de cadastro e detalhe: produto, novo pedido, detalhes do pedido, cliente.
- PDV (frente de caixa) e Financeiro por dentro (abas, formulários, detalhes das contas).
- Sempre: Bling como referência (filtros, colunas, ações), título + uma frase + "Saiba mais" discreto só se
  precisar, responsivo de 320px até monitor grande (ver as regras no CLAUDE.md).
- Usar o seletor de período (`PeriodPicker`) nas listas que ainda não têm (contas a receber/pagar, estoque).

**3. Funções que faltam:**
- Botão "Lançar saldo de hoje" em cada caixa/banco (o painel mostra saldo zero das contas do Bling).
- Taxas por maquininha/parcelas (Pix Inter x Pix MP, crédito 2x...) e lançar a taxa no caixa (hoje é só estimativa na DRE).
- Montar os kits: 68 produtos KIT do Bling precisam dizer quais itens vão dentro (tela do produto › Kit).

**4. Depende do Lucas:**
- Nota fiscal de teste: chave sandbox da DotCompany, certificado A1 e inscrição estadual (passo a passo abaixo).
- Perguntar ao suporte da DotCompany se aceitam o intermediador (`infIntermed`) na NF-e de marketplace.
- Marketplaces: app do Mercado Livre (App ID e Secret), cadastro de parceiro na Shopee e no TikTok Shop,
  se usam Full, e se o SKU dos anúncios é igual ao código no Nexo (seção "Marketplaces" abaixo).

**5. Testes do banco (`npm run test:db`):** rodar só no fim de uma leva de mudanças. Na última rodada
passaram 30 de 31 (a que faltava era a cobrança em 3x, corrigida pela 051). Os testes da 052 foram
escritos e ainda não rodaram.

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
  052 rodada: notas antigas do Bling em "Notas fiscais" (só consulta, com XML) e notas de fornecedores
    viram compras. Depois dela, importar o backup de novo.
  053 rodada (envio do pedido); 054 rodada (caixas de envio). A próxima migração nova deve ser a **055**.
- DotCompany já conectada no Nexo com a chave de teste (14/12/2026).
- Este projeto do Supabase **não dá acesso automático** às tabelas novas: toda tabela nova precisa de
  `GRANT` para `authenticated`. Para o `service_role` (Edge Functions), a 034 já deixa o acesso automático.
- Edge Functions publicadas: `fiscal-documents` (nota fiscal) e `invite-organization-user` (convites). E `shipping` (envio pelos Correios).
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
- Busca de pedido acha pelo número do Bling (a lista mostra só o número do Nexo).
- Resolvido: vendas sem cliente (046), situação das vendas canceladas (049), os 5 pedidos em aberto foram
  mudados à mão para "Em aberto", notas antigas e compras dos fornecedores (052).
- **Pendente:**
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
