import React from 'react';
import { Card } from '@/components/ui/Card';
import { Settings } from 'lucide-react';

const SettingsPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Restaurant Settings</h1>
          <p className="text-content-secondary">Configure your restaurant preferences.</p>
        </div>
      </div>

      <Card>
        <div className="flex flex-col items-center justify-center py-12 text-content-muted text-center space-y-4">
          <Settings className="w-16 h-16 opacity-20" />
          <div>
            <h3 className="text-lg font-bold text-content-primary mb-1">Configuration</h3>
            <p>Settings for tax, receipt printing, and general preferences are coming soon.</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;
