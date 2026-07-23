import React from 'react';
import { Package, AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/Card';

// Placeholder data — will be replaced with API data in future phase
const MOCK_INVENTORY = [
  { id: '1', name: 'Tomatoes', unit: 'kg', stock: 5, minStock: 10, category: 'Vegetables' },
  { id: '2', name: 'Chicken Breast', unit: 'kg', stock: 12, minStock: 8, category: 'Meat' },
  { id: '3', name: 'Olive Oil', unit: 'L', stock: 2, minStock: 5, category: 'Oils' },
  { id: '4', name: 'Pasta', unit: 'kg', stock: 8, minStock: 5, category: 'Dry Goods' },
  { id: '5', name: 'Cheese', unit: 'kg', stock: 3, minStock: 4, category: 'Dairy' },
  { id: '6', name: 'Basil', unit: 'bunch', stock: 6, minStock: 3, category: 'Herbs' },
];

const KitchenInventoryPage = () => {
  const lowStock = MOCK_INVENTORY.filter(i => i.stock < i.minStock);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-content-primary flex items-center gap-3">
          <div className="p-2 bg-brand-primary/10 rounded-xl">
            <Package className="w-6 h-6 text-brand-primary" />
          </div>
          Kitchen Inventory
        </h1>
        <p className="text-content-secondary text-sm mt-1 font-medium">
          Current ingredient stock levels
        </p>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="flex items-start gap-3 bg-status-warning-bg border border-status-warning/20 rounded-xl px-4 py-3">
          <AlertTriangle className="w-5 h-5 text-status-warning shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-status-warning">Low Stock Alert</p>
            <p className="text-sm text-content-secondary mt-0.5">
              {lowStock.map(i => i.name).join(', ')} — are running below minimum levels. Notify the manager.
            </p>
          </div>
        </div>
      )}

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MOCK_INVENTORY.map(item => {
          const isLow = item.stock < item.minStock;
          const pct = Math.min((item.stock / item.minStock) * 100, 100);
          return (
            <Card key={item.id} className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-content-primary">{item.name}</p>
                  <p className="text-xs text-content-muted mt-0.5">{item.category}</p>
                </div>
                {isLow && (
                  <span className="text-xs font-bold px-2 py-1 rounded-lg bg-status-warning-bg text-status-warning border border-status-warning/20">
                    Low Stock
                  </span>
                )}
              </div>

              {/* Stock bar */}
              <div>
                <div className="flex justify-between text-sm font-semibold mb-1.5">
                  <span className={isLow ? 'text-status-warning' : 'text-status-success'}>
                    {item.stock} {item.unit}
                  </span>
                  <span className="text-content-muted">Min: {item.minStock} {item.unit}</span>
                </div>
                <div className="w-full h-2 bg-surface-elevated rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${isLow ? 'bg-status-warning' : 'bg-status-success'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <p className="text-xs text-content-muted text-center pt-4">
        ⚠️ This is showing sample data. Backend inventory API will be connected in the next phase.
      </p>
    </div>
  );
};

export default KitchenInventoryPage;
