import {
  Building2,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Wallet,
} from 'lucide-react';
import type { OrderViewModel, RawOrderData } from '../domain/orderTypes';
import { formatRublesFromKopecks } from '../utils/format';

interface OrderHeaderProps {
  order: RawOrderData;
  viewModel: OrderViewModel;
  invoicePdfUrl: string;
  onDownloadInvoice: () => void;
}

export function OrderHeader({
  order,
  viewModel,
  invoicePdfUrl,
  onDownloadInvoice,
}: OrderHeaderProps) {
  const isPaid =
    viewModel.paymentState === 'paid' ||
    viewModel.paymentState === 'preliminary_paid';

  const processingBadgeStyle =
    viewModel.stageId === 'completed'
      ? 'border-[var(--ok-border)] bg-[var(--ok-bg)] text-[var(--ok-ink)]'
      : viewModel.stageId === 'matching'
        ? 'border-[var(--pending-border)] bg-[var(--pending-bg)] text-[var(--pending-ink)]'
        : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]';

  const paymentBadgeStyle = isPaid
    ? 'border-[var(--ok-border)] bg-[var(--ok-bg)] text-[var(--ok-ink)]'
    : viewModel.paymentState === 'not_issued'
      ? 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
      : 'border-[var(--pending-border)] bg-[var(--pending-bg)] text-[var(--pending-ink)]';

  return (
    <header className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] lg:grid-cols-[1fr_360px] lg:divide-x lg:divide-y-0">
        {/* Left: Identity & two independent status contours */}
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
            <span className="font-medium text-[var(--accent-primary)]">
              Кабинет покупателя
            </span>
            <a
              href="#requisites"
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-1 text-xs text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <Building2 className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              <span>{order.payer.name}</span>
              <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                ИНН {order.payer.inn}
              </span>
            </a>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[28px]">
            Заявка № {order.number}
          </h1>

          <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            {viewModel.summaryText}
          </p>

          {/* Two clearly separated status pills: Processing vs Payment */}
          <div className="mt-4 flex flex-wrap gap-2.5">
            <div
              className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium ${processingBadgeStyle}`}
            >
              {viewModel.stageId === 'completed' ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Clock className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="opacity-75">Обработка:</span>
              <span className="font-semibold">{viewModel.headlineStatus}</span>
            </div>

            <div
              className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium ${paymentBadgeStyle}`}
            >
              <Wallet className="h-3.5 w-3.5 shrink-0" />
              <span className="opacity-75">Оплата:</span>
              <span className="font-semibold">{viewModel.paymentLabel}</span>
            </div>
          </div>
        </div>

        {/* Right: Evaluated Total & Invoice Download */}
        <div className="flex flex-col justify-between bg-[var(--bg-inset)] p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
              <span>
                {viewModel.isTotalPreliminary
                  ? 'Предварительный итог'
                  : 'Итог по заявке'}
              </span>
              <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                {order.invoice.number}
              </span>
            </div>

            {viewModel.matchedCount > 0 ? (
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="tabular-nums text-[28px] font-bold leading-none tracking-[-0.02em] text-[var(--ink-primary)]">
                  {formatRublesFromKopecks(viewModel.evaluatedTotalKopecks)}
                </span>
                <span className="text-xs text-[var(--ink-muted)]">
                  без доп. НДС
                </span>
              </div>
            ) : (
              <div className="mt-1.5 text-xl font-semibold text-[var(--ink-secondary)]">
                Оценивается
              </div>
            )}

            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {viewModel.matchedCount === 0
                ? 'Позиции ещё не оценены — сумма появится после первых предложений.'
                : viewModel.isTotalPreliminary
                  ? `По ${viewModel.matchedCount} из ${viewModel.totalCount} подобранных позиций. Сумма вырастет после подбора ещё ${viewModel.pendingCount}.`
                  : `Все ${viewModel.totalCount} позиций оценены и включены в расчёт.`}
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {viewModel.invoiceAvailable ? (
              <div className="flex items-center gap-2">
                <a
                  href={invoicePdfUrl}
                  download={order.invoice.filename}
                  onClick={onDownloadInvoice}
                  className="btn-press btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-white no-underline"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  Скачать счёт PDF
                </a>
                <a
                  href={invoicePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press btn-secondary inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-white px-3 py-2.5 text-sm font-medium text-[var(--ink-primary)] no-underline"
                  title="Открыть учебный PDF-счёт в новой вкладке"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span className="sr-only">Открыть PDF</span>
                </a>
              </div>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--ink-muted)]"
              >
                <FileText className="h-4 w-4 shrink-0" />
                Счёт пока не сформирован
              </button>
            )}

            <div className="text-[11px] leading-snug text-[var(--ink-muted)]">
              {viewModel.invoiceAvailable
                ? viewModel.invoiceScopeLabel
                : viewModel.invoiceDownloadDisabledReason}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
