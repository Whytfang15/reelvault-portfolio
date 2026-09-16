'use client';

import React, { useState } from 'react';
import { Mail, Send, CheckCircle2, Youtube, Twitter, Instagram, Linkedin, ArrowRight, Sparkles, MapPin, Clock, Calendar } from 'lucide-react';
import { SiteSettings, DEFAULT_SITE_SETTINGS } from '@/lib/supabase-client';

interface ContactSectionProps {
  settings?: SiteSettings;
}

export function ContactSection({ settings }: ContactSectionProps) {
  const current = settings || DEFAULT_SITE_SETTINGS;
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    projectType: 'YouTube Long-Form (10-25 min)',
    videoLink: '',
    budget: '$500 - $1,500 / video',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <section id="contact" className="py-16 sm:py-24 bg-[#141414] border-t border-white/[0.08] relative select-none">
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
          {/* Left info column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <span className="w-4 h-4 rounded bg-[#008CFF] text-white flex items-center justify-center font-netflix text-[10px] font-black flex-shrink-0">
                  {current.logo_letter || 'F'}
                </span>
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#008CFF] font-netflix">
                  {current.contact_kicker || 'GET STARTED • COMMISSION SHIVAM'}
                </span>
              </div>
              <h2 className="font-netflix text-2xl xs:text-3xl sm:text-5xl font-black text-white tracking-wide uppercase leading-tight">
                {current.contact_headline || 'Ready To Skyrocket Your Retention?'}
              </h2>
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                {current.contact_subheadline || 'Currently taking on select YouTube channels, video essay creators, and studio productions for Q3-Q4. Drop your project timeline and footage links below.'}
              </p>
            </div>

            {/* Direct Email Card */}
            <div className="p-4 sm:p-5 rounded-lg bg-[#181818] border border-white/[0.08] shadow-xl flex items-center justify-between">
              <div className="flex items-center space-x-3 sm:space-x-3.5">
                <div className="w-10 h-10 rounded bg-[#008CFF]/20 border border-[#008CFF]/40 text-[#008CFF] flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] sm:text-[11px] text-zinc-400 font-bold uppercase tracking-wider block">
                    Direct Studio Email
                  </span>
                  <a
                    href={`mailto:${current.contact_email || 'shivam.workroom@gmail.com'}`}
                    className="text-xs sm:text-sm font-semibold text-white hover:text-[#008CFF] transition-colors break-all"
                  >
                    {current.contact_email || 'shivam.workroom@gmail.com'}
                  </a>
                </div>
              </div>
            </div>

            {/* Location & Response info cards */}
            <div className="grid grid-cols-2 gap-3">
              {current.contact_location && (
                <div className="p-3 rounded bg-[#181818] border border-white/5 space-y-1">
                  <div className="flex items-center space-x-1.5 text-zinc-400 text-xs">
                    <MapPin className="w-3.5 h-3.5 text-[#008CFF]" />
                    <span className="font-semibold text-zinc-300">Base</span>
                  </div>
                  <p className="text-xs text-zinc-400 truncate">{current.contact_location}</p>
                </div>
              )}
              {current.contact_response_time && (
                <div className="p-3 rounded bg-[#181818] border border-white/5 space-y-1">
                  <div className="flex items-center space-x-1.5 text-zinc-400 text-xs">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-semibold text-zinc-300">Turnaround</span>
                  </div>
                  <p className="text-xs text-zinc-400 truncate">{current.contact_response_time}</p>
                </div>
              )}
            </div>

            {/* Social Channels */}
            <div className="space-y-2.5 pt-1">
              <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider block">
                Official Channels
              </span>
              <div className="flex flex-wrap gap-2">
                {current.social_youtube && (
                  <a
                    href={current.social_youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-3 py-2 rounded bg-[#181818] hover:bg-[#252525] border border-white/10 text-xs font-medium text-zinc-200 hover:text-white transition-colors min-h-[38px]"
                  >
                    <Youtube className="w-4 h-4 text-[#E50914]" />
                    <span>YouTube</span>
                  </a>
                )}
                {current.social_twitter && (
                  <a
                    href={current.social_twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-3 py-2 rounded bg-[#181818] hover:bg-[#252525] border border-white/10 text-xs font-medium text-zinc-200 hover:text-white transition-colors min-h-[38px]"
                  >
                    <Twitter className="w-4 h-4 text-sky-400" />
                    <span>X / Twitter</span>
                  </a>
                )}
                {current.social_instagram && (
                  <a
                    href={current.social_instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-3 py-2 rounded bg-[#181818] hover:bg-[#252525] border border-white/10 text-xs font-medium text-zinc-200 hover:text-white transition-colors min-h-[38px]"
                  >
                    <Instagram className="w-4 h-4 text-pink-400" />
                    <span>Instagram</span>
                  </a>
                )}
                {current.social_linkedin && (
                  <a
                    href={current.social_linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-3 py-2 rounded bg-[#181818] hover:bg-[#252525] border border-white/10 text-xs font-medium text-zinc-200 hover:text-white transition-colors min-h-[38px]"
                  >
                    <Linkedin className="w-4 h-4 text-blue-400" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {current.social_booking_link && (
                  <a
                    href={current.social_booking_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-3 py-2 rounded bg-[#181818] hover:bg-[#252525] border border-white/10 text-xs font-medium text-emerald-300 hover:text-white transition-colors min-h-[38px]"
                  >
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    <span>Schedule Discovery Call</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Form column (Netflix membership form style) */}
          <div className="lg:col-span-7">
            <div className="p-4 sm:p-6 lg:p-8 rounded-lg bg-[#181818] border border-white/[0.08] shadow-2xl">
              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-netflix text-2xl sm:text-3xl font-black text-white uppercase tracking-wider">
                    Inquiry Received
                  </h3>
                  <p className="text-sm text-zinc-300 max-w-md mx-auto">
                    Thank you, {formData.name}. We will inspect your project requirements and follow up at <span className="text-white font-medium">{formData.email}</span> within 24 hours.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        projectType: 'YouTube Long-Form (10-25 min)',
                        videoLink: '',
                        budget: '$500 - $1,500 / video',
                        message: '',
                      });
                    }}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded bg-[#252525] hover:bg-[#333333] text-xs font-semibold text-white transition-colors"
                  >
                    <span>Submit Another Inquiry</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                        Creator / Channel Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Veritas Studios"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3.5 py-3 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] focus:ring-1 focus:ring-[#008CFF] transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="you@channel.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3.5 py-3 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] focus:ring-1 focus:ring-[#008CFF] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                        Production Format
                      </label>
                      <select
                        value={formData.projectType}
                        onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                        className="w-full px-3.5 py-3 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] focus:ring-1 focus:ring-[#008CFF] transition-colors"
                      >
                        <option>YouTube Long-Form (10-25 min)</option>
                        <option>Documentary & Video Essay (20+ min)</option>
                        <option>High-Retention Challenge / VLOG</option>
                        <option>Talking Head & Founder Podcast</option>
                        <option>Viral Shorts & TikTok Package</option>
                        <option>Monthly Channel Retainer</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                        Budget Range
                      </label>
                      <select
                        value={formData.budget}
                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                        className="w-full px-3.5 py-3 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] focus:ring-1 focus:ring-[#008CFF] transition-colors"
                      >
                        <option>$400 - $750 / cut</option>
                        <option>$750 - $1,500 / master cut</option>
                        <option>$1,500 - $3,500+ / documentary</option>
                        <option>Monthly Retainer ($2,500 - $6,000/mo)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Reference Video or Raw Footage Drive (Optional)
                    </label>
                    <input
                      type="url"
                      placeholder="Google Drive, Dropbox, or YouTube style reference"
                      value={formData.videoLink}
                      onChange={(e) => setFormData({ ...formData, videoLink: e.target.value })}
                      className="w-full px-3.5 py-3 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] focus:ring-1 focus:ring-[#008CFF] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Editorial Vision & Target Turnaround
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Share your channel's target audience, preferred pacing, and any upcoming upload deadlines..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3.5 py-3 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] focus:ring-1 focus:ring-[#008CFF] transition-colors resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded bg-[#008CFF] hover:bg-[#0077db] text-white font-bold text-sm sm:text-base uppercase tracking-wider shadow-xl shadow-[#008CFF]/25 flex items-center justify-center space-x-2 transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer min-h-[44px]"
                  >
                    {loading ? (
                      <span>Submitting Inquiry...</span>
                    ) : (
                      <>
                        <span>Get Started • Book Cut</span>
                        <ArrowRight className="w-5 h-5 ml-1" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

