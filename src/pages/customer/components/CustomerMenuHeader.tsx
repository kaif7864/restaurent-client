import React from 'react';
import { LogOut, Search } from 'lucide-react';

interface CustomerMenuHeaderProps {
  tableId: string;
  customerSession: { name: string };
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  categories: any[];
  activeCategory: string;
  setActiveCategory: (val: string) => void;
  onLogout: () => void;
}

export const CustomerMenuHeader: React.FC<CustomerMenuHeaderProps> = ({
  tableId,
  customerSession,
  searchQuery,
  setSearchQuery,
  categories,
  activeCategory,
  setActiveCategory,
  onLogout
}) => {
  return (
    <div className="sticky top-0 z-20 flex flex-col">
      {/* Header */}
      <div className="bg-brand-primary text-white p-4 shadow-md z-10 relative">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h1 className="text-xl font-display font-bold">Savory</h1>
            <p className="text-xs text-white/80 font-medium tracking-wider uppercase">Table {tableId.slice(0, 4)} • {customerSession.name}</p>
          </div>
          <button onClick={onLogout} className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
          <input
            type="text"
            placeholder="Search delicious food..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/20 border border-white/30 rounded-xl py-2 pl-9 pr-4 text-sm text-white placeholder:text-white/60 focus:outline-none focus:bg-white/30 transition-colors"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="bg-white border-b border-border-default shadow-sm z-0 relative">
        <div className="flex overflow-x-auto p-3 gap-2 custom-scrollbar hide-scrollbar">
          {['All', ...Array.from(new Set(categories.map(c => c.name)))].map(cat => (
            <button
              key={cat as string}
              onClick={() => setActiveCategory(cat as string)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${activeCategory === cat
                  ? 'bg-brand-primary text-white shadow-md'
                  : 'bg-surface-elevated text-content-secondary hover:bg-surface-input'
                }`}
            >
              {cat as string}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
