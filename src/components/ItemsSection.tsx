import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CornerDownRight,
  Info,
  Search,
  Truck,
} from 'lucide-react';
import type { OrderItem, OrderViewModel, RawOrderData } from '../domain/orderTypes';
import { formatRublesFromKopecks, pluralizeRu } from '../utils/format';

type FilterMode = 'all' | 'matched' | 'pending';

interface ItemsSectionProps {
  order: RawOrderData;
  viewModel: OrderViewModel;
}

export function ItemsSection({ order, viewModel }: ItemsSectionProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return viewModel.items.filter((item) => {
      if (filter === 'matched' && item.status !== 'matched') return false;
      if (filter === 'pending' && item.status !== 'pending') return false;
      if (!normalizedQuery) return true;
      const haystack = [
        item.clientName,
        item.supplierName ?? '',
        item.supplierSku ?? '',
        String(item.id),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [viewModel.items, filter, query]);

  const activeFilter: FilterMode =
    filter === 'pending' && viewModel.pendingCount === 0
      ? 'all'
      : filter === 'matched' && viewModel.matchedCount === 0
        ? 'all'
        : filter;

  const visibleItems =
    activeFilter === filter
      ? filteredItems
      : viewModel.items.filter((item) => {
          const normalizedQuery = query.trim().toLowerCase();
          if (!normalizedQuery) return true;
          return [item.clientName, item.supplierName ?? '', item.supplierSku ?? '']
            .join(' ')
            .toLowerCase()
            .includes(normalizedQuery);
        });

  return (
    <section
      aria-labelledby="items-section-heading"
      className="overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      {/* Header & Controls */}
      <div className="border-b border-[var(--border-subtle)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="items-section-heading"
                className="text-base font-semibold text-[var(--ink-primary)]"
              >
                Товарные позиции
              </h2>
              <span className="tabular-nums rounded-full border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
                Подобрано {viewModel.matchedCount} из {viewModel.totalCount}
              </span>
              {viewModel.pendingCount > 0 && (
                <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-[var(--pending-border)] bg-[var(--pending-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--pending-ink)]">
                  <Clock className="h-3 w-3" />
                  Ожидает подбора: {viewModel.pendingCount}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Для каждой строки показано исходное наименование из вашей заявки и
              сопоставленный товар поставщика с артикулом, ценой и сроком отгрузки.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {/* Filter segmented control */}
            <div
              className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-0.5"
              role="tablist"
              aria-label="Фильтр позиций заявки"
            >
              <FilterTab
                active={activeFilter === 'all'}
                onClick={() => setFilter('all')}
                label={`Все (${viewModel.totalCount})`}
              />
              <FilterTab
                active={activeFilter === 'matched'}
                disabled={viewModel.matchedCount === 0}
                onClick={() => setFilter('matched')}
                label={`Подобраны (${viewModel.matchedCount})`}
              />
              <FilterTab
                active={activeFilter === 'pending'}
                disabled={viewModel.pendingCount === 0}
                onClick={() => setFilter('pending')}
                label={`Ожидают (${viewModel.pendingCount})`}
              />
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по названию или SKU"
                aria-label="Поиск по названию или артикулу"
                className="w-full rounded-md border border-[var(--border-subtle)] bg-white py-1.5 pl-8 pr-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none sm:w-56"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Specification Table */}
      <div className="hidden lg:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--ink-secondary)]">
              <th className="w-12 py-3 pl-6 pr-2">№</th>
              <th className="py-3 px-3">
                Позиция из заявки и предложение поставщика
              </th>
              <th className="w-24 py-3 px-3 text-right">Кол-во</th>
              <th className="w-32 py-3 px-3 text-right">Цена</th>
              <th className="w-36 py-3 px-3 text-right">Сумма</th>
              <th className="w-52 py-3 pl-3 pr-6">Срок отгрузки</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
            {visibleItems.map((item) => (
              <DesktopItemRow key={item.id} item={item} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile & Tablet Cards */}
      <div className="divide-y divide-[var(--border-subtle)] lg:hidden">
        {visibleItems.map((item) => (
          <MobileItemCard key={item.id} item={item} />
        ))}
      </div>

      {visibleItems.length === 0 && (
        <div className="px-6 py-10 text-center text-sm text-[var(--ink-secondary)]">
          По запросу «{query}» позиций не найдено.{' '}
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="cursor-pointer font-medium text-[var(--accent-primary)] underline underline-offset-2"
          >
            Сбросить фильтр
          </button>
        </div>
      )}

      {/* Totals & Preliminary Explanation Footer */}
      <div className="border-t border-[var(--border-strong)] bg-[var(--bg-inset)] p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
          {/* Left: Shipping summary + Explanation of preliminary total */}
          <div className="space-y-3">
            {viewModel.shippingGroups.length > 0 && (
              <div className="flex items-start gap-2.5 text-xs text-[var(--ink-secondary)]">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                <div>
                  <span className="font-semibold text-[var(--ink-primary)]">
                    Сроки отгрузки по подобранным позициям:
                  </span>{' '}
                  {viewModel.shippingGroups.map((g, idx) => (
                    <span key={g.eta}>
                      {idx > 0 && '; '}
                      <span className="tabular-nums font-medium text-[var(--ink-primary)]">
                        {g.count}{' '}
                        {pluralizeRu(g.count, 'позиция', 'позиции', 'позиций')}
                      </span>{' '}
                      — {g.eta}
                    </span>
                  ))}
                  .
                </div>
              </div>
            )}

            {viewModel.isTotalPreliminary && viewModel.matchedCount > 0 && (
              <div
                role="note"
                className="flex items-start gap-2.5 rounded-lg border border-[var(--pending-border)] bg-[var(--pending-bg)] p-3.5 text-xs leading-relaxed text-[var(--pending-ink)]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <div className="font-semibold">
                    Итог предварительный — сумма изменится после подбора оставшейся
                    позиции
                  </div>
                  <p className="mt-1 opacity-95">
                    Сейчас в сумму{' '}
                    <span className="tabular-nums font-semibold">
                      {formatRublesFromKopecks(viewModel.evaluatedTotalKopecks)}
                    </span>{' '}
                    и счёт <span className="font-mono-code">{order.invoice.number}</span>{' '}
                    включены только {viewModel.matchedCount} подобранных позиций.
                    Позиция № 10 («Тройник DN160/110 45°», 4 шт.) не является бесплатной
                    — её стоимость уточняется и будет добавлена в обновлённый (или
                    доплатный) счёт после подбора.
                  </p>
                </div>
              </div>
            )}

            {viewModel.matchedCount === 0 && (
              <div
                role="note"
                className="flex items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-white p-3.5 text-xs leading-relaxed text-[var(--ink-secondary)]"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                <div>
                  Все 10 позиций находятся на этапе первичного подбора. Итоговая сумма
                  появится, как только менеджер добавит первые предложения поставщиков.
                </div>
              </div>
            )}

            {!viewModel.isTotalPreliminary && !viewModel.pdfMatchesCurrentTotal && (
              <div
                role="note"
                className="flex items-start gap-2.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)]/70 p-3.5 text-xs leading-relaxed text-[var(--accent-primary)]"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  Для демонстрации завершённого подбора позиция № 10 оценена условно
                  (+5&nbsp;840&nbsp;₽). Приложенный учебный файл{' '}
                  <span className="font-mono-code">{order.invoice.filename}</span>{' '}
                  содержит исходные 9 позиций из задания на сумму 131&nbsp;786&nbsp;₽.
                </div>
              </div>
            )}
          </div>

          {/* Right: Structured numeric summary */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-white p-4">
            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[var(--ink-secondary)]">Подобрано и оценено</dt>
                <dd className="tabular-nums font-medium text-[var(--ink-primary)]">
                  {viewModel.matchedCount} из {viewModel.totalCount} поз. (
                  {viewModel.matchedUnits} шт.)
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[var(--ink-secondary)]">Ожидает подбора</dt>
                <dd
                  className={`tabular-nums font-medium ${
                    viewModel.pendingCount > 0
                      ? 'text-[var(--pending-ink)]'
                      : 'text-[var(--ok-ink)]'
                  }`}
                >
                  {viewModel.pendingCount > 0
                    ? `${viewModel.pendingCount} ${pluralizeRu(viewModel.pendingCount, 'позиция', 'позиции', 'позиций')} (${viewModel.pendingUnits} шт.)`
                    : 'Нет'}
                </dd>
              </div>
            </dl>

            <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
              <div>
                <div className="text-xs font-semibold text-[var(--ink-primary)]">
                  {viewModel.isTotalPreliminary
                    ? 'Итого по оценённым'
                    : 'Итого к оплате'}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">
                  Отдельное начисление НДС не предусмотрено
                </div>
              </div>
              <div className="tabular-nums text-xl font-bold text-[var(--ink-primary)]">
                {viewModel.matchedCount > 0
                  ? formatRublesFromKopecks(viewModel.evaluatedTotalKopecks)
                  : 'Оценивается'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FilterTab({
  active,
  disabled,
  label,
  onClick,
}: {
  active: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      disabled={disabled}
      onClick={onClick}
      className={`btn-press whitespace-nowrap shrink-0 rounded px-2.5 py-1 text-xs font-medium ${
        disabled
          ? 'cursor-not-allowed text-[var(--ink-muted)] opacity-50'
          : active
            ? 'bg-white text-[var(--ink-primary)] font-semibold shadow-xs'
            : 'cursor-pointer text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
      }`}
    >
      {label}
    </button>
  );
}

function DesktopItemRow({ item }: { item: OrderItem }) {
  const isPending = item.status === 'pending';

  return (
    <tr
      className={
        isPending
          ? 'row-pending bg-[var(--pending-surface)]'
          : 'row-interactive bg-white'
      }
    >
      <td
        className={`tabular-nums py-4 pl-6 pr-2 align-top text-xs font-semibold ${
          isPending
            ? 'border-l-[3px] border-l-[var(--pending-border)] text-[var(--pending-ink)]'
            : 'text-[var(--ink-muted)]'
        }`}
      >
        {item.id}
      </td>

      <td className="py-4 px-3 align-top">
        {/* Original client request */}
        <div className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
            Заявка
          </span>
          <span
            className={`leading-snug ${
              isPending
                ? 'font-semibold text-[var(--ink-primary)]'
                : 'text-[13px] text-[var(--ink-secondary)]'
            }`}
          >
            {item.clientName}
          </span>
        </div>

        {/* Matched supplier offer OR pending state */}
        {isPending ? (
          <div className="mt-2 flex items-start gap-2 pl-1">
            <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--pending-ink)]" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded border border-[var(--pending-border)] bg-[var(--pending-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--pending-ink)]">
                <Clock className="h-3 w-3" />
                Ожидает подбора
              </span>
              <span className="text-xs text-[var(--pending-ink)]">
                Менеджер уточняет наличие и цену у поставщиков
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-1.5 flex items-start gap-2 pl-1">
            <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
            <div className="min-w-0">
              <div className="font-medium leading-snug text-[var(--ink-primary)]">
                {item.supplierName}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                {item.supplierSku && (
                  <span className="font-mono-code rounded border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                    {item.supplierSku}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ok-ink)]">
                  <CheckCircle2 className="h-3 w-3" />
                  Подобрано
                </span>
                {item.isDemoSimulated && (
                  <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-primary)]">
                    Демо-подбор
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </td>

      <td className="tabular-nums py-4 px-3 align-top text-right font-medium text-[var(--ink-primary)]">
        {item.quantity} {item.unit}
      </td>

      <td className="tabular-nums py-4 px-3 align-top text-right">
        {item.unitPriceKopecks !== null ? (
          <span className="text-[var(--ink-primary)]">
            {formatRublesFromKopecks(item.unitPriceKopecks)}
          </span>
        ) : (
          <span className="text-xs font-medium text-[var(--pending-ink)]">
            Уточняется
          </span>
        )}
      </td>

      <td className="tabular-nums py-4 px-3 align-top text-right">
        {item.lineTotalKopecks !== null ? (
          <span className="font-semibold text-[var(--ink-primary)]">
            {formatRublesFromKopecks(item.lineTotalKopecks)}
          </span>
        ) : (
          <div>
            <span className="text-xs font-semibold text-[var(--pending-ink)]">
              Не в итоге
            </span>
            <div className="text-[11px] text-[var(--ink-muted)]">
              после подбора
            </div>
          </div>
        )}
      </td>

      <td className="py-4 pl-3 pr-6 align-top">
        {item.shippingEta ? (
          <span className="inline-block text-xs leading-snug text-[var(--ink-secondary)]">
            {item.shippingEta}
          </span>
        ) : (
          <span className="text-xs text-[var(--pending-ink)]">
            После подбора
          </span>
        )}
      </td>
    </tr>
  );
}

function MobileItemCard({ item }: { item: OrderItem }) {
  const isPending = item.status === 'pending';

  return (
    <article
      className={`p-4 sm:p-5 ${
        isPending
          ? 'border-l-[3px] border-l-[var(--pending-border)] bg-[var(--pending-surface)]'
          : 'bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="tabular-nums text-xs font-semibold text-[var(--ink-muted)]">
            Позиция #{item.id}
          </span>
          {item.supplierSku && (
            <span className="font-mono-code rounded border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
              {item.supplierSku}
            </span>
          )}
          {item.isDemoSimulated && (
            <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-primary)]">
              Демо-подбор
            </span>
          )}
        </div>

        {isPending ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded border border-[var(--pending-border)] bg-[var(--pending-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--pending-ink)]">
            <Clock className="h-3 w-3" />
            Ожидает подбора
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[var(--ok-ink)]">
            <CheckCircle2 className="h-3 w-3" />
            Подобрано
          </span>
        )}
      </div>

      {/* Client request -> Supplier offer */}
      <div className="mt-2.5 space-y-2">
        <div>
          <div className="text-[11px] font-medium text-[var(--ink-muted)]">
            Из вашей заявки
          </div>
          <div
            className={`mt-0.5 text-sm leading-snug ${
              isPending
                ? 'font-semibold text-[var(--ink-primary)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            {item.clientName}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-2.5">
          <CornerDownRight
            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
              isPending
                ? 'text-[var(--pending-ink)]'
                : 'text-[var(--accent-primary)]'
            }`}
          />
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[var(--ink-muted)]">
              Предложение поставщика
            </div>
            {isPending ? (
              <div className="mt-0.5 text-xs font-medium text-[var(--pending-ink)]">
                Менеджер уточняет наличие и цену у поставщиков
              </div>
            ) : (
              <div className="mt-0.5 text-sm font-medium leading-snug text-[var(--ink-primary)]">
                {item.supplierName}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quantity / Unit Price / Line Total */}
      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
        <div>
          <div className="text-[11px] text-[var(--ink-muted)]">Кол-во</div>
          <div className="tabular-nums mt-0.5 font-medium text-[var(--ink-primary)]">
            {item.quantity} {item.unit}
          </div>
        </div>

        <div>
          <div className="text-[11px] text-[var(--ink-muted)]">Цена</div>
          <div className="tabular-nums mt-0.5 font-medium text-[var(--ink-primary)]">
            {item.unitPriceKopecks !== null ? (
              formatRublesFromKopecks(item.unitPriceKopecks)
            ) : (
              <span className="text-[var(--pending-ink)]">Уточняется</span>
            )}
          </div>
        </div>

        <div className="text-right">
          <div className="text-[11px] text-[var(--ink-muted)]">Сумма</div>
          <div className="tabular-nums mt-0.5 font-semibold text-[var(--ink-primary)]">
            {item.lineTotalKopecks !== null ? (
              formatRublesFromKopecks(item.lineTotalKopecks)
            ) : (
              <span className="text-[var(--pending-ink)]">Не в итоге</span>
            )}
          </div>
        </div>
      </div>

      {/* Shipping ETA */}
      <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
        <Truck className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
        <span>Срок отгрузки:</span>
        <span
          className={
            item.shippingEta
              ? 'font-medium text-[var(--ink-primary)]'
              : 'font-medium text-[var(--pending-ink)]'
          }
        >
          {item.shippingEta ?? 'После подбора'}
        </span>
      </div>
    </article>
  );
}
