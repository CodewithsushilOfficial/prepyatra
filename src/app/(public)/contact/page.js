'use client';

import { useState } from 'react';
import { Mail, MessageSquare, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', email: '', subject: '', message: '' });
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#F5F5F5] py-16 px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Contact & Support</h1>
          <p className="text-sm text-[#A1A1AA] mt-2">
            Have questions about PrepYatra, Aptitude Arena, or your account? Reach out to our team.
          </p>
        </div>

        {sent ? (
          <div className="rounded-[15px] border border-emerald-500/30 bg-emerald-500/10 p-6 flex items-center gap-3 text-sm text-emerald-300">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Thank you! Your message has been received. We will get back to you shortly.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-[15px] border border-[#26282E] bg-[#101010] p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-[#A1A1AA]">Full Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" placeholder="Your name" />
              </div>
              <div>
                <label className="text-xs text-[#A1A1AA]">Email</label>
                <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="text-xs text-[#A1A1AA]">Subject</label>
              <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" placeholder="How can we help?" />
            </div>
            <div>
              <label className="text-xs text-[#A1A1AA]">Message</label>
              <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" placeholder="Describe your question or feedback..." />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-sm font-medium inline-flex items-center gap-2">
              <MessageSquare className="w-4 h-4" /> Send Message
            </button>
          </form>
        )}

        <div className="rounded-[15px] border border-[#26282E] bg-[#101010] p-5 flex items-center gap-3 text-sm text-[#A1A1AA]">
          <Mail className="w-4 h-4 text-orange-500" />
          <span>Direct support: <strong className="text-[#F5F5F5]">support@prepyatra.in</strong></span>
        </div>
      </div>
    </div>
  );
}
