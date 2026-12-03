import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl px-6 py-16">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
          About <span className="text-[var(--pri)]">PrepYatra</span>
        </h1>
        <p className="mt-4 text-base text-[var(--mute)] leading-relaxed">
          PrepYatra is a centralized placement preparation platform built for students from every college.
          Our mission is to bring curated DSA sheets, Core CS fundamentals, SQL practice, System Design,
          and interview resources into one calm, focused, distraction-free workspace.
        </p>
      </main>
      <Footer />
    </div>
  );
}
