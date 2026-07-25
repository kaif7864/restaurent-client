import React, { useState } from 'react';
import { UtensilsCrossed, Smartphone, User, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

interface CustomerWelcomeProps {
  tableId: string;
  onVerified: (data: { name: string; phone: string; token: string }) => void;
}

const CustomerWelcome: React.FC<CustomerWelcomeProps> = ({ tableId, onVerified }) => {
  const [step, setStep] = useState<'info' | 'otp' | 'occupied'>('info');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.length < 10) {
      toast.error('Please enter a valid name and phone number');
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await axios.post('/api/v1/customer/send-otp', { phone });
      if (res.data.success) {
        setStep('otp');
        toast.success('OTP sent to your phone number');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) { 
      toast.error('Please enter a valid 6-digit OTP.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.post('/api/v1/customer/verify-otp', {
        tableId,
        phone,
        name,
        otp
      });

      if (res.data.success) {
        toast.success('Verified successfully!');
        onVerified({
          name,
          phone,
          token: res.data.data.token,
        });
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Verification failed';
      if (errorMsg.includes('occupied')) {
        setStep('occupied');
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface-card rounded-3xl shadow-xl overflow-hidden border border-border-default">
        {/* Header */}
        <div className="bg-brand-primary p-8 text-center text-white">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-4">
            <UtensilsCrossed className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-display font-bold">Welcome to Savory</h1>
          <p className="text-white/80 mt-1">Scan to Order • Table {tableId.slice(0, 4)}</p>
        </div>

        <div className="p-6">
          {step === 'occupied' ? (
            <div className="text-center space-y-4 animate-in zoom-in-95 duration-300 py-4">
              <div className="w-16 h-16 bg-status-error-bg rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-status-error text-3xl">❌</span>
              </div>
              <h2 className="text-xl font-bold text-content-primary">Table Occupied</h2>
              <p className="text-sm text-content-secondary px-2 pb-4">
                This table is currently being served to another guest. <br/><br/>
                Please wait or ask the waiter for assistance.
              </p>
              <button 
                onClick={() => setStep('info')}
                className="w-full py-3.5 bg-surface-elevated border border-border-default text-content-primary rounded-xl font-bold shadow-sm hover:bg-surface-input transition-colors"
              >
                OK (Go Back)
              </button>
            </div>
          ) : step === 'info' ? (
            <form onSubmit={handleSendOtp} className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="text-center mb-6">
                <h2 className="text-lg font-semibold text-content-primary">Let's get started</h2>
                <p className="text-sm text-content-secondary">Please enter your details to view the menu</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-content-primary flex items-center gap-2">
                  <User className="w-4 h-4" /> Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full px-4 py-3 bg-surface-input border border-border-default rounded-xl text-content-primary focus:outline-none focus:border-brand-primary transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-content-primary flex items-center gap-2">
                  <Smartphone className="w-4 h-4" /> Phone Number
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-border-default bg-surface-elevated text-content-secondary">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="98765 43210"
                    maxLength={10}
                    className="w-full px-4 py-3 bg-surface-input border border-border-default rounded-r-xl text-content-primary focus:outline-none focus:border-brand-primary transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-brand-primary text-white rounded-xl font-semibold hover:bg-brand-secondary transition-all shadow-md mt-6 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Sending OTP...' : 'Continue'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck className="w-6 h-6 text-brand-primary" />
                </div>
                <h2 className="text-lg font-semibold text-content-primary">Verify your number</h2>
                <p className="text-sm text-content-secondary">
                  We've sent a 6-digit code to <br/>
                  <span className="font-medium text-content-primary">+91 {phone}</span>
                </p>
              </div>

              <div className="space-y-1.5 text-center">
                <input
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  maxLength={6}
                  className="w-full text-center tracking-[0.5em] font-mono text-2xl px-4 py-4 bg-surface-input border border-border-default rounded-xl text-content-primary focus:outline-none focus:border-brand-primary transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="w-full py-3.5 bg-brand-primary text-white rounded-xl font-semibold hover:bg-brand-secondary transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setStep('info')}
                  className="text-sm text-brand-primary hover:underline"
                >
                  Change phone number
                </button>
              </div>
            </form>
          )}
        </div>
        
        <div className="bg-surface-elevated p-4 text-center border-t border-border-default">
          <p className="text-xs text-content-muted flex items-center justify-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Secure Order System
          </p>
        </div>
      </div>
    </div>
  );
};

export default CustomerWelcome;
