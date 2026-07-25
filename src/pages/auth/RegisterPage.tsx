import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '@/config/app.config';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/authStore';
import { Store, Loader2 } from 'lucide-react';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    restaurantName: '',
    ownerName: '',
    email: '',
    phone: '',
    password: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.phone.length !== 10) {
      setError('Phone number must be exactly 10 digits');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      const response = await authService.register(formData);
      if (response.success) {
        // Automatically login after successful registration
        login(response.data.user, response.data.token);
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-bg p-4 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-brand-primary/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-brand-secondary/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="w-full max-w-lg bg-surface-card rounded-2xl shadow-modal border border-border-default p-8 relative z-10 my-8">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-brand-primary rounded-xl flex items-center justify-center mb-4 shadow-elevated">
            <Store className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-content-primary text-center">
            Set up your Restaurant
          </h1>
          <p className="text-content-secondary mt-2 text-center">
            Join {APP_CONFIG.name} and manage everything in one place.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-status-error-bg border border-status-error/30 rounded-lg text-status-error text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-content-secondary mb-1.5">
                Restaurant Name
              </label>
              <input
                type="text"
                name="restaurantName"
                required
                value={formData.restaurantName}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-surface-input border border-border-strong rounded-lg text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
                placeholder="The Grand Cafe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-content-secondary mb-1.5">
                Your Full Name
              </label>
              <input
                type="text"
                name="ownerName"
                required
                value={formData.ownerName}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-surface-input border border-border-strong rounded-lg text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-content-secondary mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-surface-input border border-border-strong rounded-lg text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
              placeholder="admin@restaurant.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-content-secondary mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              required
              maxLength={10}
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
              className="w-full px-4 py-2.5 bg-surface-input border border-border-strong rounded-lg text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
              placeholder="9876543210"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-content-secondary mb-1.5">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              minLength={6}
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-surface-input border border-border-strong rounded-lg text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
              placeholder="Min. 6 characters"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center py-2.5 px-4 bg-brand-primary hover:bg-brand-secondary text-white rounded-lg font-medium shadow-card transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-4"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-content-muted">
          Already have an account?{' '}
          <a href="/login" className="font-medium text-brand-primary hover:text-brand-secondary">
            Sign in here
          </a>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
