import { describe, expect, it } from 'vitest';
import rawOrderJson from '../data/order.json';
import {
  buildOrderViewModel,
  calculateEvaluatedTotalKopecks,
} from './orderLifecycle';
import type { RawOrderData } from './orderTypes';
import { formatRublesFromKopecks } from '../utils/format';

const order = rawOrderJson as RawOrderData;

describe('orderLifecycle & arithmetic', () => {
  it('computes exact evaluated total of 131 786 ₽ (13178600 kopecks) from order.json', () => {
    const total = calculateEvaluatedTotalKopecks(order.items);
    expect(total).toBe(13178600);
    expect(total).toBe(order.totalKopecks);
    expect(formatRublesFromKopecks(total)).toBe('131\u00A0786\u00A0₽');
  });

  it('verifies every matched line equals quantity * unitPriceKopecks', () => {
    for (const item of order.items) {
      if (item.status === 'matched') {
        expect(item.unitPriceKopecks).not.toBeNull();
        expect(item.lineTotalKopecks).toBe(
          item.quantity * (item.unitPriceKopecks ?? 0),
        );
      } else {
        expect(item.unitPriceKopecks).toBeNull();
        expect(item.lineTotalKopecks).toBeNull();
      }
    }
  });

  it('keeps default matching state aligned with order.json (9 matched, 1 pending, unpaid)', () => {
    const vm = buildOrderViewModel(order, 'matching', 'unpaid');
    expect(vm.isDefaultDataset).toBe(true);
    expect(vm.matchedCount).toBe(9);
    expect(vm.pendingCount).toBe(1);
    expect(vm.evaluatedTotalKopecks).toBe(13178600);
    expect(vm.isTotalPreliminary).toBe(true);
    expect(vm.paymentState).toBe('unpaid');
    expect(vm.invoiceAvailable).toBe(true);
  });

  it('decouples payment from processing when paying preliminary invoice during matching', () => {
    const vm = buildOrderViewModel(order, 'matching', 'paid');
    expect(vm.stageId).toBe('matching');
    expect(vm.pendingCount).toBe(1);
    expect(vm.paymentState).toBe('preliminary_paid');
  });

  it('disables invoice and has zero evaluated sum in received stage', () => {
    const vm = buildOrderViewModel(order, 'received', 'unpaid');
    expect(vm.matchedCount).toBe(0);
    expect(vm.pendingCount).toBe(10);
    expect(vm.evaluatedTotalKopecks).toBe(0);
    expect(vm.paymentState).toBe('not_issued');
    expect(vm.invoiceAvailable).toBe(false);
  });
});
