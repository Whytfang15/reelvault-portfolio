'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  Play,
  Film,
  ExternalLink,
  Plus,
  Check,
  ThumbsUp,
  Volume2,
  VolumeX,
  CheckCircle2,
  Sparkles,
  Flame,
  Award
} from 'lucide-react';
import { Project } from '@/lib/supabase-client';
import { parseVideoUrl } from '@/lib/video-utils';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  allProjects?: Project[];
  onSelectProject?: (project: Project) => void;
}

export function ProjectModal({
  project,
  onClose,
  allProjects = [],
  onSelectProject,
}: ProjectModalProps) {
  const [inMyList, setInMyList] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const parsed = parseVideoUrl(project.video_url);
  const matchPercentage = 95 + ((project.title.length * 7) % 5);

  // Recommendations: Other projects excluding current
  const relatedProjects = allProjects
    .filter((p) => p.id !== project.id)
    .slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 lg:p-6 bg-black/85 backdrop-blur-md transition-opacity">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Netflix Expanded Title Container */}
      <div className="relative w-full max-w-4xl max-h-[92vh] sm:max-h-[94vh] overflow-y-auto rounded-lg bg-[#181818] border border-white/[0.12] shadow-2xl shadow-black flex flex-col z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Floating Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-40 w-10 h-10 rounded-full bg-[#181818]/80 hover:bg-white hover:text-black text-white border border-white/20 flex items-center justify-center transition-all shadow-xl cursor-pointer min-w-[40px] min-h-[40px] backdrop-blur-sm"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Video Player or Embed Screen */}
        <div
          className="relative w-full shrink-0 aspect-video bg-black overflow-hidden rounded-t-lg select-none"
          style={{ aspectRatio: '16 / 9' }}
        >
          {parsed.type === 'youtube' || parsed.type === 'vimeo' || parsed.type === 'gdrive' ? (
            <iframe
              src={parsed.embedUrl}
              title={project.title}
              className="absolute inset-0 w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : parsed.type === 'direct' ? (
            <video
              src={parsed.embedUrl}
              controls
              autoPlay
              playsInline
              className="absolute inset-0 w-full h-full object-contain bg-black"
            />
          ) : (
            <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-zinc-950">
              <Film className="w-12 h-12 text-[#E50914]" />
              <p className="text-sm text-zinc-300">Direct streaming embed preview.</p>
              <a
                href={project.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded bg-[#E50914] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#c11119]"
              >
                <span>Open in Source Player</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* Netflix Title & Metadata Body */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 bg-[#181818]">
          {/* Action Row & Title */}
          <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
            <div className="space-y-1.5 sm:space-y-2 max-w-xl">
              <div className="flex items-center space-x-2">
                <span className="w-4 h-4 rounded bg-[#E50914] text-white flex items-center justify-center font-netflix text-xs font-black flex-shrink-0">
                  F
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-[#E50914] uppercase tracking-widest font-netflix">
                  A FONS ORIGINAL MASTER CUT
                </span>
              </div>
              <h2 className="text-xl xs:text-2xl sm:text-3xl font-extrabold text-white leading-tight font-netflix tracking-wide break-words">
                {project.title}
              </h2>
            </div>

            {/* Quick Actions (Add to List, Like, Source) */}
            <div className="flex items-center space-x-2 pt-1 flex-wrap">
              <button
                onClick={() => setInMyList(!inMyList)}
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-white/30 hover:border-white bg-zinc-900/60 text-white flex items-center justify-center transition-colors min-w-[40px] min-h-[40px]"
                title={inMyList ? 'In Watchlist' : 'Add to Watchlist'}
                aria-label="Add to watchlist"
              >
                {inMyList ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={() => setLiked(!liked)}
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-white/30 hover:border-white bg-zinc-900/60 text-white flex items-center justify-center transition-colors min-w-[40px] min-h-[40px]"
                title={liked ? 'Liked' : 'Like'}
                aria-label="Like video"
              >
                <ThumbsUp
                  className={`w-4 h-4 ${liked ? 'fill-[#E50914] text-[#E50914]' : ''}`}
                />
              </button>

              <a
                href={project.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-3 sm:px-3.5 py-2 rounded border border-white/20 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 hover:text-white text-xs font-semibold transition-colors min-h-[40px]"
              >
                <span>Source</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Netflix 2-Column Details Layout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 pt-2">
            {/* Left Column (Synopsis & Retention Breakdown) */}
            <div className="md:col-span-2 space-y-4">
              {/* Badges row */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold text-zinc-300">
                <span className="text-emerald-400 font-extrabold text-sm">
                  {matchPercentage}% Match
                </span>
                <span>2026</span>
                <span className="border border-zinc-500 px-1.5 py-0.2 rounded text-[10px] text-zinc-300">
                  16+
                </span>
                <span className="border border-zinc-500 px-1.5 py-0.2 rounded text-[10px] text-zinc-300">
                  4K Ultra HD
                </span>
                <span className="border border-zinc-500 px-1.5 py-0.2 rounded text-[10px] text-zinc-300">
                  Spatial Audio
                </span>
                {project.is_featured && (
                  <span className="bg-[#E50914] text-white px-2 py-0.5 rounded text-[10px] uppercase font-black">
                    #1 in Trending
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line font-normal">
                {project.description}
              </p>

              {/* Editing & Retention Strategy Notes */}
              <div className="p-4 rounded bg-[#222222] border border-white/5 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-white uppercase tracking-wider">
                  <Award className="w-4 h-4 text-[#E50914]" />
                  <span>Retention Architecture Highlights</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300 pt-1">
                  <div className="flex items-start space-x-1.5">
                    <span className="text-[#E50914] font-bold">•</span>
                    <span>Hook engineered to prevent 30-second drop-off</span>
                  </div>
                  <div className="flex items-start space-x-1.5">
                    <span className="text-[#E50914] font-bold">•</span>
                    <span>Bespoke sound design & micro-risers every 2.5s</span>
                  </div>
                  <div className="flex items-start space-x-1.5">
                    <span className="text-[#E50914] font-bold">•</span>
                    <span>Kinetic typography & zoom snaps</span>
                  </div>
                  <div className="flex items-start space-x-1.5">
                    <span className="text-[#E50914] font-bold">•</span>
                    <span>Color graded for vibrant mobile HDR displays</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (Cast, Genres, Softwares) */}
            <div className="space-y-4 text-xs border-t md:border-t-0 md:border-l border-white/10 md:pl-6 pt-4 md:pt-0">
              <div>
                <span className="text-zinc-500 block mb-0.5">Lead Video Editor:</span>
                <span className="text-white font-semibold">Shivam</span>
              </div>

              <div>
                <span className="text-zinc-500 block mb-0.5">Category & Genre:</span>
                <span className="text-zinc-300 font-medium">
                  {project.category?.name || 'Showcase Edit'}
                </span>
              </div>

              <div>
                <span className="text-zinc-500 block mb-0.5">Software Suite:</span>
                <span className="text-zinc-300 font-medium">
                  Premiere Pro, After Effects, DaVinci Resolve, iZotope RX
                </span>
              </div>

              <div>
                <span className="text-zinc-500 block mb-0.5">Audience Retention:</span>
                <span className="text-emerald-400 font-semibold">
                  65%+ Average View Duration
                </span>
              </div>

              <div className="pt-2">
                <a
                  href="#contact"
                  onClick={onClose}
                  className="flex items-center justify-center w-full py-3 rounded bg-[#E50914] hover:bg-[#c11119] text-white font-bold uppercase tracking-wider text-xs transition-colors shadow-lg min-h-[44px]"
                >
                  Commission Similar Edit
                </a>
              </div>
            </div>
          </div>

          {/* "More Like This" Section (Netflix Recommendation Grid) */}
          {relatedProjects.length > 0 && (
            <div className="pt-6 border-t border-white/10 space-y-3">
              <h3 className="text-base font-bold text-white tracking-wide">
                More Like This from Shivam
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {relatedProjects.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectProject && onSelectProject(rel)}
                    className="bg-[#222222] rounded overflow-hidden border border-white/5 hover:border-white/20 cursor-pointer group transition-all"
                  >
                    <div className="relative aspect-video w-full overflow-hidden">
                      <img
                        src={rel.thumbnail_url || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80'}
                        alt={rel.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-white/90 text-black flex items-center justify-center shadow">
                          <Play className="w-4 h-4 fill-black ml-0.5" />
                        </div>
                      </div>
                    </div>
                    <div className="p-2.5 space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-emerald-400 font-bold">97% Match</span>
                        <span className="text-zinc-500">4K</span>
                      </div>
                      <h4 className="text-xs font-semibold text-white line-clamp-1 group-hover:text-[#E50914] transition-colors">
                        {rel.title}
                      </h4>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

