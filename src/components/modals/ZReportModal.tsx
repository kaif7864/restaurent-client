import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import Modal from '@/components/ui/Modal';
import { FileText, Printer, Download } from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { APP_CONFIG } from '@/config/app.config';

interface ZReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}


const ZReportModal: React.FC<ZReportModalProps> = ({ isOpen, onClose }) => {
  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const restaurantName = useSettingsStore(state => state.settings?.name || APP_CONFIG.name);
  
  const formatCurrency = (amount: number) => `${getCurrencySymbol()}${Number(amount).toFixed(2)}`;

  const { data: report, isLoading } = useQuery({
    queryKey: ['z-report'],
    queryFn: async () => {
      const res = await api.get('/analytics/z-report');
      return res.data.data;
    },
    enabled: isOpen
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Z-Report (End of Day)">
      {isLoading ? (
        <div className="flex justify-center p-8">
          <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : report ? (
        <div className="space-y-6 pb-4" id="z-report-content">
            <div className="text-center border-b border-border-default pb-6">
              <h2 className="text-2xl font-black font-display text-content-primary">{restaurantName}</h2>
              <p className="text-content-secondary mt-1">Z-Report / End of Day</p>
              <p className="text-sm text-content-muted mt-2">Generated on: {new Date().toLocaleString()}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-surface-bg p-4 rounded-xl border border-border-default">
                <p className="text-sm font-bold text-content-muted uppercase tracking-wider">Gross Sales</p>
                <p className="text-2xl font-black text-content-primary mt-1">{formatCurrency(report.grossSales)}</p>
              </div>
              <div className="bg-surface-bg p-4 rounded-xl border border-border-default">
                <p className="text-sm font-bold text-content-muted uppercase tracking-wider">Net Sales</p>
                <p className="text-2xl font-black text-content-primary mt-1">{formatCurrency(report.netSales)}</p>
              </div>
              <div className="bg-surface-bg p-4 rounded-xl border border-border-default">
                <p className="text-sm font-bold text-content-muted uppercase tracking-wider">Tax Collected</p>
                <p className="text-xl font-bold text-content-primary mt-1">{formatCurrency(report.taxTotal)}</p>
              </div>
              <div className="bg-surface-bg p-4 rounded-xl border border-border-default">
                <p className="text-sm font-bold text-content-muted uppercase tracking-wider">Tips Collected</p>
                <p className="text-xl font-bold text-content-primary mt-1">{formatCurrency(report.tipsTotal)}</p>
              </div>
            </div>

            <div className="bg-surface-bg rounded-xl border border-border-default overflow-hidden">
              <div className="px-4 py-3 bg-surface-elevated border-b border-border-default">
                <h3 className="font-bold text-content-primary">Payment Methods</h3>
              </div>
              <div className="divide-y divide-border-default">
                {Object.entries(report.paymentsByMethod || {}).map(([method, amount]: any) => (
                  <div key={method} className="px-4 py-3 flex justify-between items-center">
                    <span className="capitalize text-content-secondary font-medium">{method.replace('_', ' ')}</span>
                    <span className="font-bold text-content-primary">{formatCurrency(amount)}</span>
                  </div>
                ))}
                {Object.keys(report.paymentsByMethod || {}).length === 0 && (
                  <div className="px-4 py-3 text-content-muted text-center">No payments recorded today</div>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center bg-brand-primary/10 p-4 rounded-xl border border-brand-primary/20">
              <span className="font-bold text-brand-primary text-lg">Total Received</span>
              <span className="font-black text-brand-primary text-2xl">{formatCurrency(report.totalReceived)}</span>
            </div>

            <div className="flex justify-end gap-3 mt-8 print:hidden">
              <button 
                onClick={onClose}
                className="px-4 py-2 bg-surface-bg text-content-primary border border-border-default rounded-lg hover:bg-surface-elevated transition-colors font-bold"
              >
                Close
              </button>
              <button 
                onClick={handlePrint}
                className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-colors font-bold flex items-center gap-2 shadow-sm"
              >
                <Printer className="w-4 h-4" /> Print Z-Report
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center text-status-error p-8">Failed to load report data.</div>
        )}
    </Modal>
  );
};

export default ZReportModal;
