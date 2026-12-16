import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { ADDRESS_FIELDS, MAIN_FIELDS } from "@/features/customers/components/customer-form/customer-form.fields";
import { CustomerFieldsGrid } from "@/features/customers/components/customer-form/CustomerFieldsGrid";
import { useCustomerForm } from "@/features/customers/hooks/useCustomerForm";

import type { CustomerInput } from "@/features/customers/customers.types";
import type { PosCustomerEdit } from "@/features/pos/hooks/usePosCustomerEdit";

// Só o que a venda e a entrega precisam; o resto fica como está no cadastro.
const QUICK_MAIN = MAIN_FIELDS.filter((field) => field.name !== "birthDate");
const QUICK_ADDRESS = ADDRESS_FIELDS.filter((field) => field.name !== "cityCode");

function QuickEditForm({ edit, initialValues }: { edit: PosCustomerEdit; initialValues: CustomerInput }) {
  const { register, handleSubmit, formState: { errors, isDirty } } = useCustomerForm(initialValues);
  return (
    <form className="space-y-4" onSubmit={handleSubmit(edit.save)}>
      <CustomerFieldsGrid fields={QUICK_MAIN} register={register} errors={errors} className="sm:grid-cols-2" />
      <p className="text-sm font-semibold text-slate-900">Endereço <span className="font-normal text-slate-500">(o CEP preenche a cidade)</span></p>
      <CustomerFieldsGrid fields={QUICK_ADDRESS} register={register} errors={errors} className="sm:grid-cols-2 lg:grid-cols-3" />
      {edit.error && <InlineAlert message={edit.error} />}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={edit.close}>Voltar</Button>
        <Button type="submit" loading={edit.isSaving} disabled={!isDirty}>{isDirty ? "Salvar cadastro" : "Nada mudou"}</Button>
      </div>
    </form>
  );
}

/** Janela para corrigir o cadastro do cliente escolhido sem sair da venda. */
export function PosCustomerEditModal({ edit }: { edit: PosCustomerEdit }) {
  return (
    <Modal open={edit.open} onClose={edit.close} title="Alterar cadastro do cliente" description="O que mudar aqui vale para as próximas vendas também." size="lg">
      {edit.loadError && <InlineAlert message="Não foi possível abrir o cadastro agora. Feche e tente de novo." />}
      {edit.isLoading && <p className="text-sm text-slate-500">Abrindo o cadastro...</p>}
      {edit.initialValues && <QuickEditForm edit={edit} initialValues={edit.initialValues} />}
    </Modal>
  );
}
