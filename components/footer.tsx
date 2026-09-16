'use client';

import React from 'react';
import Link from 'next/link';
import { Film, ArrowUp, Shield, Globe } from 'lucide-react';
import { SiteSettings, DEFAULT_SITE_SETTINGS } from '@/lib/supabase-client';

interface FooterProps {
  settings?: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const current = settings || DEFAULT_SITE_SETTINGS;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#141414] border-t border-white/[0.08] py-12 sm:py-16 text-zinc-500 text-xs select-none">
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 md:px-8 lg:px-12 2xl:px-16 space-y-8">
        {/* Call Questions Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            {current.footer_questions_text || 'Questions? Call or email Shivam:'}{' '}
            <a
              href={`mailto:${current.contact_email || 'shivam.workroom@gmail.com'}`}
              className="text-zinc-200 underline hover:text-[#008CFF] transition-colors break-all"
            >
              {current.contact_email || 'shivam.workroom@gmail.com'}
            </a>
          </p>
          <button
            onClick={scrollToTop}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded border border-white/10 bg-[#181818] hover:bg-[#252525] text-zinc-300 hover:text-white transition-colors min-h-[38px] cursor-pointer"
          >
            <span>Top of Page</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>

        {/* Netflix 4-column link grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 text-[12px] text-zinc-500">
          <div className="space-y-2.5">
            <a href="#featured" className="block hover:underline hover:text-zinc-300">
              Trending Releases
            </a>
            <a href="#portfolio" className="block hover:underline hover:text-zinc-300">
              Retention Documentaries
            </a>
            <a href="#portfolio" className="block hover:underline hover:text-zinc-300">
              Talking Head Cuts
            </a>
            <a href="#about" className="block hover:underline hover:text-zinc-300">
              Editorial Workflow
            </a>
          </div>

          <div className="space-y-2.5">
            <a href="#portfolio" className="block hover:underline hover:text-zinc-300">
              Sound Design & Foley
            </a>
            <a href="#portfolio" className="block hover:underline hover:text-zinc-300">
              Motion Graphics & VFX
            </a>
            <a href="#about" className="block hover:underline hover:text-zinc-300">
              DaVinci Look Dev
            </a>
            <a href="#contact" className="block hover:underline hover:text-zinc-300">
              Turnaround Guarantees
            </a>
          </div>

          <div className="space-y-2.5">
            <a href="#about" className="block hover:underline hover:text-zinc-300">
              Creator Testimonials
            </a>
            <a href="#contact" className="block hover:underline hover:text-zinc-300">
              Rate Card & Packages
            </a>
            <a href="#contact" className="block hover:underline hover:text-zinc-300">
              Raw Footage Drive Upload
            </a>
            <Link href="/admin" className="block hover:underline hover:text-[#008CFF] text-[#008CFF] font-semibold">
              Studio Admin Portal
            </Link>
          </div>

          <div className="space-y-2.5">
            <a href="#contact" className="block hover:underline hover:text-zinc-300">
              Commercial Terms
            </a>
            <a href="#contact" className="block hover:underline hover:text-zinc-300">
              NDA & Confidentiality
            </a>
            <span className="block text-zinc-400 font-medium">
              {current.footer_tagline || 'Only on FONS • 4K HDR Master Quality'}
            </span>
          </div>
        </div>

        {/* Netflix Service Code & Language selector */}
        <div className="pt-4 space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded border border-zinc-700 bg-black/40 text-zinc-400 text-xs">
            <Globe className="w-3.5 h-3.5" />
            <span>English (Global Master)</span>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-zinc-600">
            <p>
              {current.footer_copyright || `© ${new Date().getFullYear()} FONS Inc. Edited & Directed by Shivam. All project footage belongs to respective creators.`}
            </p>
            <div className="border border-zinc-800 px-2 py-0.5 text-[10px] text-zinc-500 font-mono">
              SERVICE CODE: 489-014
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

