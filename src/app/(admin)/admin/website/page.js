'use client';

import Link from 'next/link';
import { Layout, Navigation, Star, Megaphone } from 'lucide-react';

const WEBSITE_CARDS = [
  { title: 'Landing Page', desc: 'Edit hero heading, CTA, and feature sections.', href: '/admin/website/landing-page', icon: Layout },
  { title: 'Navigation', desc: 'Manage header and footer navigation links.', href: '/admin/website/navigation', icon: Navigation },
  { title: 'Featured Sheets', desc: 'Select featured sheets and playlists for homepage.', href: '/admin/website/featured-content', icon: Star },
  { title: 'Announcements', desc: 'Publish platform-wide banners and announcements.', href: '/admin/website/announcements', icon: Megaphone },
];

export default function AdminWebsitePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Website Content Management</h1>
        <p className="text-sm text-[#A1A1AA] mt-1">
          Manage public landing page, navigation, featured content, and announcements.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {WEBSITE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5 hover:border-[#22C55E]/60 transition-colors"
            >
              <Icon className="h-5 w-5 text-[#22C55E] mb-3" />
              <h2 className="text-base font-bold text-white">{card.title}</h2>
              <p className="text-xs text-[#A1A1AA] mt-1">{card.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
