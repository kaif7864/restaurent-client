export const APP_CONFIG = {
  // ── IDENTITY ──
  name:        'Savory',
  tagline:     'Restaurant Management, Simplified',
  description: 'One platform for your entire restaurant operation',
  version:     '1.0.0',
  logo:        '/assets/logo.svg',
  favicon:     '/assets/favicon.ico',

  // ── CONTACT ──
  supportEmail: 'support@savory.app',
  website:      'https://savory.app',

  // ── BUSINESS RULES ──
  currency:     'INR',
  currencySymbol: '₹',
  timezone:     'Asia/Kolkata',
  dateFormat:   'DD/MM/YYYY',
  timeFormat:   'HH:mm',
  taxRate:      0.05, // 5% default tax

  // ── PAGINATION ──
  defaultPageSize: 20,
  maxPageSize:     100,

  // ── SESSION ──
  sessionTimeout:    15 * 60 * 1000,
  refreshThreshold:   5 * 60 * 1000,

  // ── FEATURE FLAGS ──
  features: {
    reservations:   true,
    inventory:      true,
    kds:            true,
    crm:            false,
    payroll:        false,
    ai:             false,
    customerApp:    false,
    multiOutlet:    false,
    offlineMode:    true,
  },

  // ── KDS SETTINGS ──
  kds: {
    warningTimeMinutes:  10,
    criticalTimeMinutes: 20,
    refreshInterval:    5000,
  },

  // ── TOAST ──
  toast: {
    duration: 4000,
    position: 'top-center' as const,
  },
} as const;

export type AppConfig = typeof APP_CONFIG;
