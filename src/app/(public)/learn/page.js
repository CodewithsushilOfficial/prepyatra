import Link from 'next/link';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';

const modules = [
  { title: 'DSA Playlists', desc: 'Curated video playlists from top educators.', href: '/dashboard/dsa-playlists' },
  { title: 'Core Subjects', desc: 'DBMS, Operating Systems, Computer Networks, OOPS.', href: '/dashboard/core-subjects' },
  { title: 'System Design Playlists', desc: 'HLD & LLD architecture playlists.', href: '/dashboard/system-design-playlists' },
];

export default function PublicLearnPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1 mx-auto max-w-6xl px-6 py-16 w-full">
        <h1 className="font-display text-3xl font-extrabold">
          Start <span className="text-[var(--pri)]">Learning</span>
        </h1>
        <p className="mt-2 text-sm text-[var(--mute)]">
          Master Core CS fundamentals, DSA playlists, and System Design.
        </p>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {modules.map((m) => (
            <Link
              key={m.title}
              href={m.href}
              className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6 hover:border-[var(--pri)] transition-colors"
            >
              <h2 className="font-display text-lg font-bold">{m.title}</h2>
              <p className="mt-2 text-sm text-[var(--mute)]">{m.desc}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
