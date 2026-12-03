'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';

const SEGMENT_LABELS = {
  admin: 'Admin',
  dashboard: 'Dashboard',
  analytics: 'Analytics',
  content: 'All Content',
  categories: 'Categories',
  sheets: 'DSA Sheets',
  new: 'Create New',
  edit: 'Edit',
  hierarchy: 'Content Hierarchy',
  sections: 'Sections',
  topics: 'Topics',
  subtopics: 'Subtopics',
  questions: 'Question Bank',
  duplicates: 'Duplicate Questions',
  archived: 'Archived Questions',
  import: 'Bulk CSV Import',
  csv: 'CSV Upload',
  history: 'Import History',
  companies: 'Company Wise DSA',
  patterns: '20 DSA Patterns',
  packages: 'Package Wise DSA',
  playlists: 'Playlists',
  subjects: 'Core Subjects',
  chapters: 'Subject Chapters',
  resources: 'Resources',
  roles: 'Role Wise',
  'interview-questions': 'Interview Questions',
  'hr-questions': 'HR Questions',
  'email-templates': 'Cold Email Templates',
  notes: 'Cool Notes',
  'resume-templates': 'Resume Templates',
  users: 'Students & Users',
  activity: 'Activity',
  website: 'Website Content',
  'landing-page': 'Landing Page',
  navigation: 'Navigation',
  announcements: 'Announcements',
  'featured-content': 'Featured Content',
  'activity-logs': 'Activity Logs',
  revisions: 'Content Revisions',
  media: 'Media Library',
  settings: 'Settings',
  profile: 'Admin Profile',
};

export default function AdminBreadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  const crumbs = segments.map((seg, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/');
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(seg);
    const label = isUuid ? 'Details' : SEGMENT_LABELS[seg] || seg.replace(/-/g, ' ');
    return { href, label, isLast: index === segments.length - 1 };
  });

  return (
    <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-xs">
      <Link
        href="/admin/dashboard"
        className="text-[#A1A1AA] hover:text-white transition-colors flex items-center"
        title="Admin Dashboard"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>
      {crumbs.map((crumb) => (
        <span key={crumb.href} className="flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-[#52525B]" />
          {crumb.isLast ? (
            <span className="font-medium text-white capitalize">{crumb.label}</span>
          ) : (
            <Link
              href={crumb.href}
              className="text-[#A1A1AA] hover:text-white transition-colors capitalize"
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
