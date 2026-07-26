import React from 'react';
import TransferTableModal from '@/components/modals/TransferTableModal';
import CashfreeModal from '@/components/modals/CashfreeModal';
import PrintBillModal from '@/components/modals/PrintBillModal';
import { useCheckout } from './hooks/useCheckout';
import { CheckoutSessionsList } from './components/CheckoutSessionsList';
import { CheckoutPaymentPanel } from './components/CheckoutPaymentPanel';

const CheckoutPage = () => {
  const {
    formatCurrency,
    getCurrencySymbol,
    selectedSessionId,
    setSelectedSessionId,
    paymentMethod,
    setPaymentMethod,
    paymentAmount,
    setPaymentAmount,
    parsedPaymentAmount,
    searchQuery,
    setSearchQuery,
    discountPercent,
    setDiscountPercent,
    tipAmount,
    setTipAmount,
    selectedItemsForPayment,
    isTransferModalOpen,
    setIsTransferModalOpen,
    isCashfreeModalOpen,
    setIsCashfreeModalOpen,
    isPrintModalOpen,
    setIsPrintModalOpen,
    isLoading,
    payDirectOrder,
    generateBill,
    processPayment,
    closeTable,
    cancelSession,
    directOrders,
    selectedSession,
    selectedDirectOrder,
    activeBill,
    sessionTotal,
    sessionSubtotal,
    sessionTax,
    totalPaid,
    remainingAmount,
    toggleItemSelection,
    filteredSessions,
    allActiveOrders,
    onCashfreeSuccess
  } = useCheckout();

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-surface-bg gap-6 p-6">
      <CheckoutSessionsList
        isLoading={isLoading}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filteredSessions={filteredSessions}
        directOrders={directOrders}
        selectedSessionId={selectedSessionId}
        setSelectedSessionId={setSelectedSessionId}
        formatCurrency={formatCurrency}
        cancelSession={cancelSession}
      />

      <CheckoutPaymentPanel
        selectedSession={selectedSession}
        selectedDirectOrder={selectedDirectOrder}
        activeBill={activeBill}
        allActiveOrders={allActiveOrders}
        sessionTotal={sessionTotal}
        sessionSubtotal={sessionSubtotal}
        sessionTax={sessionTax}
        totalPaid={totalPaid}
        remainingAmount={remainingAmount}
        formatCurrency={formatCurrency}
        getCurrencySymbol={getCurrencySymbol}
        selectedItemsForPayment={selectedItemsForPayment}
        toggleItemSelection={toggleItemSelection}
        discountPercent={discountPercent}
        setDiscountPercent={setDiscountPercent}
        tipAmount={tipAmount}
        setTipAmount={setTipAmount}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        paymentAmount={paymentAmount}
        setPaymentAmount={setPaymentAmount}
        parsedPaymentAmount={parsedPaymentAmount}
        setIsTransferModalOpen={setIsTransferModalOpen}
        setIsPrintModalOpen={setIsPrintModalOpen}
        generateBill={generateBill}
        processPayment={processPayment}
        closeTable={closeTable}
        cancelSession={cancelSession}
        payDirectOrder={payDirectOrder}
        setIsCashfreeModalOpen={setIsCashfreeModalOpen}
      />

      {selectedSession && (
        <TransferTableModal
          isOpen={isTransferModalOpen}
          onClose={() => setIsTransferModalOpen(false)}
          sessionId={selectedSession.id}
          currentTableName={selectedSession.table?.name || 'Unknown'}
        />
      )}

      {/* BUG 16: Use memoized onCashfreeSuccess callback to prevent interval leaks */}
      {isCashfreeModalOpen && (
        <CashfreeModal
          isOpen={isCashfreeModalOpen}
          onClose={() => setIsCashfreeModalOpen(false)}
          amount={parsedPaymentAmount || remainingAmount}
          billId={activeBill?.id}
          onSuccess={onCashfreeSuccess}
        />
      )}

      {(activeBill || selectedDirectOrder || selectedSession) && (
        <PrintBillModal
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
          bill={activeBill}
          session={selectedSession}
          directOrder={selectedDirectOrder}
          allActiveOrders={allActiveOrders}
          table={selectedSession?.table}
          orderType={selectedSession?.orderType || selectedDirectOrder?.type || 'dine_in'}
        />
      )}
    </div>
  );
};

export default CheckoutPage;
