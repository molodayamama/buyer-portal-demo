import {
  AlertCircle,
  Check,
  CheckCircle2,
  CircleDashed,
  Info,
  ReceiptText,
} from 'lucide-react';
import { PROCESSING_STAGES } from '../domain/orderLifecycle';
import type { OrderViewModel, RawOrderData } from '../domain/orderTypes';

interface StatusTrackerProps {
  order: RawOrderData;
  viewModel: OrderViewModel;
}

export function StatusTracker({ order, viewModel }: StatusTrackerProps) {
  const actionStyles =
    viewModel.actionLevel === 'required'
      ? 'border-[var(--accent-border)] bg-[var(--action-bg)] text-[var(--action-ink)]'
      : viewModel.actionLevel === 'optional'
        ? 'border-[var(--pending-border)] bg-[var(--pending-bg)] text-[var(--pending-ink)]'
        : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--ink-primary)]';

  const paymentCardTone =
    viewModel.paymentState === 'paid' ||
    viewModel.paymentState === 'preliminary_paid'
      ? 'border-[var(--ok-border)] bg-[var(--ok-bg)]/45'
      : viewModel.paymentState === 'unpaid'
        ? 'border-[var(--pending-border)] bg-[var(--pending-surface)]'
        : 'border-[var(--border-subtle)] bg-[var(--bg-inset)]';

  return (
    <section
      aria-labelledby="status-section-heading"
      className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]"
    >
      {/* Order Processing Progress */}
      <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="status-section-heading"
            className="text-base font-semibold text-[var(--ink-primary)]"
          >
            Ход обработки заявки
          </h2>
          <span className="tabular-nums text-xs font-medium text-[var(--ink-secondary)]">
            Этап {viewModel.stageIndex + 1} из {PROCESSING_STAGES.length}
          </span>
        </div>

        {/* Stepper */}
        <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-2">
          {PROCESSING_STAGES.map((stage, idx) => {
            const isDone = idx < viewModel.stageIndex;
            const isCurrent = idx === viewModel.stageIndex;
            const isCompletedFinal =
              viewModel.stageId === 'completed' && isCurrent;

            return (
              <li key={stage.id} className="relative flex sm:flex-col">
                {/* Desktop connector line */}
                {idx < PROCESSING_STAGES.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={`hidden sm:block absolute left-[28px] right-0 top-[13px] h-[2px] ${
                      isDone
                        ? 'bg-[var(--accent-primary)]'
                        : 'bg-[var(--border-subtle)]'
                    }`}
                  />
                )}

                <div className="flex items-start gap-3 sm:flex-col sm:gap-2">
                  <div
                    className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums ${
                      isDone || isCompletedFinal
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                        : isCurrent
                          ? 'border-2 border-[var(--accent-primary)] bg-white text-[var(--accent-primary)] ring-4 ring-[var(--accent-soft)]'
                          : 'border-[var(--border-strong)] bg-white text-[var(--ink-muted)]'
                    }`}
                  >
                    {isDone || isCompletedFinal ? (
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    ) : (
                      stage.stepNumber
                    )}
                  </div>

                  <div className="min-w-0 pr-1">
                    <div
                      className={`text-xs font-semibold leading-snug ${
                        isCurrent
                          ? 'text-[var(--ink-primary)]'
                          : isDone
                            ? 'text-[var(--ink-secondary)]'
                            : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {stage.shortLabel}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[var(--ink-muted)]">
                      {stage.stepCaption}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Transparent explanation: Now / Next / Action */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-4 md:grid-cols-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              Что происходит сейчас
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {viewModel.whatHappensNow}
            </p>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              Что будет дальше
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {viewModel.whatHappensNext}
            </p>
          </div>

          <div className={`rounded-lg border p-3.5 ${actionStyles}`}>
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              {viewModel.actionLevel === 'required' ? (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              ) : viewModel.actionLevel === 'optional' ? (
                <Info className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--ok-ink)]" />
              )}
              <span>{viewModel.actionLabel}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed opacity-90">
              {viewModel.actionText}
            </p>
          </div>
        </div>
      </div>

      {/* Separate Payment Status Contour */}
      <aside
        aria-labelledby="payment-contour-heading"
        className="flex flex-col justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2
              id="payment-contour-heading"
              className="text-base font-semibold text-[var(--ink-primary)]"
            >
              Статус оплаты
            </h2>
            <ReceiptText className="h-4 w-4 text-[var(--ink-muted)]" />
          </div>

          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
            Отслеживается отдельно от подбора и комплектации заявки.
          </p>

          <div className={`mt-4 rounded-lg border p-3.5 ${paymentCardTone}`}>
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
              {viewModel.paymentState === 'paid' ||
              viewModel.paymentState === 'preliminary_paid' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--ok-ink)]" />
              ) : viewModel.paymentState === 'not_issued' ? (
                <CircleDashed className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-[var(--pending-ink)]" />
              )}
              <span>{viewModel.paymentLabel}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {viewModel.paymentHint}
            </p>
          </div>
        </div>

        <dl className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--ink-muted)]">Номер счёта</dt>
            <dd className="font-mono-code font-medium text-[var(--ink-primary)]">
              {viewModel.invoiceAvailable ? order.invoice.number : 'Не присвоен'}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--ink-muted)]">Оценено позиций</dt>
            <dd className="tabular-nums font-medium text-[var(--ink-primary)]">
              {viewModel.matchedCount} из {viewModel.totalCount}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--ink-muted)]">Плательщик</dt>
            <dd className="truncate font-medium text-[var(--ink-primary)]">
              {order.payer.name}
            </dd>
          </div>
        </dl>
      </aside>
    </section>
  );
}
