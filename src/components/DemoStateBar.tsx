import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DEMO_SCENARIOS } from '../domain/orderLifecycle';
import type { ProcessingStageId } from '../domain/orderTypes';

interface DemoStateBarProps {
  stageId: ProcessingStageId;
  paymentOverride: 'unpaid' | 'paid';
  canTogglePayment: boolean;
  isDefaultDataset: boolean;
  onSelectStage: (stageId: ProcessingStageId) => void;
  onTogglePayment: (status: 'unpaid' | 'paid') => void;
  onReset: () => void;
}

export function DemoStateBar({
  stageId,
  paymentOverride,
  canTogglePayment,
  isDefaultDataset,
  onSelectStage,
  onTogglePayment,
  onReset,
}: DemoStateBarProps) {
  return (
    <div className="border-b border-[var(--border-subtle)] bg-[#e6ecf2]">
      <div className="mx-auto max-w-[1200px] px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-semibold text-[var(--ink-secondary)]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Демо-состояние заявки:
            </span>
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Выбор этапа обработки заявки для демонстрации"
            >
              {DEMO_SCENARIOS.map((scenario) => {
                const active = scenario.id === stageId;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => onSelectStage(scenario.id)}
                    aria-pressed={active}
                    className={`btn-press inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white shadow-xs'
                        : 'border-[var(--border-strong)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]'
                    }`}
                  >
                    <span>{scenario.label}</span>
                    {scenario.badge && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        }`}
                      >
                        {scenario.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-2.5 lg:border-t-0 lg:pt-0">
            <span className="text-xs font-medium text-[var(--ink-secondary)]">
              Оплата:
            </span>
            <div
              className="inline-flex rounded-md border border-[var(--border-strong)] bg-white p-0.5"
              role="group"
              aria-label="Переключатель статуса оплаты"
            >
              <button
                type="button"
                disabled={!canTogglePayment}
                onClick={() => onTogglePayment('unpaid')}
                aria-pressed={canTogglePayment && paymentOverride === 'unpaid'}
                className={`btn-press rounded px-2.5 py-1 text-xs font-medium ${
                  !canTogglePayment
                    ? 'cursor-not-allowed text-[var(--ink-muted)] opacity-55'
                    : paymentOverride === 'unpaid'
                      ? 'bg-[var(--pending-bg)] text-[var(--pending-ink)] font-semibold'
                      : 'cursor-pointer text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Не оплачено
              </button>
              <button
                type="button"
                disabled={!canTogglePayment}
                onClick={() => onTogglePayment('paid')}
                aria-pressed={canTogglePayment && paymentOverride === 'paid'}
                className={`btn-press rounded px-2.5 py-1 text-xs font-medium ${
                  !canTogglePayment
                    ? 'cursor-not-allowed text-[var(--ink-muted)] opacity-55'
                    : paymentOverride === 'paid'
                      ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)] font-semibold'
                      : 'cursor-pointer text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Оплачено
              </button>
            </div>

            {!isDefaultDataset && (
              <button
                type="button"
                onClick={onReset}
                className="btn-press btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border-strong)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)]"
                title="Вернуться к исходному состоянию из order.json"
              >
                <RotateCcw className="h-3 w-3" />
                Сбросить к order.json
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
