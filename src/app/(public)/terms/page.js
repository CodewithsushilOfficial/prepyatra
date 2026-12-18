export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#F5F5F5] py-16 px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
        <p className="text-sm text-[#A1A1AA]">Last updated: December 2026</p>
        <div className="space-y-4 text-sm text-[#A1A1AA] leading-relaxed">
          <p>By using PrepYatra, you agree to use the platform for personal educational and placement preparation purposes.</p>
          <p>Attempting to manipulate mock test timers, bypass authentication, or scrape proprietary platform data is prohibited and may result in account suspension.</p>
          <p>All learning resources, sheets, and mock tests are provided as-is to support your interview preparation.</p>
        </div>
      </div>
    </div>
  );
}
