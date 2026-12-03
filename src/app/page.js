import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import { HeroSection } from '@/components/landing/HeroSection';
import { ProblemAndIntroSection } from '@/components/landing/ProblemAndIntroSection';
import { FeaturesAndMethodSection } from '@/components/landing/FeaturesAndMethodSection';
import { PatternsAndDashboardSection } from '@/components/landing/PatternsAndDashboardSection';
import { AudienceAndComparisonSection } from '@/components/landing/AudienceAndComparisonSection';
import { FounderAndCommunitySection } from '@/components/landing/FounderAndCommunitySection';
import { FaqAndCtaSection } from '@/components/landing/FaqAndCtaSection';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <ProblemAndIntroSection />
        <FeaturesAndMethodSection />
        <PatternsAndDashboardSection />
        <AudienceAndComparisonSection />
        <FounderAndCommunitySection />
        <FaqAndCtaSection />
      </main>
      <Footer />
    </div>
  );
}
