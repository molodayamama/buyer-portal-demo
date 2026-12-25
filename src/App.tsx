import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import rawOrderJson from './data/order.json';
import { DemoStateBar } from './components/DemoStateBar';
import { ItemsSection } from './components/ItemsSection';
import { OrderHeader } from './components/OrderHeader';
import { RequisitesSection } from './components/RequisitesSection';
import { StatusTracker } from './components/StatusTracker';
import { buildOrderViewModel, DEMO_SCENARIOS } from './domain/orderLifecycle';
import type { ProcessingStageId, RawOrderData } from './domain/orderTypes';
import { resolvePublicAssetUrl } from './utils/format';

const orderData = rawOrderJson as RawOrderData;

export function App() {
  // Default state matches order.json verbatim: stage = matching (9/10), payment = unpaid
  const [stageId, setStageId] = useState<ProcessingStageId>('matching');
  const [paymentOverride, setPaymentOverride] = useState<'unpaid' | 'paid'>(
    orderData.paymentStatus,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleSelectStage = (nextStage: ProcessingStageId) => {
    setStageId(nextStage);
    const scenario = DEMO_SCENARIOS.find((s) => s.id === nextStage);
    if (scenario) {
      setPaymentOverride(scenario.defaultPaymentOverride);
    }
  };

  const handleReset = () => {
    setStageId('matching');
    setPaymentOverride(orderData.paymentStatus);
  };

  const viewModel = useMemo(
    () => buildOrderViewModel(orderData, stageId, paymentOverride),
    [stageId, paymentOverride],
  );

  const invoicePdfUrl = resolvePublicAssetUrl(orderData.invoice.url);

  const handleDownloadInvoice = () => {
    showToast(`Скачивание счёта ${orderData.invoice.number} (${orderData.invoice.filename})`);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <DemoStateBar
        stageId={stageId}
        paymentOverride={paymentOverride}
        canTogglePayment={viewModel.canTogglePayment}
        isDefaultDataset={viewModel.isDefaultDataset}
        onSelectStage={handleSelectStage}
        onTogglePayment={setPaymentOverride}
        onReset={handleReset}
      />

      <main className="mx-auto max-w-[1200px] space-y-4 px-4 py-5 sm:space-y-5 sm:px-6 sm:py-7">
        <OrderHeader
          order={orderData}
          viewModel={viewModel}
          invoicePdfUrl={invoicePdfUrl}
          onDownloadInvoice={handleDownloadInvoice}
        />

        <StatusTracker order={orderData} viewModel={viewModel} />

        <ItemsSection order={orderData} viewModel={viewModel} />

        <RequisitesSection
          order={orderData}
          viewModel={viewModel}
          invoicePdfUrl={invoicePdfUrl}
          onCopySuccess={showToast}
          onDownloadInvoice={handleDownloadInvoice}
        />

        <footer className="flex flex-col gap-1 border-t border-[var(--border-subtle)] pt-4 pb-8 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            Прототип кабинета покупателя — Заявка № {orderData.number}
          </div>
          <div>
            Учебные данные. Документ и реквизиты не предназначены для реальных платежей.
          </div>
        </footer>
      </main>

      {/* Non-blocking status toast */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6"
      >
        <div
          className={`toast-enter flex items-center gap-2 rounded-lg border border-[var(--ink-primary)]/15 bg-[var(--ink-primary)] px-4 py-2.5 text-xs font-medium text-white shadow-lg ${
            toastMessage
              ? 'translate-y-0 opacity-100'
              : 'translate-y-3 opacity-0'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#72d6a0]" />
          <span>{toastMessage ?? ''}</span>
        </div>
      </div>
    </div>
  );
}

export default App;
