'use client';

import { SettingsForm } from '@/components/admin/settings/SettingsForm';

export default function SettingsPage() {
  return (
    <div className="p-4 md:p-8">
      <h1 className="text-3xl font-bold font-headline mb-6">Account Settings</h1>
      
      <div className="space-y-8">
        <SettingsForm />
      </div>
    </div>
  );
}
