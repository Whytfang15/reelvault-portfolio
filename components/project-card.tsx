'use client';

import React, { useState } from 'react';
import { Play, Plus, Check, ThumbsUp, ChevronDown, Sparkles, Film } from 'lucide-react';
import { Project } from '@/lib/supabase-client';
import { parseVideoUrl } from '@/lib/video-utils';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  index?: number;
  className?: string;
}

export function ProjectCard({ project, onSelect, index, className }: ProjectCardProps) {
  const [inList, setInList] = useState(false);
  const [liked, setLiked] = useState(false);

  const parsed = parseVideoUrl(project.video_url);
  const thumbnail =
    project.thumbnail_url ||
    parsed.defaultThumbnail ||
    'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1280&auto=format&fit=crop&q=80';

  // Seeded match score based on project id
  const matchPercentage = 95 + ((project.title.length * 7) % 5);

  return (
    <div
      onClick={() => onSelect(project)}
      className={`group relative cursor-pointer rounded-md overflow-hidden bg-[#181818] border border-white/[0.08] shadow-md hover:shadow-2xl hover:shadow-black hover:border-white/30 transition-all duration-300 ease-out transform hover:scale-[1.03] hover:-translate-y-1 select-none z-10 hover:z-30 flex flex-col justify-between ${
        className ? className : 'flex-none w-[82vw] max-w-[280px] xs:w-[78vw] sm:w-[310px] md:w-[340px]'
      }`}
    >
      {/* 16:9 Aspect Ratio Thumbnail Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <img
          src={thumbnail}
          alt={project.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          onError={(e) => {
            if (parsed.id && e.currentTarget.src.includes('maxresdefault.jpg')) {
              e.currentTarget.src = `https://img.youtube.com/vi/${parsed.id}/hqdefault.jpg`;
            }
          }}
        />

        {/* Cinematic Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/30 opacity-70 group-hover:opacity-40 transition-opacity duration-300" />

        {/* Netflix Brand Mark (top left) */}
        <div className="absolute top-2.5 left-2.5 flex items-center space-x-1.5">
          <div className="w-4 h-4 rounded bg-[#008CFF] text-white flex items-center justify-center font-netflix text-[10px] font-black shadow-md">
            F
          </div>
          {project.is_featured && (
            <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider bg-[#008CFF] text-white shadow-sm">
              Original
            </span>
          )}
        </div>

        {/* Video Quality Badge (top right) */}
        <div className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-black/80 backdrop-blur-sm text-zinc-300 border border-white/20">
          4K UHD
        </div>

        {/* Center Play Icon on mobile, or Hover Play Trigger on desktop */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 sm:transition-all sm:duration-300 scale-75 group-hover:scale-100 pointer-events-none">
          <div className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center shadow-xl shadow-black/80">
            <Play className="w-5 h-5 fill-black ml-0.5" />
          </div>
        </div>
      </div>

      {/* Card Information Body (Netflix Detail Box) */}
      <div className="p-3 sm:p-3.5 space-y-2 bg-[#181818]">
        {/* Quick Action Icons Bar (Play, Add to list, Like, Expand) */}
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center space-x-2">
            {/* Play circular button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect(project);
              }}
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-full bg-white hover:bg-white/80 text-black flex items-center justify-center transition-colors shadow-sm cursor-pointer"
              title="Play Cut"
              aria-label="Play video"
            >
              <Play className="w-3.5 h-3.5 fill-black ml-0.5" />
            </button>

            {/* Add to list button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setInList(!inList);
              }}
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-zinc-400/80 hover:border-white text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              title={inList ? 'Added to Watchlist' : 'Add to Watchlist'}
              aria-label="Add to watchlist"
            >
              {inList ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Like button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setLiked(!liked);
              }}
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-zinc-400/80 hover:border-white text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              title={liked ? 'Liked' : 'Like'}
              aria-label="Like video"
            >
              <ThumbsUp
                className={`w-3.5 h-3.5 ${liked ? 'fill-[#008CFF] text-[#008CFF]' : ''}`}
              />
            </button>
          </div>

          {/* More details chevron */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(project);
            }}
            className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-zinc-400/80 hover:border-white text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Expand Information"
            aria-label="More information"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        {/* Title */}
        <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-1 group-hover:text-white transition-colors leading-snug">
          {project.title}
        </h3>

        {/* Streaming Metadata Row */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="text-emerald-400 font-bold">{matchPercentage}% Match</span>
          <span className="text-zinc-500">•</span>
          <span className="px-1 py-0.2 rounded border border-zinc-600 text-[9px] text-zinc-300 font-bold">
            16+
          </span>
          <span className="text-zinc-400 font-medium text-[10px] truncate max-w-[120px]">
            {project.category?.name || 'Master Cut'}
          </span>
        </div>

        {/* Pacing & Editing Highlights Tags */}
        <div className="flex items-center space-x-1.5 text-[10px] text-zinc-400 font-medium truncate pt-0.5">
          <span className="text-zinc-300">Fast Cuts</span>
          <span className="text-zinc-600">•</span>
          <span className="text-zinc-300">Sound Foley</span>
          <span className="text-zinc-600">•</span>
          <span className="text-[#008CFF] font-semibold">Retention</span>
        </div>
      </div>
    </div>
  );
}

