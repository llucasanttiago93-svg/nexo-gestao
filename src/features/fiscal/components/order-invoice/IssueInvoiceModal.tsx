import Button from "@/components/ui/Button";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { InvoicePreviewSummary } from "@/features/fiscal/components/order-invoice/InvoicePreviewSummary";
import { InvoiceTypeChoice } from "@/features/fiscal/components/order-invoice/InvoiceTypeChoice";
import { useIssueInvoice } from "@/features/fiscal/hooks/useIssueInvoice";

interface IssueInvoiceModalProps {
  orderId: string;
  open: boolean;
  onClose: () => void;
}

export function IssueInvoiceModal({ orderId, open, onClose }: IssueInvoiceModalProps) {
  const issue = useIssueInvoice(orderId, open);
  const { data, isLoading, isError, error, refetch } = issue.preview;
  const canCreate = Boolean(data && data.problems.length === 0);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Emitir nota fiscal"
      description="Escolha o tipo de nota. O Nexo confere os dados antes de criar."
    >
      <div className="space-y-5">
        <InvoiceTypeChoice
          model={issue.model}
          presence={issue.presence}
          onModelChange={issue.setModel}
          onPresenceChange={issue.setPresence}
          marketplaces={data?.settings.marketplaces ?? []}
          marketplaceId={issue.marketplaceId}
          onMarketplaceChange={issue.setMarketplaceId}
        />

        {isLoading && <div className="h-24 animate-pulse rounded-lg bg-slate-100" />}
        {isError && <ErrorPanel title="Não foi possível conferir o pedido" error={error} onRetry={() => void refetch()} />}
        {data && <InvoicePreviewSummary preview={data} />}
        {issue.message && <InlineAlert message={issue.message} />}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Voltar
          </Button>
          <Button loading={issue.isCreating} disabled={!canCreate} onClick={issue.submit}>
            Criar nota
          </Button>
        </div>
      </div>
    </Modal>
  );
}
