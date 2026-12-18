export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#F5F5F5] py-16 px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-[#A1A1AA]">Last updated: December 2026</p>
        <div className="space-y-4 text-sm text-[#A1A1AA] leading-relaxed">
          <p>PrepYatra respects your privacy. We collect only the account, profile, and learning-progress data required to power your placement preparation workspace, mock tests, and leaderboard rankings.</p>
          <p>Your email address, password hash, and private test attempts are never exposed publicly. Leaderboard rankings display only your name, college, and aggregated XP/accuracy metrics.</p>
          <p>For data deletion or privacy requests, contact <span className="text-[#F5F5F5]">support@prepyatra.in</span>.</p>
        </div>
      </div>
    </div>
  );
}
