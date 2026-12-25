import {
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import type { OrderViewModel, RawOrderData } from '../domain/orderTypes';

interface RequisitesSectionProps {
  order: RawOrderData;
  viewModel: OrderViewModel;
  invoicePdfUrl: string;
  onCopySuccess: (message: string) => void;
  onDownloadInvoice: () => void;
}

export function RequisitesSection({
  order,
  viewModel,
  invoicePdfUrl,
  onCopySuccess,
  onDownloadInvoice,
}: RequisitesSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyRequisites = async () => {
    const text = [
      `Заявка № ${order.number}`,
      `Плательщик: ${order.payer.name}`,
      `ИНН ${order.payer.inn} / КПП ${order.payer.kpp}`,
      `Адрес: ${order.payer.address}`,
      `Email: ${order.payer.email}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopySuccess('Реквизиты скопированы в буфер обмена');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onCopySuccess('Не удалось скопировать автоматически');
    }
  };

  return (
    <section
      id="requisites"
      aria-labelledby="requisites-heading"
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      {/* Payer Details */}
      <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2
              id="requisites-heading"
              className="text-base font-semibold text-[var(--ink-primary)]"
            >
              Реквизиты покупателя и плательщика
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopyRequisites}
            className="btn-press btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--ok-ink)]" />
                Скопировано
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Копировать
              </>
            )}
          </button>
        </div>

        <dl className="mt-4 divide-y divide-[var(--border-subtle)] text-sm">
          <DetailRow label="Организация" value={order.payer.name} />
          <DetailRow
            label="ИНН / КПП"
            value={`${order.payer.inn} / ${order.payer.kpp}`}
            mono
          />
          <DetailRow label="Юридический адрес" value={order.payer.address} />
          <DetailRow
            label="Контактный email"
            value={order.payer.email}
            href={`mailto:${order.payer.email}`}
          />
        </dl>
      </div>

      {/* Supplier & Invoice Document */}
      <div className="flex flex-col justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Документы и поставщик
            </h2>
          </div>

          <dl className="mt-4 divide-y divide-[var(--border-subtle)] text-sm">
            <DetailRow
              label="Поставщик"
              value="ООО Учебный поставщик"
            />
            <DetailRow
              label="Номер заявки"
              value={`№ ${order.number}`}
              mono
            />
            <DetailRow
              label="Счёт на оплату"
              value={
                viewModel.invoiceAvailable
                  ? `${order.invoice.number} (${order.invoice.filename})`
                  : 'Формируется после подбора позиций'
              }
              mono={viewModel.invoiceAvailable}
            />
          </dl>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {viewModel.invoiceAvailable ? (
              <>
                <a
                  href={invoicePdfUrl}
                  download={order.invoice.filename}
                  onClick={onDownloadInvoice}
                  className="btn-press btn-primary inline-flex items-center gap-2 rounded-md bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white no-underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  Скачать {order.invoice.filename}
                </a>
                <a
                  href={invoicePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press btn-secondary inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-white px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] no-underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Открыть в новой вкладке
                </a>
              </>
            ) : (
              <span className="text-xs text-[var(--ink-muted)]">
                Кнопка скачивания станет активной на этапе подбора позиций.
              </span>
            )}
          </div>
        </div>

        {/* Explicit training disclaimer */}
        <div className="mt-5 flex items-start gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs leading-relaxed text-[var(--ink-muted)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-secondary)]" />
          <div>
            {order.payer.note} {order.invoice.note}
          </div>
        </div>
      </div>
    </section>
  );
}

function DetailRow({
  label,
  value,
  mono,
  href,
}: {
  label: string;
  value: string;
  mono?: boolean;
  href?: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[160px_1fr] sm:gap-3">
      <dt className="text-xs text-[var(--ink-muted)]">{label}</dt>
      <dd
        className={`text-sm font-medium text-[var(--ink-primary)] ${
          mono ? 'font-mono-code text-[13px]' : ''
        }`}
      >
        {href ? (
          <a
            href={href}
            className="text-[var(--accent-primary)] underline decoration-[var(--accent-border)] underline-offset-2 hover:decoration-[var(--accent-primary)]"
          >
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}
