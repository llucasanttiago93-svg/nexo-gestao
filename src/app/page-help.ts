/**
 * "Como funciona esta tela": explicação curta de cada página, pelo caminho da rota.
 * Regra: frases curtas, linguagem do dia a dia, dizer o período dos números e o que fazer a seguir.
 * Toda tela nova ganha uma entrada aqui.
 */
export const PAGE_HELP: Record<string, string[]> = {
  "/dashboard": [
    "O resumo do seu negócio, sem precisar escolher datas.",
    "\"Hoje\" mostra as vendas de hoje. Saldo, pedidos para enviar e estoque baixo mostram como está agora. A receber e a pagar olham os próximos 7 dias (e o que já venceu). Lucro, meta, canais e mais vendidos são deste mês, do dia 1 até hoje.",
    "As setas de + e − comparam com o mesmo período do mês passado (ex.: dia 1 a 14 deste mês contra dia 1 a 14 do mês passado). Para escolher outro período, use Relatórios.",
  ],
  "/pos": [
    "Frente de caixa: para vender no balcão, rápido.",
    "Abra o caixa com o troco do dia, busque os produtos (ou use o leitor de código de barras), escolha a forma de pagamento e finalize. No fim do dia, feche o caixa conferindo o dinheiro da gaveta.",
    "Atalhos: F2 busca, F4 desconto, F9 finaliza. \"3*código\" lança 3 unidades.",
  ],
  "/pos/sessions": [
    "Cada caixa já fechado, com quanto vendeu em cada forma de pagamento, as retiradas e se o dinheiro da gaveta bateu.",
  ],
  "/orders": [
    "Todas as vendas: as do PDV, as feitas em \"Novo pedido\" e as que vieram do Bling (com o número do Bling embaixo).",
    "\"Pedido\" é a situação da venda (pendente, enviado, concluído...). \"Pagamento\" diz se já foi pago. Use os filtros para achar, por exemplo, os pendentes ou os não pagos.",
  ],
  "/orders/new": [
    "Venda com entrega, por WhatsApp ou para cliente que paga depois.",
    "Escolha o cliente, os produtos, a forma de pagamento e onde a venda aconteceu (loja, WhatsApp, Shopee...). O estoque baixa quando o pedido é criado. Para cobrar, use o card \"Cobrança\" na tela do pedido.",
  ],
  "/orders/:id": [
    "Tudo sobre um pedido: itens, valores, situação, cobrança, nota fiscal e devoluções.",
    "Mudar para \"Cancelado\" devolve os produtos ao estoque e estorna o que foi pago. Vendas antigas do Bling são só histórico: cancelar não mexe no estoque nem no caixa.",
  ],
  "/quotes": ["Orçamentos enviados aos clientes. Quando o cliente aprovar, transforme em pedido com um clique."],
  "/quotes/new": ["Monte o orçamento com cliente, produtos e validade. Ele não baixa estoque até virar pedido."],
  "/quotes/:id": ["Envie pelo WhatsApp, imprima, marque como aprovado ou recusado, ou transforme em pedido."],
  "/invoices": [
    "Notas fiscais emitidas pelo Nexo (NF-e e cupom fiscal NFC-e), com a situação de cada uma.",
    "Para emitir, abra o pedido e use \"Emitir nota\". A primeira vez, configure em \"Configurar nota fiscal\".",
  ],
  "/invoices/settings": [
    "Passo a passo para deixar a nota fiscal pronta: dados da empresa, regime de impostos, certificado digital e numeração.",
    "Comece no ambiente \"Teste\": as notas de teste não valem e não gastam a numeração de verdade.",
  ],
  "/invoices/closing": ["Junta as notas do mês num arquivo .zip com os XMLs e uma planilha, para mandar ao contador."],
  "/invoices/:id": ["Situação da nota, PDF e XML, carta de correção e cancelamento (até 24 horas depois de autorizada)."],
  "/customers": [
    "Todos os seus clientes. Clique em um para ver o histórico de compras, o fiado e o crédito.",
    "Dá para importar e exportar por planilha nos botões do topo.",
  ],
  "/customers/new": ["Só o nome é obrigatório. CPF e endereço completos só são necessários para emitir nota fiscal."],
  "/customers/:id/edit": [
    "Dados do cliente, histórico de compras, fiado e crédito.",
    "\"Limite de fiado\" é quanto ele pode ficar devendo. A data de nascimento faz ele aparecer nos aniversariantes do painel.",
  ],
  "/customers/import": ["Envie uma planilha (por exemplo, os contatos exportados do Bling), confira as linhas e escolha quais entram."],
  "/products": [
    "Seus produtos com preço, estoque e categoria. Use os filtros para ver os que estão com estoque baixo ou zerado.",
    "Pelos botões do topo dá para importar ou exportar planilha, imprimir etiquetas e reajustar preços de vários de uma vez.",
  ],
  "/products/new": [
    "Nome e preço são o mínimo. O custo serve para o Nexo mostrar o lucro e a margem.",
    "Peso e medidas servem para calcular frete. Os dados fiscais (NCM...) só são necessários para emitir nota.",
  ],
  "/products/:id/edit": [
    "Edite o produto. O estoque não muda por aqui: use \"Ajustar estoque\" (fica registrado no histórico).",
    "Se o produto é um kit, diga quais itens vão dentro: ao vender o kit, o estoque dos itens baixa sozinho.",
  ],
  "/products/categories": ["Organize os produtos em categorias e subcategorias. Elas aparecem nos filtros e nos relatórios."],
  "/products/import": ["Envie uma planilha de produtos (compatível com a do Bling), confira e escolha quais linhas entram."],
  "/products/labels": ["Escolha os produtos e quantas etiquetas de cada; o Nexo monta as etiquetas com preço e código de barras para imprimir."],
  "/products/stock-count": [
    "Contagem de estoque (inventário): bipe ou digite o que tem na prateleira.",
    "No fim, o Nexo ajusta o estoque para o que foi contado e registra a diferença no histórico.",
  ],
  "/inventory": [
    "Resumo do estoque agora: quantas unidades, quanto vale pelo custo e pela venda, o que está zerado.",
    "O histórico mostra cada entrada e saída. Use \"Lançar entrada ou saída\" para perda, uso interno ou mercadoria que chegou sem compra.",
  ],
  "/purchases": ["Compras de mercadoria. Ao registrar uma compra, o estoque sobe e a conta a pagar é criada."],
  "/purchases/new": ["Lance a compra à mão ou envie o XML da nota do fornecedor: o Nexo preenche os itens e cadastra o que faltar."],
  "/purchases/:id": ["Itens, valores e a conta a pagar desta compra."],
  "/purchases/reorder": [
    "Sugestão do que comprar, pelas vendas dos últimos dias e pelo estoque de hoje.",
    "Marque os produtos e abra uma compra já preenchida.",
  ],
  "/suppliers": ["Seus fornecedores. Na tela de cada um aparecem as compras feitas com ele."],
  "/suppliers/new": ["Só o nome é obrigatório."],
  "/suppliers/:id/edit": ["Dados do fornecedor e as compras feitas com ele."],
  "/finance": [
    "Caixas e bancos, contas a receber, contas a pagar e lançamentos.",
    "O saldo de cada conta muda quando você recebe ou paga algo pelo Nexo. Contas vindas do Bling começam com saldo zero: acerte o saldo de hoje de cada uma.",
  ],
  "/finance/debtors": ["Clientes com fiado ou parcelas em aberto, do mais atrasado para o menos. Mande lembrete pelo WhatsApp ou receba ali mesmo."],
  "/finance/payment-fees": [
    "Quanto a maquininha, o banco ou o marketplace cobram em cada forma de pagamento.",
    "O Nexo usa essas taxas para mostrar o lucro de verdade no painel e na DRE (é uma estimativa: ainda não lança a taxa no caixa).",
  ],
  "/finance/reconciliation": ["Envie o extrato do banco (arquivo OFX) e o Nexo mostra o que está no banco mas falta lançar no caixa."],
  "/reports": [
    "Aqui você escolhe o período (hoje, 7 dias, este mês, mês passado...).",
    "Faturamento, produtos e clientes que mais compram, formas de pagamento, vendas por canal e o resultado do período (DRE: quanto sobrou depois de custos, taxas e despesas).",
  ],
  "/users": ["Quem usa o sistema e o que cada um pode fazer. Convide pelo e-mail e escolha o papel de cada pessoa."],
  "/activity": ["Quem fez o quê e quando: cadastros, alterações e exclusões."],
  "/system-errors": ["Erros que aconteceram no sistema, para o responsável resolver. Você não precisa fazer nada aqui."],
  "/settings": ["Dados da empresa (aparecem nos recibos e nas notas), preferências e importação de dados."],
  "/settings/import-bling": [
    "Traz do backup do Bling: produtos, clientes, fornecedores, vendas antigas, fiado, contas a pagar e compras.",
    "Pode importar de novo quando quiser: o que já entrou não se repete, e o que faltava é completado.",
  ],
  "/subscription": ["Seu plano, o que ele inclui e quanto você já usou de cada limite."],
};
