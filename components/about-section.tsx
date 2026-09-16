'use client';

import React from 'react';
import { Scissors, Sparkles, Volume2, Film, TrendingUp, MonitorPlay, CheckCircle2, Award, Play } from 'lucide-react';
import { SiteSettings, DEFAULT_SITE_SETTINGS } from '@/lib/supabase-client';

interface AboutSectionProps {
  settings?: SiteSettings;
}

export function AboutSection({ settings }: AboutSectionProps) {
  const current = settings || DEFAULT_SITE_SETTINGS;

  const statIcons = [TrendingUp, Film, Award, Scissors];
  const stats = (current.about_stats || DEFAULT_SITE_SETTINGS.about_stats).map((s, idx) => ({
    ...s,
    icon: statIcons[idx % statIcons.length],
  }));

  const skillIcons = [TrendingUp, Volume2, Sparkles, Film];
  const skills = (current.about_skills || DEFAULT_SITE_SETTINGS.about_skills).map((s, idx) => ({
    ...s,
    icon: skillIcons[idx % skillIcons.length],
  }));

  const tools = current.about_tools && current.about_tools.length > 0
    ? current.about_tools
    : DEFAULT_SITE_SETTINGS.about_tools;

  return (
    <section id="about" className="py-16 sm:py-24 bg-[#141414] border-t border-white/[0.08] relative select-none">
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        {/* Netflix Documentary Featurette Tag */}
        <div className="space-y-2 sm:space-y-3 mb-8 sm:mb-12">
          <div className="flex items-center space-x-2">
            <span className="w-4 h-4 rounded bg-[#008CFF] text-white flex items-center justify-center font-netflix text-[10px] font-black flex-shrink-0">
              {current.logo_letter || 'F'}
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#008CFF] font-netflix">
              {current.about_kicker || 'A FONS ORIGINAL FEATURETTE'}
            </span>
          </div>
          <h2 className="font-netflix text-2xl xs:text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-wide uppercase leading-tight">
            {current.about_headline || 'Meet Shivam — Editor & Retention Architect'}
          </h2>
          <p className="text-zinc-400 text-xs sm:text-base max-w-2xl leading-relaxed">
            {current.about_subheadline || 'Engineering high-retention stories, psychological pacing, and broadcast-grade post-production for top-tier creators.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          {/* Bio Story Card */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-zinc-300 text-sm sm:text-base leading-relaxed bg-[#181818] p-5 sm:p-8 rounded-lg border border-white/[0.08] shadow-2xl">
            {current.about_availability && (
              <div className="flex items-center space-x-2 text-xs text-emerald-400 font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{current.about_availability}</span>
              </div>
            )}

            {current.about_quote && (
              <p className="text-white text-sm sm:text-lg font-semibold leading-snug">
                &ldquo;{current.about_quote.replace(/^["“”]|["“”]$/g, '')}&rdquo;
              </p>
            )}

            {current.about_bio_p1 && (
              <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
                {current.about_bio_p1}
              </p>
            )}

            {current.about_bio_p2 && (
              <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
                {current.about_bio_p2}
              </p>
            )}

            {/* Software Toolkit Badges */}
            <div className="pt-3 border-t border-white/10">
              <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider block mb-2 sm:mb-2.5">
                Studio Post-Production Software Stack
              </span>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {tools.map((tool) => (
                  <span
                    key={tool}
                    className="px-2.5 py-1 rounded bg-[#222222] border border-white/10 text-[11px] sm:text-xs font-medium text-zinc-200 hover:border-[#008CFF] transition-colors"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Stats Bento Grid */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="p-3.5 xs:p-4 sm:p-5 rounded-lg bg-[#181818] border border-white/[0.08] shadow-xl flex flex-col justify-between space-y-2 sm:space-y-3 hover:border-[#008CFF] hover:shadow-2xl transition-all duration-200"
                >
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded bg-[#008CFF]/15 border border-[#008CFF]/30 flex items-center justify-center text-[#008CFF]">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <span className="font-netflix text-2xl xs:text-3xl sm:text-4xl font-black text-white tracking-wide block leading-none">
                      {stat.value}
                    </span>
                    <span className="text-[10px] sm:text-xs text-zinc-400 block mt-1 font-medium leading-tight">
                      {stat.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4 Pillars of Retention */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {skills.map((skill) => {
            const Icon = skill.icon;
            return (
              <div
                key={skill.title}
                className="p-5 rounded-lg bg-[#181818] border border-white/[0.08] space-y-3 hover:bg-[#202020] hover:border-white/20 transition-all duration-200"
              >
                <div className="w-9 h-9 rounded bg-white/5 flex items-center justify-center text-[#008CFF]">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  {skill.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {skill.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

