import type {
  OrderItem,
  OrderViewModel,
  PaymentStateId,
  ProcessingStageId,
  ProcessingStageMeta,
  RawOrderData,
} from './orderTypes';

export const PROCESSING_STAGES: readonly ProcessingStageMeta[] = [
  {
    id: 'received',
    stepNumber: 1,
    shortLabel: 'Принята',
    title: 'Заявка принята',
    stepCaption: 'Зарегистрирована и передана менеджеру',
  },
  {
    id: 'matching',
    stepNumber: 2,
    shortLabel: 'Идёт подбор',
    title: 'Идёт подбор позиций',
    stepCaption: 'Подбираем товары, цены и сроки',
  },
  {
    id: 'proposal_ready',
    stepNumber: 3,
    shortLabel: 'Счёт готов',
    title: 'Предложение и счёт готовы',
    stepCaption: 'Все позиции оценены, ждём оплату',
  },
  {
    id: 'fulfillment',
    stepNumber: 4,
    shortLabel: 'Комплектация',
    title: 'Комплектация и отгрузка',
    stepCaption: 'Резерв на складе и подготовка отправки',
  },
  {
    id: 'completed',
    stepNumber: 5,
    shortLabel: 'Выполнена',
    title: 'Заявка выполнена',
    stepCaption: 'Заказ отгружен и передан покупателю',
  },
] as const;

export const DEMO_SCENARIOS: ReadonlyArray<{
  id: ProcessingStageId;
  label: string;
  badge?: string;
  defaultPaymentOverride: 'unpaid' | 'paid';
}> = [
  {
    id: 'received',
    label: '1. Заявка принята',
    defaultPaymentOverride: 'unpaid',
  },
  {
    id: 'matching',
    label: '2. Идёт подбор (9 из 10)',
    badge: 'Данные задания',
    defaultPaymentOverride: 'unpaid',
  },
  {
    id: 'proposal_ready',
    label: '3. Счёт готов (10 из 10)',
    defaultPaymentOverride: 'unpaid',
  },
  {
    id: 'fulfillment',
    label: '4. Комплектация',
    defaultPaymentOverride: 'paid',
  },
  {
    id: 'completed',
    label: '5. Выполнена',
    defaultPaymentOverride: 'paid',
  },
];

/**
 * Simulated completion for item #10 used strictly in demo stages 3-5
 * to demonstrate how the UI transitions once all 10 items are matched.
 */
const DEMO_MATCHED_ITEM_10 = {
  supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
  supplierSku: 'DEMO-010',
  unitPriceKopecks: 146000, // 1 460 ₽
  lineTotalKopecks: 584000, // 4 × 1 460 ₽ = 5 840 ₽
  shippingEta: '2-3 рабочих дня после оплаты',
} as const;

export function calculateEvaluatedTotalKopecks(items: readonly OrderItem[]): number {
  return items.reduce((acc, item) => {
    if (item.status === 'matched' && item.lineTotalKopecks !== null) {
      return acc + item.lineTotalKopecks;
    }
    return acc;
  }, 0);
}

export function groupShippingEtas(
  items: readonly OrderItem[],
): Array<{ eta: string; count: number }> {
  const counts = new Map<string, number>();
  for (const item of items) {
    if (item.status === 'matched' && item.shippingEta) {
      counts.set(item.shippingEta, (counts.get(item.shippingEta) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries()).map(([eta, count]) => ({ eta, count }));
}

function buildItemsForStage(
  rawItems: readonly OrderItem[],
  stageId: ProcessingStageId,
): OrderItem[] {
  if (stageId === 'received') {
    return rawItems.map((item) => ({
      ...item,
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
      status: 'pending',
    }));
  }

  if (stageId === 'matching') {
    // Exact unmodified dataset from order.json (9 matched, 1 pending, 131 786 ₽)
    return rawItems.map((item) => ({ ...item }));
  }

  // Stages 3, 4, 5: all 10 items matched
  return rawItems.map((item) => {
    if (item.status === 'pending') {
      return {
        ...item,
        supplierName: DEMO_MATCHED_ITEM_10.supplierName,
        supplierSku: DEMO_MATCHED_ITEM_10.supplierSku,
        unitPriceKopecks: DEMO_MATCHED_ITEM_10.unitPriceKopecks,
        lineTotalKopecks: DEMO_MATCHED_ITEM_10.lineTotalKopecks,
        shippingEta:
          stageId === 'completed'
            ? 'Отгружено'
            : stageId === 'fulfillment'
              ? 'Комплектуется (2-3 раб. дня)'
              : DEMO_MATCHED_ITEM_10.shippingEta,
        status: 'matched',
        isDemoSimulated: true,
      };
    }

    if (stageId === 'completed') {
      return { ...item, shippingEta: 'Отгружено' };
    }

    if (stageId === 'fulfillment' && item.shippingEta) {
      return {
        ...item,
        shippingEta: item.shippingEta.replace(' после оплаты', ' (в сборке)'),
      };
    }

    return { ...item };
  });
}

export function buildOrderViewModel(
  rawOrder: RawOrderData,
  stageId: ProcessingStageId,
  paymentOverride: 'unpaid' | 'paid',
): OrderViewModel {
  const stageIndex = PROCESSING_STAGES.findIndex((s) => s.id === stageId);
  const items = buildItemsForStage(rawOrder.items, stageId);
  const matchedItems = items.filter((item) => item.status === 'matched');
  const pendingItems = items.filter((item) => item.status === 'pending');

  const matchedCount = matchedItems.length;
  const pendingCount = pendingItems.length;
  const totalCount = items.length;
  const matchedUnits = matchedItems.reduce((sum, i) => sum + i.quantity, 0);
  const pendingUnits = pendingItems.reduce((sum, i) => sum + i.quantity, 0);
  const evaluatedTotalKopecks = calculateEvaluatedTotalKopecks(items);
  const shippingGroups = groupShippingEtas(items);
  const isTotalPreliminary = pendingCount > 0;

  let paymentState: PaymentStateId;
  let paymentLabel: string;
  let paymentHint: string;

  if (stageId === 'received') {
    paymentState = 'not_issued';
    paymentLabel = 'Счёт ещё не выставлен';
    paymentHint =
      'Счёт появится после подбора и оценки первых позиций заявки.';
  } else if (stageId === 'matching') {
    if (paymentOverride === 'paid') {
      paymentState = 'preliminary_paid';
      paymentLabel = 'Предварительный счёт оплачен';
      paymentHint =
        'Оплата по 9 подобранным позициям получена — их можно запускать в отгрузку. По позиции № 10 после подбора выставим доплатный счёт.';
    } else {
      paymentState = 'unpaid';
      paymentLabel = 'Не оплачено';
      paymentHint = `Доступен предварительный счёт ${rawOrder.invoice.number} на 9 подобранных позиций. Вы можете оплатить его сейчас или дождаться подбора позиции № 10.`;
    }
  } else if (stageId === 'proposal_ready') {
    if (paymentOverride === 'paid') {
      paymentState = 'paid';
      paymentLabel = 'Оплачено';
      paymentHint =
        'Оплата поступила. Менеджер проверяет зачисление и переводит заказ в комплектацию.';
    } else {
      paymentState = 'unpaid';
      paymentLabel = 'Ожидает оплаты';
      paymentHint =
        'Отсчёт сроков отгрузки (2–3 и 5–7 рабочих дней) начинается после поступления оплаты по счёту.';
    }
  } else {
    if (paymentOverride === 'paid') {
      paymentState = 'paid';
      paymentLabel = 'Оплачено';
      paymentHint =
        stageId === 'completed'
          ? 'Оплата получена полностью, закрывающие документы сформированы.'
          : 'Оплата подтверждена, заказ запущен в комплектацию и резервирование.';
    } else {
      paymentState = 'unpaid';
      paymentLabel = 'Отгрузка с отсрочкой / не оплачено';
      paymentHint =
        'Демонстрация раздельного учёта: заказ в обработке, но оплата ещё не отмечена как поступившая.';
    }
  }

  switch (stageId) {
    case 'received':
      return {
        stageId,
        stageIndex,
        isDefaultDataset: false,
        headlineStatus: 'Заявка принята в работу',
        summaryText: 'Менеджер проверяет перечень из 10 позиций и запрашивает цены у поставщиков.',
        whatHappensNow:
          'Заявка зарегистрирована в учётной системе. Сотрудник сопоставляет ваши наименования с каталогами поставщиков и проверяет наличие на складах.',
        whatHappensNext:
          'Как только появятся первые подобранные позиции, они отобразятся в таблице с ценами и сроками отгрузки, а также станет доступен счёт.',
        actionLevel: 'none',
        actionLabel: 'Действий не требуется',
        actionText:
          'Ожидайте результатов подбора — уведомление придёт на buyer@example.com.',
        paymentState,
        paymentLabel,
        paymentHint,
        canTogglePayment: false,
        invoiceAvailable: false,
        invoiceScopeLabel: 'Счёт формируется после подбора',
        invoiceDownloadDisabledReason:
          'Счёт станет доступен после оценки первых позиций заявки.',
        items,
        matchedCount,
        pendingCount,
        totalCount,
        matchedUnits,
        pendingUnits,
        evaluatedTotalKopecks,
        isTotalPreliminary,
        pdfMatchesCurrentTotal: false,
        shippingGroups,
      };

    case 'matching':
      return {
        stageId,
        stageIndex,
        isDefaultDataset: paymentOverride === 'unpaid',
        headlineStatus: 'Идёт подбор позиций (9\u00A0из\u00A010)',
        summaryText:
          'Подобрано 9 из 10 позиций. Позиция № 10 пока ожидает предложения поставщика.',
        whatHappensNow:
          '9 позиций уже сопоставлены с товарами поставщика и оценены на 131 786 ₽. По позиции № 10 («Тройник DN160/110 45°», 4 шт.) менеджер уточняет наличие и актуальную цену.',
        whatHappensNext:
          paymentOverride === 'paid'
            ? 'Оплаченные 9 позиций передаются в комплектацию. Как только подберём позицию № 10, направим предложение и отдельный счёт на доплату.'
            : 'После подбора последней позиции обновим итог и сформируем финальный счёт на все 10 позиций. При срочной потребности вы уже можете скачать и оплатить предварительный счёт на 9 позиций.',
        actionLevel: paymentOverride === 'paid' ? 'none' : 'optional',
        actionLabel:
          paymentOverride === 'paid'
            ? 'Ожидайте добора 1 позиции'
            : 'Действие по желанию',
        actionText:
          paymentOverride === 'paid'
            ? 'Предварительный счёт оплачен. Как только появится предложение по позиции № 10, оно отобразится здесь.'
            : 'Проверьте 9 подобранных аналогов поставщика. Можно подождать 10-ю позицию или уже оплатить предварительный счёт на 9 позиций.',
        paymentState,
        paymentLabel,
        paymentHint,
        canTogglePayment: true,
        invoiceAvailable: true,
        invoiceScopeLabel: `Предварительный счёт ${rawOrder.invoice.number} (9 из 10 позиций)`,
        invoiceDownloadDisabledReason: null,
        items,
        matchedCount,
        pendingCount,
        totalCount,
        matchedUnits,
        pendingUnits,
        evaluatedTotalKopecks,
        isTotalPreliminary,
        pdfMatchesCurrentTotal: true,
        shippingGroups,
      };

    case 'proposal_ready':
      return {
        stageId,
        stageIndex,
        isDefaultDataset: false,
        headlineStatus: 'Предложение и счёт готовы',
        summaryText: 'Подобраны все 10 позиций — заявка готова к согласованию и оплате.',
        whatHappensNow:
          'Все 10 позиций из вашей заявки сопоставлены с товарами поставщика. Цены и сроки отгрузки зафиксированы в предложении.',
        whatHappensNext:
          paymentOverride === 'paid'
            ? 'Оплата зафиксирована. В ближайшее время менеджер переведёт заказ в этап комплектации и отгрузки.'
            : 'После оплаты счёта мы подтвердим резерв у поставщиков и запустим комплектацию заказа.',
        actionLevel: paymentOverride === 'paid' ? 'none' : 'required',
        actionLabel:
          paymentOverride === 'paid'
            ? 'Оплата получена'
            : 'Требуется ваше действие',
        actionText:
          paymentOverride === 'paid'
            ? 'Спасибо, оплата подтверждена. Ожидайте перевода заказа в комплектацию.'
            : 'Проверьте соответствие всех 10 позиций, скачайте счёт и проведите оплату, чтобы запустить отгрузку.',
        paymentState,
        paymentLabel,
        paymentHint,
        canTogglePayment: true,
        invoiceAvailable: true,
        invoiceScopeLabel: `Счёт ${rawOrder.invoice.number} (учебный PDF)`,
        invoiceDownloadDisabledReason: null,
        items,
        matchedCount,
        pendingCount,
        totalCount,
        matchedUnits,
        pendingUnits,
        evaluatedTotalKopecks,
        isTotalPreliminary: false,
        pdfMatchesCurrentTotal: false,
        shippingGroups,
      };

    case 'fulfillment':
      return {
        stageId,
        stageIndex,
        isDefaultDataset: false,
        headlineStatus: 'Комплектация и отгрузка',
        summaryText:
          'Заказ в работе на складе. Позиции готовятся к отгрузке согласно срокам.',
        whatHappensNow:
          'Товар зарезервирован у поставщиков. 8 позиций комплектуются со сроком 2–3 рабочих дня, 2 позиции (труба DN160 и обратный клапан) — за 5–7 рабочих дней.',
        whatHappensNext:
          'После готовности к отгрузке менеджер согласует с вами доставку или самовывоз и подготовит УПД.',
        actionLevel: 'none',
        actionLabel: 'Действий не требуется',
        actionText:
          'Мы уведомим о готовности партий к отгрузке на buyer@example.com.',
        paymentState,
        paymentLabel,
        paymentHint,
        canTogglePayment: true,
        invoiceAvailable: true,
        invoiceScopeLabel: `Счёт ${rawOrder.invoice.number} (для бухгалтерии)`,
        invoiceDownloadDisabledReason: null,
        items,
        matchedCount,
        pendingCount,
        totalCount,
        matchedUnits,
        pendingUnits,
        evaluatedTotalKopecks,
        isTotalPreliminary: false,
        pdfMatchesCurrentTotal: false,
        shippingGroups,
      };

    case 'completed':
      return {
        stageId,
        stageIndex,
        isDefaultDataset: false,
        headlineStatus: 'Заявка выполнена',
        summaryText: 'Все 10 позиций отгружены и переданы покупателю.',
        whatHappensNow:
          'Поставка по заявке № 853933 завершена. История подбора и документы сохранены в кабинете.',
        whatHappensNext:
          'Вы можете в любой момент скачать счёт для сверки или использовать перечень позиций для повторного заказа.',
        actionLevel: 'none',
        actionLabel: 'Заказ завершён',
        actionText: 'Все этапы обработки и поставки успешно закрыты.',
        paymentState,
        paymentLabel,
        paymentHint,
        canTogglePayment: true,
        invoiceAvailable: true,
        invoiceScopeLabel: `Счёт ${rawOrder.invoice.number} (архив)`,
        invoiceDownloadDisabledReason: null,
        items,
        matchedCount,
        pendingCount,
        totalCount,
        matchedUnits,
        pendingUnits,
        evaluatedTotalKopecks,
        isTotalPreliminary: false,
        pdfMatchesCurrentTotal: false,
        shippingGroups,
      };
  }
}
