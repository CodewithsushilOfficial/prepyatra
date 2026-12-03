'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminMediaLibraryPage() {
  return (
    <AdminModulePage
      title="Media Library"
      description="Manage uploaded images, thumbnails, logos, diagrams, and attachments."
      moduleName="media"
      columns={[
        { key: 'fileName', label: 'File Name', render: (r) => <span className="font-semibold">{r.fileName}</span> },
        { key: 'fileType', label: 'Type' },
        { key: 'fileSize', label: 'Size (bytes)' },
        { key: 'createdAt', label: 'Uploaded', render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      fields={[
        { name: 'fileName', label: 'File Name', required: true },
        { name: 'fileType', label: 'MIME Type', required: true, placeholder: 'image/png' },
        { name: 'storageUrl', label: 'Storage URL', required: true, placeholder: 'https://...' },
      ]}
    />
  );
}
