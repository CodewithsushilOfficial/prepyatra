'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminLandingPageEditor() {
  return (
    <AdminModulePage
      title="Landing Page Settings"
      description="Manage landing page hero, CTAs, and site settings stored in PostgreSQL."
      moduleName="settings"
      columns={[
        { key: 'key', label: 'Setting Key', render: (r) => <span className="font-semibold text-[#22C55E]">{r.key}</span> },
        { key: 'value', label: 'Value', render: (r) => JSON.stringify(r.value) },
      ]}
      fields={[
        { name: 'key', label: 'Setting Key', required: true, placeholder: 'e.g. hero_heading' },
        { name: 'value', label: 'Value (text)', required: true },
      ]}
    />
  );
}
