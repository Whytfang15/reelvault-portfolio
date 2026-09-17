'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Mail, Send, CheckCircle2, Youtube, Twitter, Instagram, Linkedin, ArrowRight, Sparkles, MapPin, Clock, Calendar, AlertCircle, Loader2 } from 'lucide-react';
import { SiteSettings, DEFAULT_SITE_SETTINGS } from '@/lib/supabase-client';

interface ContactSectionProps {
  settings?: SiteSettings;
}

interface FormState {
  name: string;
  email: string;
  projectType: string;
  videoLink: string;
  budget: string;
  message: string;
  companyWebsite: string; // Honeypot
}

interface FormErrors {
  name?: string;
  email?: string;
  projectType?: string;
  budget?: string;
  videoLink?: string;
  message?: string;
  general?: string;
}

export function ContactSection({ settings }: ContactSectionProps) {
  const current = settings || DEFAULT_SITE_SETTINGS;
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});

  const [formData, setFormData] = useState<FormState>({
    name: '',
    email: '',
    projectType: 'YouTube Long-Form (10-25 min)',
    videoLink: '',
    budget: '$500 - $1,500 / video',
    message: '',
    companyWebsite: '',
  });

  // Track when form was mounted to detect automated spam bots
  const mountTimeRef = useRef<number>(Date.now());
  useEffect(() => {
    mountTimeRef.current = Date.now();
  }, []);

  // Client-side validation
  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!formData.name.trim()) {
      errors.name = 'Creator / Channel name is required.';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!formData.projectType) {
      errors.projectType = 'Please select a production format.';
    }

    if (!formData.budget) {
      errors.budget = 'Please select a budget range.';
    }

    if (formData.videoLink && formData.videoLink.trim() !== '') {
      try {
        const parsed = new URL(formData.videoLink.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errors.videoLink = 'URL must start with http:// or https://';
        }
      } catch {
        errors.videoLink = 'Please enter a valid URL (e.g., https://drive.google.com/...)';
      }
    }

    if (!formData.message.trim()) {
      errors.message = 'Editorial vision & turnaround notes are required.';
    } else if (formData.message.trim().length < 10) {
      errors.message = 'Please provide at least 10 characters detailing your vision.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent duplicate clicks while submitting
    if (loading) return;

    setSubmitError(null);

    // Validate on client first
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const elapsedSeconds = (Date.now() - mountTimeRef.current) / 1000;

      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          projectType: formData.projectType,
          budget: formData.budget,
          videoLink: formData.videoLink.trim() || undefined,
          message: formData.message.trim(),
          honeypot: formData.companyWebsite,
          elapsedSeconds: elapsedSeconds,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.fieldErrors) {
          const mappedErrors: FormErrors = {};
          for (const key of Object.keys(result.fieldErrors)) {
            mappedErrors[key as keyof FormErrors] = result.fieldErrors[key][0];
          }
          setFieldErrors(mappedErrors);
        }
        setSubmitError(result.error || 'Failed to submit inquiry. Please try again.');
        setLoading(false);
        return;
      }

      // Submission succeeded
      setSubmitted(true);
      setFieldErrors({});
    } catch (err: unknown) {
      console.error('Submission network error:', err);
      setSubmitError('A network error occurred while submitting your inquiry. Please check your connection or contact directly via studio email.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setSubmitError(null);
    setFieldErrors({});
    setFormData({
      name: '',
      email: '',
      projectType: 'YouTube Long-Form (10-25 min)',
      videoLink: '',
      budget: '$500 - $1,500 / video',
      message: '',
      companyWebsite: '',
    });
    mountTimeRef.current = Date.now();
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
                <div id="inquiry-success-panel" className="py-12 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-netflix text-2xl sm:text-3xl font-black text-white uppercase tracking-wider">
                    Inquiry Received
                  </h3>
                  <p className="text-sm text-zinc-300 max-w-md mx-auto leading-relaxed">
                    Thank you, <strong className="text-white">{formData.name}</strong>. We will inspect your project requirements and follow up at <span className="text-[#008CFF] font-semibold">{formData.email}</span> within 24 hours.
                  </p>
                  <button
                    id="submit-another-inquiry-btn"
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded bg-[#252525] hover:bg-[#333333] text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <span>Submit Another Inquiry</span>
                  </button>
                </div>
              ) : (
                <form id="inquiry-booking-form" onSubmit={handleSubmit} noValidate className="space-y-4">
                  {/* General submission error banner */}
                  {submitError && (
                    <div
                      id="inquiry-error-banner"
                      role="alert"
                      className="p-3.5 rounded bg-red-950/40 border border-red-500/30 text-red-200 text-xs sm:text-sm flex items-start space-x-2.5"
                    >
                      <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 leading-relaxed">
                        <span className="font-bold block text-red-300">Inquiry Submission Failed</span>
                        <span>{submitError}</span>
                      </div>
                    </div>
                  )}

                  {/* Honeypot Spam Protection (hidden visually and from screen readers) */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="company_website">Company Website</label>
                    <input
                      type="text"
                      id="company_website"
                      name="company_website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.companyWebsite}
                      onChange={(e) => setFormData({ ...formData, companyWebsite: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Creator / Channel Name */}
                    <div className="space-y-1.5">
                      <label htmlFor="inquiry-creator-name" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                        Creator / Channel Name <span className="text-[#008CFF]">*</span>
                      </label>
                      <input
                        id="inquiry-creator-name"
                        type="text"
                        required
                        disabled={loading}
                        aria-required="true"
                        aria-invalid={!!fieldErrors.name}
                        aria-describedby={fieldErrors.name ? 'inquiry-name-error' : undefined}
                        placeholder="e.g. Veritas Studios"
                        value={formData.name}
                        onChange={(e) => {
                          setFormData({ ...formData, name: e.target.value });
                          if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: undefined });
                        }}
                        className={`w-full px-3.5 py-3 rounded bg-[#242424] border ${
                          fieldErrors.name ? 'border-red-500/80 focus:border-red-500' : 'border-white/10 focus:border-[#008CFF]'
                        } text-white text-sm focus:outline-none focus:ring-1 ${
                          fieldErrors.name ? 'focus:ring-red-500' : 'focus:ring-[#008CFF]'
                        } transition-colors disabled:opacity-50`}
                      />
                      {fieldErrors.name && (
                        <p id="inquiry-name-error" className="text-xs text-red-400 font-medium">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    {/* Email Address */}
                    <div className="space-y-1.5">
                      <label htmlFor="inquiry-email-address" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                        Email Address <span className="text-[#008CFF]">*</span>
                      </label>
                      <input
                        id="inquiry-email-address"
                        type="email"
                        required
                        disabled={loading}
                        aria-required="true"
                        aria-invalid={!!fieldErrors.email}
                        aria-describedby={fieldErrors.email ? 'inquiry-email-error' : undefined}
                        placeholder="you@channel.com"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: undefined });
                        }}
                        className={`w-full px-3.5 py-3 rounded bg-[#242424] border ${
                          fieldErrors.email ? 'border-red-500/80 focus:border-red-500' : 'border-white/10 focus:border-[#008CFF]'
                        } text-white text-sm focus:outline-none focus:ring-1 ${
                          fieldErrors.email ? 'focus:ring-red-500' : 'focus:ring-[#008CFF]'
                        } transition-colors disabled:opacity-50`}
                      />
                      {fieldErrors.email && (
                        <p id="inquiry-email-error" className="text-xs text-red-400 font-medium">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Production Format */}
                    <div className="space-y-1.5">
                      <label htmlFor="inquiry-production-format" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                        Production Format <span className="text-[#008CFF]">*</span>
                      </label>
                      <select
                        id="inquiry-production-format"
                        required
                        disabled={loading}
                        aria-required="true"
                        aria-invalid={!!fieldErrors.projectType}
                        value={formData.projectType}
                        onChange={(e) => {
                          setFormData({ ...formData, projectType: e.target.value });
                          if (fieldErrors.projectType) setFieldErrors({ ...fieldErrors, projectType: undefined });
                        }}
                        className="w-full px-3.5 py-3 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] focus:ring-1 focus:ring-[#008CFF] transition-colors disabled:opacity-50"
                      >
                        <option value="YouTube Long-Form (10-25 min)">YouTube Long-Form (10-25 min)</option>
                        <option value="Documentary & Video Essay (20+ min)">Documentary & Video Essay (20+ min)</option>
                        <option value="High-Retention Challenge / VLOG">High-Retention Challenge / VLOG</option>
                        <option value="Talking Head & Founder Podcast">Talking Head & Founder Podcast</option>
                        <option value="Viral Shorts & TikTok Package">Viral Shorts & TikTok Package</option>
                        <option value="Monthly Channel Retainer">Monthly Channel Retainer</option>
                      </select>
                      {fieldErrors.projectType && (
                        <p className="text-xs text-red-400 font-medium">{fieldErrors.projectType}</p>
                      )}
                    </div>

                    {/* Budget Range */}
                    <div className="space-y-1.5">
                      <label htmlFor="inquiry-budget-range" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                        Budget Range <span className="text-[#008CFF]">*</span>
                      </label>
                      <select
                        id="inquiry-budget-range"
                        required
                        disabled={loading}
                        aria-required="true"
                        aria-invalid={!!fieldErrors.budget}
                        value={formData.budget}
                        onChange={(e) => {
                          setFormData({ ...formData, budget: e.target.value });
                          if (fieldErrors.budget) setFieldErrors({ ...fieldErrors, budget: undefined });
                        }}
                        className="w-full px-3.5 py-3 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] focus:ring-1 focus:ring-[#008CFF] transition-colors disabled:opacity-50"
                      >
                        <option value="$400 - $750 / cut">$400 - $750 / cut</option>
                        <option value="$750 - $1,500 / master cut">$750 - $1,500 / master cut</option>
                        <option value="$1,500 - $3,500+ / documentary">$1,500 - $3,500+ / documentary</option>
                        <option value="Monthly Retainer ($2,500 - $6,000/mo)">Monthly Retainer ($2,500 - $6,000/mo)</option>
                      </select>
                      {fieldErrors.budget && (
                        <p className="text-xs text-red-400 font-medium">{fieldErrors.budget}</p>
                      )}
                    </div>
                  </div>

                  {/* Reference Video or Raw Footage Drive (Optional) */}
                  <div className="space-y-1.5">
                    <label htmlFor="inquiry-video-link" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                      Reference Video or Raw Footage Drive <span className="text-zinc-500 font-normal text-[11px] lowercase">(optional)</span>
                    </label>
                    <input
                      id="inquiry-video-link"
                      type="url"
                      disabled={loading}
                      aria-invalid={!!fieldErrors.videoLink}
                      aria-describedby={fieldErrors.videoLink ? 'inquiry-videolink-error' : undefined}
                      placeholder="https://drive.google.com/... or https://youtube.com/..."
                      value={formData.videoLink}
                      onChange={(e) => {
                        setFormData({ ...formData, videoLink: e.target.value });
                        if (fieldErrors.videoLink) setFieldErrors({ ...fieldErrors, videoLink: undefined });
                      }}
                      className={`w-full px-3.5 py-3 rounded bg-[#242424] border ${
                        fieldErrors.videoLink ? 'border-red-500/80 focus:border-red-500' : 'border-white/10 focus:border-[#008CFF]'
                      } text-white text-sm focus:outline-none focus:ring-1 ${
                        fieldErrors.videoLink ? 'focus:ring-red-500' : 'focus:ring-[#008CFF]'
                      } transition-colors disabled:opacity-50`}
                    />
                    {fieldErrors.videoLink && (
                      <p id="inquiry-videolink-error" className="text-xs text-red-400 font-medium">
                        {fieldErrors.videoLink}
                      </p>
                    )}
                  </div>

                  {/* Editorial Vision & Target Turnaround */}
                  <div className="space-y-1.5">
                    <label htmlFor="inquiry-editorial-vision" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                      Editorial Vision & Target Turnaround <span className="text-[#008CFF]">*</span>
                    </label>
                    <textarea
                      id="inquiry-editorial-vision"
                      rows={4}
                      required
                      disabled={loading}
                      aria-required="true"
                      aria-invalid={!!fieldErrors.message}
                      aria-describedby={fieldErrors.message ? 'inquiry-vision-error' : undefined}
                      placeholder="Share your channel's target audience, preferred pacing, and any upcoming upload deadlines..."
                      value={formData.message}
                      onChange={(e) => {
                        setFormData({ ...formData, message: e.target.value });
                        if (fieldErrors.message) setFieldErrors({ ...fieldErrors, message: undefined });
                      }}
                      className={`w-full px-3.5 py-3 rounded bg-[#242424] border ${
                        fieldErrors.message ? 'border-red-500/80 focus:border-red-500' : 'border-white/10 focus:border-[#008CFF]'
                      } text-white text-sm focus:outline-none focus:ring-1 ${
                        fieldErrors.message ? 'focus:ring-red-500' : 'focus:ring-[#008CFF]'
                      } transition-colors resize-none disabled:opacity-50`}
                    />
                    {fieldErrors.message && (
                      <p id="inquiry-vision-error" className="text-xs text-red-400 font-medium">
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    id="submit-inquiry-btn"
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded bg-[#008CFF] hover:bg-[#0077db] text-white font-bold text-sm sm:text-base uppercase tracking-wider shadow-xl shadow-[#008CFF]/25 flex items-center justify-center space-x-2 transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none cursor-pointer min-h-[44px]"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Submitting Inquiry...</span>
                      </>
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
