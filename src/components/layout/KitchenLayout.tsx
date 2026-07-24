import React from 'react';
import { Outlet } from 'react-router-dom';
import KitchenSidebar from './KitchenSidebar';
import Topbar from './Topbar';

import { ErrorBoundary } from '../common/ErrorBoundary';

const KitchenLayout = () => {
  return (
    <div className="flex min-h-screen bg-surface-bg font-sans">
      <KitchenSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto relative">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
};

export default KitchenLayout;
