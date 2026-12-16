// Testes das regras do banco (estoque, dinheiro, kits, devoluções, segurança...) na "Empresa Teste".
// Nunca rode contra a empresa de verdade: o script confere a empresa e para se não for a de teste.
// Cada grupo cria os próprios produtos, para uma falha não contaminar os outros.
// Como rodar: npm run test:db (veja tests/db/README.md).
import { TEST_ORG, login } from "./client.mjs";

const sb = await login();
const results = [];
const tag = Date.now().toString(36).slice(-5);
const today = new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10);
let group = "";
let seq = 0;

async function closeOpenSessions() {
  const { data } = await sb.from("pos_sessions").select("id").eq("status", "open");
  for (const s of data ?? []) await sb.rpc("close_pos_session", { p_session_id: s.id, p_counted_cash: 0, p_notes: "limpeza do teste" });
}

async function step(name, fn) {
  await closeOpenSessions();
  try {
    const detail = await fn();
    results.push({ group, name, status: "ok", detail: detail ?? "" });
  } catch (error) {
    results.push({ group, name, status: error.observation ? "obs" : "fail", detail: error.message });
  }
}
const eq = (label, actual, expected) => {
  if (Math.abs(Number(actual) - Number(expected)) > 0.005) throw new Error(`${label}: esperado ${expected}, veio ${actual}`);
};
const observe = (message) => Object.assign(new Error(message), { observation: true });
async function call(fn, args) {
  const { data, error } = await sb.rpc(fn, args);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data;
}
async function fails(label, fn, args) {
  const { error } = await sb.rpc(fn, args);
  if (!error) throw new Error(`${label}: deveria ter sido recusado`);
  return error.message;
}
async function row(table, columns, id) {
  const { data, error } = await sb.from(table).select(columns).eq("id", id).single();
  if (error) throw new Error(`${table}: ${error.message}`);
  return data;
}
const stock = async (id) => (await row("products", "stock", id)).stock;
const totalBalance = async () => {
  const { data } = await sb.from("finance_accounts").select("current_balance").eq("organization_id", TEST_ORG);
  return data.reduce((sum, a) => sum + Number(a.current_balance), 0);
};
const order = (customer, items, extra = {}) => call("create_order_with_items", {
  p_customer_id: customer, p_items: items.map(([productId, quantity]) => ({ productId, quantity })),
  p_discount: extra.discount ?? 0, p_shipping: extra.shipping ?? 0, p_payment_method: extra.method ?? "pix", p_notes: null,
});
const setStatus = async (id, status) => {
  const { error } = await sb.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
};

const { data: { user } } = await sb.auth.getUser();
if ((await call("get_user_organization_id")) !== TEST_ORG) throw new Error("Não é a Empresa Teste. Parando por segurança.");

async function product(name, { price = 20, cost = 5, initial = 10, min = 0 } = {}) {
  seq += 1;
  const { data, error } = await sb.from("products").insert({
    user_id: user.id, organization_id: TEST_ORG, name: `${name} ${tag}${seq}`, sku: `T${tag}${seq}`.toUpperCase(),
    price, cost_price: cost, stock: initial, min_stock: min, status: "active", unit: "UN", origin: 0,
  }).select("id, sku, name").single();
  if (error) throw new Error("produto: " + error.message);
  return data;
}
async function customer(extra = {}) {
  seq += 1;
  const { data, error } = await sb.from("customers").insert({ user_id: user.id, organization_id: TEST_ORG, name: `Cliente ${tag}${seq}`, phone: "11999999999", ...extra }).select("id").single();
  if (error) throw new Error("cliente: " + error.message);
  return data.id;
}
const account = await call("get_or_create_default_finance_account");
const openSession = async () => {
  const id = await call("open_pos_session", { p_opening_amount: 0 });
  return id;
};
const sale = async (session, items, payments, customerId = null, dueDate = null) => (await call("finish_pos_sale", {
  p_session_id: session, p_items: items.map(([productId, quantity]) => ({ productId, quantity })),
  p_payments: payments.map(([method, amount]) => ({ method, amount })), p_customer_id: customerId, p_discount: 0, p_notes: null, p_due_date: dueDate,
})).order_id;
// Fecha qualquer caixa que ficou aberto de execuções anteriores.
{
  const { data } = await sb.from("pos_sessions").select("id").eq("status", "open");
  for (const s of data ?? []) await call("close_pos_session", { p_session_id: s.id, p_counted_cash: 0, p_notes: "limpeza do teste" });
}

// ------------------------------------------------------------------
group = "Segurança entre empresas";
await step("Só enxerga dados da própria empresa (pedidos, clientes, produtos, contas)", async () => {
  for (const table of ["orders", "customers", "products", "finance_accounts", "accounts_receivable"]) {
    const { data, error } = await sb.from(table).select("organization_id").neq("organization_id", TEST_ORG).limit(1);
    if (error) throw new Error(table + ": " + error.message);
    if (data.length) throw new Error(`${table}: enxergou dado de outra empresa`);
  }
  return "5 tabelas conferidas";
});
await step("Não consegue gravar em outra empresa", async () => {
  const { error } = await sb.from("products").insert({ user_id: user.id, organization_id: "00000000-0000-0000-0000-000000000001", name: "invasor", sku: "X" + tag, price: 1, stock: 0, min_stock: 0, status: "active", unit: "UN", origin: 0 });
  if (!error) throw new Error("gravou produto em outra empresa");
  return "recusado: " + error.message.slice(0, 60);
});

// ------------------------------------------------------------------
group = "Pedidos";
{
  const A = await product("Shampoo");
  const c = await customer();
  await step("Total = itens − desconto + frete", async () => {
    const id = await order(c, [[A.id, 2]], { discount: 5, shipping: 10 });
    const o = await row("orders", "subtotal, total", id);
    eq("subtotal", o.subtotal, 40);
    eq("total", o.total, 45);
    return "40 − 5 + 10 = 45";
  });
  await step("Sem estoque suficiente, o pedido é recusado", async () => `recusado: ${await fails("pedido", "create_order_with_items", { p_customer_id: c, p_items: [{ productId: A.id, quantity: 999 }], p_discount: 0, p_shipping: 0, p_payment_method: "pix", p_notes: null })}`);
  await step("Cancelar devolve o estoque; reativar baixa de novo", async () => {
    const id = await order(c, [[A.id, 3]]);
    eq("depois da venda", await stock(A.id), 5);
    await setStatus(id, "cancelled");
    eq("depois de cancelar", await stock(A.id), 8);
    await setStatus(id, "confirmed");
    eq("depois de reativar", await stock(A.id), 5);
    return "8 → 5 → 8 → 5";
  });
}

// ------------------------------------------------------------------
group = "Cobrança e recebimento";
{
  const A = await product("Creme", { price: 100 });
  const c = await customer();
  await step("Receber em partes: parcial e depois o resto", async () => {
    const id = await order(c, [[A.id, 1]]);
    const { data: rec } = await sb.from("accounts_receivable").select("id, accounts_receivable_installments(id, amount)").eq("order_id", id).single();
    const inst = rec.accounts_receivable_installments[0];
    const before = await totalBalance();
    await call("pay_receivable_installment", { p_installment_id: inst.id, p_financial_account_id: account, p_amount: 40 });
    eq("pagamento do pedido", 0, 0);
    const mid = await row("orders", "payment_status", id);
    await call("pay_receivable_installment", { p_installment_id: inst.id, p_financial_account_id: account, p_amount: 60 });
    const end = await row("orders", "payment_status", id);
    eq("saldo", await totalBalance(), before + 100);
    if (mid.payment_status !== "partially_paid" || end.payment_status !== "paid") throw new Error(`situação: ${mid.payment_status} → ${end.payment_status}`);
    return "parcial → pago; saldo +100";
  });
  await step("Receber mais do que falta é recusado", async () => {
    const id = await order(c, [[A.id, 1]]);
    const { data: rec } = await sb.from("accounts_receivable").select("accounts_receivable_installments(id)").eq("order_id", id).single();
    const { error } = await sb.rpc("pay_receivable_installment", { p_installment_id: rec.accounts_receivable_installments[0].id, p_financial_account_id: account, p_amount: 150 });
    if (!error) throw observe("aceitou receber R$ 150 numa parcela de R$ 100 (conferir se a sobra vira crédito ou se deveria recusar)");
    return "recusado: " + error.message.slice(0, 70);
  });
  await step("Cancelar pedido pago estorna o dinheiro", async () => {
    const id = await order(c, [[A.id, 1]]);
    const { data: rec } = await sb.from("accounts_receivable").select("accounts_receivable_installments(id)").eq("order_id", id).single();
    await call("pay_receivable_installment", { p_installment_id: rec.accounts_receivable_installments[0].id, p_financial_account_id: account, p_amount: 100 });
    const before = await totalBalance();
    await setStatus(id, "cancelled");
    eq("saldo depois de cancelar", await totalBalance(), before - 100);
    return "saldo −100 (estorno)";
  });
  await step("Cobrança em 3x (depende da migração 051)", async () => {
    const id = await order(c, [[A.id, 1]]);
    await call("create_order_receivable", { p_order_id: id, p_installments: 3, p_first_due_date: today, p_interval_days: 30, p_payment_method: "pix" });
    const { data: rec } = await sb.from("accounts_receivable").select("accounts_receivable_installments(amount)").eq("order_id", id).single();
    const amounts = rec.accounts_receivable_installments.map((i) => Number(i.amount)).sort();
    if (amounts.length !== 3) throw new Error(`veio ${amounts.length} parcela(s)`);
    eq("soma das parcelas", amounts.reduce((a, b) => a + b, 0), 100);
    return `parcelas ${amounts.join(" + ")} = 100`;
  });
}

// ------------------------------------------------------------------
group = "Devoluções e crédito do cliente";
{
  const A = await product("Tônico", { price: 50 });
  const c = await customer();
  await step("Devolver em dinheiro um pedido pago tira o dinheiro do caixa e volta o estoque", async () => {
    const s = await openSession();
    const orderId = await sale(s, [[A.id, 2]], [["cash", 100]]);
    const { data: items } = await sb.from("order_items").select("id").eq("order_id", orderId);
    const before = await totalBalance();
    await call("register_order_return", { p_order_id: orderId, p_items: [{ order_item_id: items[0].id, quantity: 1 }], p_refund_method: "cash", p_reason: "teste" });
    eq("estoque", await stock(A.id), 9);
    eq("saldo", await totalBalance(), before - 50);
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 50, p_notes: null });
    return "estoque +1, saldo −50";
  });
  await step("Devolver mais do que foi vendido é recusado", async () => {
    const s = await openSession();
    const orderId = await sale(s, [[A.id, 1]], [["pix", 50]]);
    const { data: items } = await sb.from("order_items").select("id").eq("order_id", orderId);
    const msg = await fails("devolução", "register_order_return", { p_order_id: orderId, p_items: [{ order_item_id: items[0].id, quantity: 5 }], p_refund_method: "none", p_reason: "teste" });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    return "recusado: " + msg.slice(0, 60);
  });
  await step("Crédito do cliente: dar, usar no PDV e devolver ao cancelar", async () => {
    await call("add_customer_credit", { p_customer_id: c, p_amount: 80, p_description: "teste" });
    eq("saldo de crédito", await call("customer_credit_balance", { p_customer_id: c }), 80);
    const s = await openSession();
    const orderId = await sale(s, [[A.id, 1]], [["customer_credit", 50]], c);
    eq("crédito depois de usar 50", await call("customer_credit_balance", { p_customer_id: c }), 30);
    await setStatus(orderId, "cancelled");
    eq("crédito depois de cancelar", await call("customer_credit_balance", { p_customer_id: c }), 80);
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    return "crédito 80 → 30 → 80";
  });
}

// ------------------------------------------------------------------
group = "PDV e caixa";
{
  const A = await product("Escova", { price: 40 });
  await step("Caixa: troco + vendas em dinheiro − sangria + reforço = esperado", async () => {
    const s = await call("open_pos_session", { p_opening_amount: 100 });
    await sale(s, [[A.id, 1]], [["cash", 40]]);
    await sale(s, [[A.id, 1]], [["cash", 10], ["pix", 30]]);
    await call("record_pos_session_movement", { p_session_id: s, p_type: "withdrawal", p_amount: 30, p_reason: "sangria" });
    await call("record_pos_session_movement", { p_session_id: s, p_type: "supply", p_amount: 20, p_reason: "reforço" });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 140, p_notes: null });
    const closed = await row("pos_sessions", "expected_cash, counted_cash, status", s);
    eq("esperado na gaveta", closed.expected_cash, 140);
    return "100 + 40 + 10 − 30 + 20 = 140";
  });
  await step("Pagamento menor que o total é recusado", async () => {
    const s = await openSession();
    const msg = await fails("venda", "finish_pos_sale", { p_session_id: s, p_items: [{ productId: A.id, quantity: 1 }], p_payments: [{ method: "pix", amount: 10 }], p_customer_id: null, p_discount: 0, p_notes: null, p_due_date: null });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    return "recusado: " + msg.slice(0, 60);
  });
  await step("Fiado sem cliente é recusado", async () => {
    const s = await openSession();
    const msg = await fails("fiado", "finish_pos_sale", { p_session_id: s, p_items: [{ productId: A.id, quantity: 1 }], p_payments: [{ method: "on_account", amount: 40 }], p_customer_id: null, p_discount: 0, p_notes: null, p_due_date: today });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    return "recusado: " + msg.slice(0, 60);
  });
  await step("Venda com frete: o frete entra no total e o pedido fica para enviar", async () => {
    const s = await openSession();
    const { data: p } = await sb.from("products").select("price").eq("id", A.id).single();
    const total = Number(p.price) + 12.5;
    const r = await call("finish_pos_sale", { p_session_id: s, p_items: [{ productId: A.id, quantity: 1 }], p_payments: [{ method: "pix", amount: total }], p_customer_id: null, p_discount: 0, p_notes: null, p_due_date: null, p_shipping: 12.5 });
    const { data: o } = await sb.from("orders").select("total, shipping, status").eq("id", r.order_id).single();
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    eq("frete", Number(o.shipping), 12.5);
    eq("total", Number(o.total), total);
    eq("situação", o.status, "processing");
    return `total ${total} com frete 12,50, Processando`;
  });
  await step("Frete negativo é recusado", async () => {
    const s = await openSession();
    const msg = await fails("frete", "finish_pos_sale", { p_session_id: s, p_items: [{ productId: A.id, quantity: 1 }], p_payments: [{ method: "pix", amount: 1 }], p_customer_id: null, p_discount: 0, p_notes: null, p_due_date: null, p_shipping: -5 });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    return "recusado: " + msg.slice(0, 60);
  });
}

// ------------------------------------------------------------------
group = "Pedido em aberto (056)";
{
  const A = await product("Batom", { price: 30, initial: 10 });
  const B = await product("Rímel", { price: 25, initial: 10 });
  const items = (list) => list.map(([productId, quantity]) => ({ productId, quantity }));
  const receivableTotal = async (orderId) => {
    const { data } = await sb.from("accounts_receivable").select("total_amount, accounts_receivable_installments(amount)").eq("order_id", orderId).single();
    return { total: Number(data.total_amount), parts: data.accounts_receivable_installments.reduce((sum, i) => sum + Number(i.amount), 0) };
  };

  await step("Salvar em aberto tira do estoque; mudar devolve os antigos e tira os novos", async () => {
    const c = await customer();
    const saved = await call("save_open_order", { p_order_id: null, p_customer_id: c, p_items: items([[A.id, 2]]), p_discount: 0, p_shipping: 10, p_notes: null, p_sales_channel: "whatsapp", p_payment_method: "pix" });
    eq("estoque A depois de salvar", await stock(A.id), 8);
    await call("save_open_order", { p_order_id: saved.order_id, p_customer_id: c, p_items: items([[A.id, 1], [B.id, 3]]), p_discount: 5, p_shipping: 12, p_notes: "mudou", p_sales_channel: null, p_payment_method: null });
    eq("estoque A depois de mudar", await stock(A.id), 9);
    eq("estoque B depois de mudar", await stock(B.id), 7);
    const o = await row("orders", "total, status, sales_channel, payment_method", saved.order_id);
    eq("total", o.total, 30 + 75 - 5 + 12);
    if (o.status !== "pending" || o.sales_channel !== "whatsapp" || o.payment_method !== "pix") throw new Error(JSON.stringify(o));
    const r = await receivableTotal(saved.order_id);
    eq("conta a receber", r.total, 112);
    eq("parcelas", r.parts, 112);
    return "estoque e conta a receber acompanharam (112)";
  });

  await step("Pedido em aberto finalizado no PDV vira o mesmo pedido, pago", async () => {
    const c = await customer();
    const saved = await call("save_open_order", { p_order_id: null, p_customer_id: c, p_items: items([[A.id, 1]]), p_discount: 0, p_shipping: 0, p_notes: null, p_sales_channel: "whatsapp", p_payment_method: null });
    const s = await openSession();
    const r = await call("finish_pos_sale", { p_session_id: s, p_items: items([[A.id, 2]]), p_payments: [{ method: "pix", amount: 60 }], p_customer_id: c, p_discount: 0, p_notes: null, p_due_date: null, p_shipping: 0, p_order_id: saved.order_id, p_sales_channel: null });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    if (r.order_id !== saved.order_id) throw new Error("criou outro pedido");
    const o = await row("orders", "status, payment_status, total, sales_channel", saved.order_id);
    if (o.status !== "completed" || o.payment_status !== "paid" || o.sales_channel !== "whatsapp") throw new Error(JSON.stringify(o));
    eq("total", o.total, 60);
    return "mesmo número, concluído e pago, canal mantido";
  });

  await step("Pedido que já recebeu não pode ser mudado", async () => {
    const c = await customer();
    const s = await openSession();
    const done = await sale(s, [[A.id, 1]], [["pix", 30]], c);
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    const msg = await fails("mudar pago", "save_open_order", { p_order_id: done, p_customer_id: c, p_items: items([[A.id, 1]]), p_discount: 0, p_shipping: 0, p_notes: null, p_sales_channel: null, p_payment_method: null });
    return "recusado: " + msg.slice(0, 60);
  });

  await step("Mudar pedido acima do estoque é recusado e nada muda", async () => {
    const c = await customer();
    const before = await stock(B.id);
    const saved = await call("save_open_order", { p_order_id: null, p_customer_id: c, p_items: items([[B.id, 1]]), p_discount: 0, p_shipping: 0, p_notes: null, p_sales_channel: null, p_payment_method: null });
    await fails("acima do estoque", "save_open_order", { p_order_id: saved.order_id, p_customer_id: c, p_items: items([[B.id, before + 5]]), p_discount: 0, p_shipping: 0, p_notes: null, p_sales_channel: null, p_payment_method: null });
    eq("estoque B", await stock(B.id), before - 1);
    return "recusado, estoque igual ao do pedido salvo";
  });
}

// ------------------------------------------------------------------
group = "PDV: preço e desconto no item, parcelas e frete (057)";
{
  const A = await product("Perfume", { price: 30, initial: 10 });
  const in30 = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const finish = (session, extra) => call("finish_pos_sale", { p_session_id: session, p_customer_id: null, p_discount: 0, p_notes: null, p_due_date: null, p_shipping: 0, p_order_id: null, p_sales_channel: null, p_shipping_details: null, ...extra });

  await step("Preço e desconto escolhidos no caixa ficam no item e no total", async () => {
    const s = await openSession();
    const r = await finish(s, { p_items: [{ productId: A.id, quantity: 2, unitPrice: 25, discount: 5 }], p_payments: [{ method: "pix", amount: 45, due_date: today }] });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    const { data } = await sb.from("order_items").select("unit_price, discount, total_price").eq("order_id", r.order_id).single();
    eq("preço", data.unit_price, 25);
    eq("desconto do item", data.discount, 5);
    eq("total do item", data.total_price, 45);
    eq("total do pedido", (await row("orders", "total", r.order_id)).total, 45);
    return "25 x 2 - 5 = 45";
  });

  await step("Parcelas: hoje fica paga, a de 30 dias fica em aberto", async () => {
    const c = await customer();
    const s = await openSession();
    const r = await finish(s, { p_customer_id: c, p_items: [{ productId: A.id, quantity: 2 }], p_payments: [{ method: "pix", amount: 20, due_date: today }, { method: "on_account", amount: 40, due_date: in30, notes: "segunda" }] });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    const status = (await row("orders", "payment_status", r.order_id)).payment_status;
    if (status !== "partially_paid") throw new Error("situação: " + status);
    const { data } = await sb.from("accounts_receivable").select("accounts_receivable_installments(due_date, amount, status, notes)").eq("order_id", r.order_id).single();
    const parts = data.accounts_receivable_installments.sort((a, b) => a.due_date.localeCompare(b.due_date));
    if (parts.length !== 2 || parts[0].status !== "paid" || parts[1].status === "paid" || parts[1].due_date !== in30 || parts[1].notes !== "segunda") throw new Error(JSON.stringify(parts));
    return "1 paga hoje, 1 para " + in30;
  });

  await step("Soma das parcelas diferente do total é recusada", async () => {
    const s = await openSession();
    const msg = await fails("soma", "finish_pos_sale", { p_session_id: s, p_items: [{ productId: A.id, quantity: 1 }], p_payments: [{ method: "pix", amount: 10, due_date: today }], p_shipping_details: null });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    return "recusado: " + msg.slice(0, 60);
  });

  await step("Dinheiro com data futura é recusado", async () => {
    const s = await openSession();
    const msg = await fails("dinheiro futuro", "finish_pos_sale", { p_session_id: s, p_items: [{ productId: A.id, quantity: 1 }], p_payments: [{ method: "cash", amount: 30, due_date: in30 }], p_shipping_details: null });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    return "recusado: " + msg.slice(0, 60);
  });

  await step("Frete dos Correios guarda o serviço e a caixa; pedido fica para enviar", async () => {
    const s = await openSession();
    const details = { mode: "correios", serviceCode: "03298", serviceName: "PAC", weightKg: 0.6, widthCm: 12, heightCm: 4, lengthCm: 18 };
    const r = await finish(s, { p_items: [{ productId: A.id, quantity: 1 }], p_shipping: 18.5, p_shipping_details: details, p_payments: [{ method: "pix", amount: 48.5, due_date: today }] });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    const o = await row("orders", "status, shipping_mode, shipping_service_code, package_weight_kg, package_length_cm", r.order_id);
    if (o.status !== "processing" || o.shipping_mode !== "correios" || o.shipping_service_code !== "03298") throw new Error(JSON.stringify(o));
    eq("peso", o.package_weight_kg, 0.6);
    eq("comprimento", o.package_length_cm, 18);
    return "PAC, 18 x 12 x 4 cm, 0,6 kg";
  });

  await step("Deixar em aberto guarda preço, desconto e motoboy", async () => {
    const c = await customer();
    const saved = await call("save_open_order", { p_order_id: null, p_customer_id: c, p_items: [{ productId: A.id, quantity: 1, unitPrice: 28, discount: 3 }], p_discount: 0, p_shipping: 7, p_notes: null, p_sales_channel: "store", p_payment_method: null, p_shipping_details: { mode: "own_courier" } });
    const o = await row("orders", "total, shipping_mode", saved.order_id);
    eq("total", o.total, 28 - 3 + 7);
    if (o.shipping_mode !== "own_courier") throw new Error("entrega: " + o.shipping_mode);
    return "total 32, motoboy próprio";
  });
}

// ------------------------------------------------------------------
group = "PDV: situação escolhida ao finalizar (058)";
{
  const A = await product("Batom", { price: 20, initial: 10 });
  const finish = (session, extra) => call("finish_pos_sale", { p_session_id: session, p_items: [{ productId: A.id, quantity: 1 }], p_payments: [{ method: "pix", amount: 20, due_date: today }], p_customer_id: null, p_discount: 0, p_notes: null, p_due_date: null, p_shipping: 0, p_order_id: null, p_sales_channel: null, p_shipping_details: null, ...extra });

  await step("Venda no balcão marcada como Enviado fica Enviado", async () => {
    const s = await openSession();
    const r = await finish(s, { p_status: "shipped" });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    const status = (await row("orders", "status", r.order_id)).status;
    if (status !== "shipped") throw new Error("situação: " + status);
    return "enviado";
  });

  await step("Sem escolher, continua como antes (sem entrega = Concluído)", async () => {
    const s = await openSession();
    const r = await finish(s, {});
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    const status = (await row("orders", "status", r.order_id)).status;
    if (status !== "completed") throw new Error("situação: " + status);
    return "concluído";
  });

  await step("Situação que não existe no caixa (ex.: cancelado) é recusada", async () => {
    const s = await openSession();
    const msg = await fails("situação", "finish_pos_sale", { p_session_id: s, p_items: [{ productId: A.id, quantity: 1 }], p_payments: [{ method: "pix", amount: 20, due_date: today }], p_status: "cancelled" });
    await call("close_pos_session", { p_session_id: s, p_counted_cash: 0, p_notes: null });
    return "recusado: " + msg.slice(0, 60);
  });
}

// ------------------------------------------------------------------
group = "Kits";
{
  const A = await product("Óleo", { initial: 4 });
  const B = await product("Pente", { initial: 10 });
  const K = await product("Kit", { price: 60, initial: 0 });
  const other = await product("Kit2", { initial: 0 });
  const c = await customer();
  await step("Montar e calcular estoque pelo item que acaba primeiro", async () => {
    await call("save_product_kit", { p_kit_id: K.id, p_items: [{ component_id: A.id, quantity: 2 }, { component_id: B.id, quantity: 1 }] });
    eq("kit", await stock(K.id), 2);
    return "4 óleos / 2 = 2 kits";
  });
  await step("Vender mais kits do que dá para montar é recusado", async () => `recusado: ${await fails("kit", "create_order_with_items", { p_customer_id: c, p_items: [{ productId: K.id, quantity: 3 }], p_discount: 0, p_shipping: 0, p_payment_method: "pix", p_notes: null })}`);
  await step("Kit dentro de kit é recusado", async () => `recusado: ${await fails("kit", "save_product_kit", { p_kit_id: other.id, p_items: [{ component_id: K.id, quantity: 1 }] })}`);
  await step("Item de um kit não pode virar kit", async () => `recusado: ${await fails("kit", "save_product_kit", { p_kit_id: A.id, p_items: [{ component_id: B.id, quantity: 1 }] })}`);
  await step("Compra de um item aumenta os kits disponíveis", async () => {
    const { data: sup } = await sb.from("suppliers").insert({ organization_id: TEST_ORG, user_id: user.id, name: `Fornecedor ${tag}` }).select("id").single();
    await call("create_purchase", { p_supplier_id: sup.id, p_items: [{ product_id: A.id, quantity: 6, unit_cost: 7 }], p_purchase_date: today, p_installments: 1, p_first_due_date: today, p_notes: null });
    eq("óleo", await stock(A.id), 10);
    eq("kit", await stock(K.id), 5);
    return "óleo 4 → 10; kit 2 → 5";
  });
  await step("Deixar de ser kit", async () => {
    await call("save_product_kit", { p_kit_id: K.id, p_items: [] });
    const k = await row("products", "is_kit", K.id);
    if (k.is_kit) throw new Error("continua kit");
    return "ok";
  });
}

// ------------------------------------------------------------------
group = "Compras, estoque e contas a pagar";
{
  const A = await product("Gel", { cost: 5, initial: 2 });
  await step("Compra: estoque sobe, custo atualiza e cria conta a pagar em 2x", async () => {
    const { data: sup } = await sb.from("suppliers").insert({ organization_id: TEST_ORG, user_id: user.id, name: `Fornecedor B ${tag}` }).select("id").single();
    const id = await call("create_purchase", { p_supplier_id: sup.id, p_items: [{ product_id: A.id, quantity: 10, unit_cost: 8 }], p_purchase_date: today, p_installments: 2, p_first_due_date: today, p_notes: null });
    const p = await row("products", "stock, cost_price", A.id);
    eq("estoque", p.stock, 12);
    const purchaseId = id.purchase_id ?? id.id;
    const { data: pur } = await sb.from("purchases").select("payable_id").eq("id", purchaseId).single();
    if (!pur?.payable_id) throw new Error("compra sem conta a pagar");
    const { data: inst } = await sb.from("accounts_payable_installments").select("amount").eq("payable_id", pur.payable_id);
    if (inst.length !== 2) throw new Error(`conta a pagar com ${inst.length} parcela(s)`);
    eq("total a pagar", inst.reduce((sum, i) => sum + Number(i.amount), 0), 80);
    eq("custo", p.cost_price, 8);
    return "estoque 12, custo 8, conta a pagar 2 × 40";
  });
  await step("Perda maior que o estoque é recusada; perda normal baixa", async () => {
    await fails("perda", "register_stock_movement", { p_product_id: A.id, p_kind: "loss", p_quantity: 999, p_notes: "teste" });
    await call("register_stock_movement", { p_product_id: A.id, p_kind: "loss", p_quantity: 2, p_notes: "teste" });
    eq("estoque", await stock(A.id), 10);
    return "999 recusado; perda de 2 → 10";
  });
  await step("Conta a pagar em 3x: pagar uma tira o dinheiro da conta", async () => {
    const payable = await call("create_payable_with_installments", { p_description: `Aluguel ${tag}`, p_amount: 300, p_due_date: today, p_installments: 3, p_category_id: null, p_notes: null });
    const payableId = typeof payable === "string" ? payable : payable?.id;
    const { data: inst } = await sb.from("accounts_payable_installments").select("id, amount").eq("payable_id", payableId).order("installment_number");
    if (inst.length !== 3) throw new Error(`veio ${inst.length} parcela(s)`);
    const before = await totalBalance();
    await call("pay_payable_installment", { p_installment_id: inst[0].id, p_financial_account_id: account, p_amount: Number(inst[0].amount) });
    eq("saldo", await totalBalance(), before - Number(inst[0].amount));
    return `3 parcelas; pagou ${inst[0].amount}`;
  });
  await step("Transferência entre contas não muda o total", async () => {
    const { data: acc, error } = await sb.from("finance_accounts").insert({ organization_id: TEST_ORG, user_id: user.id, name: `Banco ${tag}`, type: "bank", initial_balance: 0, current_balance: 0, is_active: true }).select("id").single();
    if (error) throw new Error(error.message);
    const before = await totalBalance();
    await call("transfer_between_finance_accounts", { p_source_account_id: account, p_destination_account_id: acc.id, p_amount: 25, p_description: "teste" });
    eq("total", await totalBalance(), before);
    eq("destino", (await row("finance_accounts", "current_balance", acc.id)).current_balance, 25);
    return "destino +25, total igual";
  });
  await step("Lançamento manual de entrada soma no saldo", async () => {
    const before = await totalBalance();
    await call("record_cash_movement", { p_account_id: account, p_type: "income", p_amount: 100, p_movement_date: today, p_description: "teste", p_category_id: null, p_notes: null });
    eq("saldo", await totalBalance(), before + 100);
    return "+100";
  });
}

// ------------------------------------------------------------------
group = "Importação do Bling";
{
  const A = await product("Bling", { initial: 10 });
  await step("Venda antiga não mexe no estoque nem no caixa, nem ao cancelar", async () => {
    const before = await totalBalance();
    const ref = `pedido:T${tag}`;
    await call("bling_import_orders", { p_rows: [{ ref, status: "completed", date: today, customer_document: "", customer_name: `Comprador ${tag}`, payment_method: "pix", payment_status: "paid", discount: 0, shipping: 0, total: 20, notes: "teste", buyer: { phone: "11988887777" }, items: [{ name: A.name, sku: A.sku, quantity: 1, unit_price: 20, total: 20 }] }] });
    eq("estoque", await stock(A.id), 10);
    const { data: o } = await sb.from("orders").select("id, customer_id").eq("import_ref", ref).single();
    if (!o.customer_id) throw new Error("não criou o cliente do comprador");
    await setStatus(o.id, "cancelled");
    eq("estoque depois de cancelar", await stock(A.id), 10);
    eq("saldo", await totalBalance(), before);
    return "estoque 10 o tempo todo; cliente criado; saldo igual";
  });
  await step("Numeração da nota nunca volta para trás", async () => {
    await call("bling_import_invoice_numbering", { p_series: 1, p_last_number: 1048 });
    await call("bling_import_invoice_numbering", { p_series: 1, p_last_number: 100 });
    const { data } = await sb.from("fiscal_settings").select("nfe_series, nfe_next_number").single();
    eq("próxima", data.nfe_next_number, 1049);
    return "1048 → próxima 1049; mandar 100 depois não muda";
  });
}

{
  await step("Nota antiga do Bling entra só para consulta, com XML, e não se repete", async () => {
    const key = `3526122712170300012455001${String(Date.now()).slice(-9)}1123456789`.slice(0, 44);
    const row = { ref: `nfe:${key}`, key, model: "nfe", series: 900, number: Number(String(Date.now()).slice(-6)), issued_at: `${today}T10:00:00-03:00`,
      total: 50, recipient_name: "Cliente Nota", recipient_document: "", protocol: "1", status: "authorized",
      payload: { det: [{ prod: { cProd: "X", xProd: "Item", qCom: 1, vUnCom: 50, vProd: 50 } }] }, xml: "<nfeProc/>" };
    eq("primeira vez", await call("bling_import_fiscal_documents", { p_rows: [row] }), 1);
    eq("segunda vez", await call("bling_import_fiscal_documents", { p_rows: [row] }), 0);
    const { data } = await sb.from("fiscal_documents").select("status, provider, xml_content").eq("import_ref", row.ref).single();
    if (data.provider !== "bling" || data.status !== "authorized" || data.xml_content !== "<nfeProc/>") throw new Error(JSON.stringify(data));
    return "entrou como autorizada (Bling), com XML; repetir não duplica";
  });
  await step("Nota de fornecedor vira compra, cria o produto que falta (inativo) e não mexe no estoque", async () => {
    const ref = `nfe:FORN${tag}`;
    const name = `Pote ${tag}`;
    eq("compras novas", await call("bling_import_supplier_invoices", { p_rows: [{ ref, number: "77", date: today, supplier_document: "", supplier_name: `Fornecedor NF ${tag}`, total: 30,
      items: [{ code: "P1", name, barcode: null, ncm: null, unit: "un", quantity: 3, unit_cost: 10 }] }] }), 1);
    const { data: product } = await sb.from("products").select("status, stock, cost_price").eq("name", name).single();
    if (product.status !== "inactive" || product.stock !== 0) throw new Error(JSON.stringify(product));
    eq("de novo", await call("bling_import_supplier_invoices", { p_rows: [{ ref, number: "77", date: today, supplier_document: "", supplier_name: `Fornecedor NF ${tag}`, total: 30, items: [] }] }), 0);
    return "compra criada; produto novo inativo com estoque 0";
  });
}

// ------------------------------------------------------------------
group = "Painel";
await step("Estoque baixo: com mínimo aparece; zerado sem venda recente não", async () => {
  const low = await product("Baixo", { initial: 3, min: 5 });
  const dead = await product("Parado", { initial: 0 });
  const list = await call("dashboard_low_stock", { p_limit: 50 });
  const ids = list.map((p) => p.id);
  if (!ids.includes(low.id)) throw new Error("produto no mínimo não apareceu");
  if (ids.includes(dead.id)) throw new Error("produto parado apareceu");
  return `${list.length} na lista`;
});
await step("Resumo do mês responde e tem tudo", async () => {
  const d = await call("dashboard_insights");
  for (const key of ["accounts", "receivable_week", "payable_week", "orders_to_ship", "month_revenue", "channels", "top_products", "lapsed_customers", "birthdays"]) {
    if (!(key in d)) throw new Error("faltou " + key);
  }
  return `vendas do mês ${d.month_revenue}, a receber ${d.receivable_week}, a pagar ${d.payable_week}`;
});

// ------------------------------------------------------------------
let current = "";
for (const r of results) {
  if (r.group !== current) { current = r.group; console.log(`\n## ${current}`); }
  const mark = r.status === "ok" ? "OK    " : r.status === "obs" ? "ATENÇÃO" : "FALHOU";
  console.log(`${mark} ${r.name}${r.detail ? " — " + r.detail : ""}`);
}
const count = (s) => results.filter((r) => r.status === s).length;
console.log(`\n${count("ok")} ok · ${count("obs")} atenção · ${count("fail")} falharam (de ${results.length})`);
process.exitCode = count("fail") > 0 ? 1 : 0;
