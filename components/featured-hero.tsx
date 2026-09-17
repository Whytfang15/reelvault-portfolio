'use client';

import React, { useState } from 'react';
import { Play, Info, Volume2, VolumeX, Sparkles, Film, Check, Plus } from 'lucide-react';
import { Project, SiteSettings, DEFAULT_SITE_SETTINGS } from '@/lib/supabase-client';
import { parseVideoUrl } from '@/lib/video-utils';

interface FeaturedHeroProps {
  featuredProject: Project | null;
  onWatch: (project: Project) => void;
  settings?: SiteSettings;
}

export function FeaturedHero({ featuredProject, onWatch, settings }: FeaturedHeroProps) {
  const currentSettings = settings || DEFAULT_SITE_SETTINGS;
  const [isMuted, setIsMuted] = useState(true);
  const [inMyList, setInMyList] = useState(false);

  if (!featuredProject) {
    return (
      <div className="relative pt-36 pb-20 px-4 max-w-7xl mx-auto text-center">
        <h1
          className="font-netflix font-black text-white tracking-wider max-w-2xl mx-auto leading-tight"
          style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            textWrap: 'balance',
          }}
        >
          {currentSettings.site_name || 'FONS'}
        </h1>
        <p className="mt-4 text-zinc-400 max-w-xl mx-auto text-sm sm:text-base">
          {currentSettings.hero_override_description || 'Cinematic YouTube editing, retention pacing, and dynamic storytelling engineered for 100M+ views.'}
        </p>
      </div>
    );
  }

  const parsed = parseVideoUrl(featuredProject.video_url);
  const backdropImage =
    currentSettings.hero_override_thumbnail ||
    featuredProject.thumbnail_url ||
    parsed.defaultThumbnail ||
    'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1920&auto=format&fit=crop&q=85';

  const heroTitle = currentSettings.hero_override_title || featuredProject.title;
  const heroDescription = currentSettings.hero_override_description || featuredProject.description;

  return (
    <div
      id="featured"
      className="relative w-full min-h-[76vh] sm:min-h-[85vh] lg:min-h-[92vh] flex items-end pb-20 sm:pb-32 pt-24 sm:pt-36 overflow-hidden select-none bg-[#141414]"
    >
      {/* Cinematic Backdrop Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={backdropImage}
          alt={heroTitle}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center filter brightness-[0.58] contrast-[1.12] scale-105 transition-transform duration-1000 ease-out"
        />

        {/* Multi-stop Netflix Gradients for guaranteed text legibility */}
        {/* Top Header shade */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-black/95 via-black/50 to-transparent" />
        {/* Left readable text shadow */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/95 md:via-[#141414]/80 to-transparent w-full md:w-4/5" />
        {/* Full overlay for subtle contrast stability */}
        <div className="absolute inset-0 bg-black/25" />
        {/* Bottom seamless transition into horizontal rails */}
        <div className="absolute bottom-0 left-0 right-0 h-64 sm:h-80 bg-gradient-to-t from-[#141414] via-[#141414]/85 to-transparent" />
      </div>

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-[1536px] mx-auto px-4 sm:px-6 md:px-8 lg:px-12 2xl:px-16 w-full flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
        <div className="max-w-xl lg:max-w-2xl space-y-2.5 sm:space-y-3.5">
          {/* Netflix Originals Brand Ribbon */}
          <div className="flex items-center space-x-2 text-xs font-bold tracking-[0.25em] uppercase text-zinc-300">
            <span className="w-5 h-5 rounded bg-[#008CFF] text-white flex items-center justify-center font-netflix text-sm font-black shadow-md shadow-[#008CFF]/40 flex-shrink-0">
              {currentSettings.logo_letter || 'F'}
            </span>
            <span className="text-[#008CFF] font-black tracking-[0.2em] font-netflix text-xs sm:text-sm">
              {currentSettings.hero_kicker || 'A FONS ORIGINAL SHOWCASE'}
            </span>
          </div>

          {/* Cinematic Large Title - Scaled with clamp and balanced wrapping */}
          <h1
            className="font-netflix font-black text-white tracking-wide leading-[1.05] sm:leading-[1.02] drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] max-w-xl lg:max-w-2xl break-words"
            style={{
              fontSize: 'clamp(1.75rem, 4vw + 0.5rem, 3.25rem)',
              textWrap: 'balance',
            }}
          >
            {heroTitle}
          </h1>



          {/* Synopsis */}
          <p className="text-xs sm:text-sm md:text-base text-zinc-200 line-clamp-2 sm:line-clamp-3 leading-relaxed drop-shadow max-w-lg lg:max-w-xl font-normal">
            {heroDescription}
          </p>

          {/* Call to Actions (Netflix Signature Buttons) */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 pt-1 sm:pt-1.5">
            {/* Play Button */}
            <button
              onClick={() => onWatch(featuredProject)}
              className="flex items-center justify-center space-x-2 px-4 xs:px-6 sm:px-8 py-2.5 sm:py-3 rounded bg-white text-black hover:bg-white/80 font-bold text-xs xs:text-sm sm:text-base shadow-2xl transition-all duration-150 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer min-h-[44px]"
            >
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-black text-black ml-0.5" />
              <span>Play Video</span>
            </button>

            {/* More Info Button */}
            <button
              onClick={() => onWatch(featuredProject)}
              className="flex items-center justify-center space-x-1.5 sm:space-x-2 px-4 xs:px-6 sm:px-7 py-2.5 sm:py-3 rounded bg-[#6d6d6e]/70 hover:bg-[#6d6d6e]/50 text-white font-bold text-xs xs:text-sm sm:text-base backdrop-blur-md transition-all duration-150 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer min-h-[44px]"
            >
              <Info className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              <span>More Info</span>
            </button>

            {/* Add to list trigger */}
            <button
              onClick={() => setInMyList(!inMyList)}
              className="w-11 h-11 rounded-full border-2 border-white/40 bg-black/40 hover:border-white text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer min-w-[44px] min-h-[44px]"
              title={inMyList ? 'In My Watchlist' : 'Add to Watchlist'}
            >
              {inMyList ? (
                <Check className="w-5 h-5 text-emerald-400" />
              ) : (
                <Plus className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Right Edge: Maturity Rating Plaque & Audio Toggle */}
        <div className="flex items-center md:self-end space-x-3 mt-2 md:mt-0 mb-1 sm:mb-2">
          {/* Audio toggle */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="w-11 h-11 rounded-full border border-white/30 bg-black/60 hover:border-white text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer min-w-[44px] min-h-[44px]"
            aria-label={isMuted ? 'Unmute preview sound' : 'Mute preview sound'}
            title={isMuted ? 'Sound Off' : 'Sound On'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-zinc-400" /> : <Volume2 className="w-4 h-4 text-white" />}
          </button>

          {/* Maturity Tag Bar */}
          <div className="border-l-4 border-zinc-200 bg-black/70 py-1.5 px-3 sm:px-4 text-[11px] sm:text-xs md:text-sm font-bold text-zinc-200 uppercase tracking-widest backdrop-blur-sm shadow-md">
            16+ • High Retention
          </div>
        </div>
      </div>
    </div>
  );
}

