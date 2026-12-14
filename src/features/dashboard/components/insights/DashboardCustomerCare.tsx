import { MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";

import { LearnMore } from "@/components/ui/LearnMore";

import { CARD_CLASS, HINT_CLASS, TITLE_CLASS } from "@/features/dashboard/components/insights/insights.styles";
import { daysSince, describeBirthday } from "@/features/dashboard/dashboard.insights.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { getLocalToday } from "@/utils/date-range";
import { buildWhatsAppUrl } from "@/utils/whatsapp";

import type { DashboardInsights } from "@/features/dashboard/dashboard.insights.types";

interface Person {
  id: string;
  name: string;
  phone: string | null;
  detail: string;
  message: string;
}

function PeopleCard({ title, hint, help, people, empty }: { title: string; hint: string; help: string; people: Person[]; empty: string }) {
  return (
    <section className={CARD_CLASS}>
      <h2 className={TITLE_CLASS}>{title}</h2>
      <p className={HINT_CLASS}>{hint}</p>
      <LearnMore className="mt-1">{help}</LearnMore>
      {people.length === 0 ? (
        <p className="mt-6 text-sm text-[var(--color-text-secondary)]">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {people.map((person) => (
            <li key={person.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <Link to={`/customers/${person.id}/edit`} className="block truncate text-sm font-medium text-[var(--color-text-primary)] hover:underline">{person.name}</Link>
                <p className="text-xs text-[var(--color-text-secondary)]">{person.detail}</p>
              </div>
              {person.phone && (
                <a href={buildWhatsAppUrl(person.phone, person.message)} target="_blank" rel="noreferrer"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-green-200 px-3 text-xs font-medium text-green-700 hover:bg-green-50">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Clientes para chamar: quem sumiu e quem faz aniversário. */
export function DashboardCustomerCare({ insights }: { insights: DashboardInsights }) {
  const { formatCurrency } = useSettings();
  const today = getLocalToday();
  const firstName = (name: string) => name.split(" ")[0];
  const lapsed = insights.lapsedCustomers.map((customer) => ({
    id: customer.id, name: customer.name, phone: customer.phone,
    detail: `${customer.orders} compras · ${formatCurrency(customer.spent)} · última há ${daysSince(customer.lastOrder, new Date())} dias`,
    message: `Oi, ${firstName(customer.name)}! Tudo bem? Faz tempo que você não passa por aqui. Chegaram novidades, quer que eu te mostre?`,
  }));
  const birthdays = insights.birthdays.map((customer) => ({
    id: customer.id, name: customer.name, phone: customer.phone,
    detail: describeBirthday(customer.day, today),
    message: `Oi, ${firstName(customer.name)}! Feliz aniversário! Que seu dia seja incrível.`,
  }));

  return (
    <section className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2">
      <PeopleCard title="Clientes sumidos" hint="Compravam com frequência e não compram há mais de 60 dias." people={lapsed} empty="Nenhum cliente sumido. Ótimo sinal!"
        help="Clientes com 2 compras ou mais, que compraram no último ano mas não voltam há mais de 60 dias. Aparecem primeiro os que mais gastaram. O botão abre o WhatsApp com uma mensagem pronta, que você pode mudar antes de enviar." />
      <PeopleCard title="Aniversariantes dos próximos 7 dias" hint="Mande os parabéns e, se quiser, um cupom." people={birthdays} empty="Ninguém faz aniversário nos próximos 7 dias. Cadastre a data de nascimento no cliente."
        help="Clientes com data de nascimento cadastrada que fazem aniversário de hoje até daqui a 7 dias. A data fica no cadastro do cliente." />
    </section>
  );
}
