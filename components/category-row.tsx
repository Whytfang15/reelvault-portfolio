'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid, Rows } from 'lucide-react';
import { Category, Project } from '@/lib/supabase-client';
import { ProjectCard } from './project-card';

interface CategoryRowProps {
  category: Category;
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

export function CategoryRow({ category, projects, onSelectProject }: CategoryRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel');

  const checkScroll = () => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setCanScrollLeft(scrollLeft > 15);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 15);

    if (clientWidth > 0) {
      const pageIndex = Math.round(scrollLeft / (clientWidth * 0.85));
      setActivePage(pageIndex);
    }
  };

  useEffect(() => {
    // Initial check after render
    const timer = setTimeout(checkScroll, 100);
    window.addEventListener('resize', checkScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkScroll);
    };
  }, [projects]);

  if (!projects || projects.length === 0) {
    return null;
  }

  const scroll = (direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const { clientWidth } = rowRef.current;
    const scrollAmount = direction === 'left' ? -clientWidth * 0.85 : clientWidth * 0.85;
    rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    setTimeout(checkScroll, 400);
  };

  // Determine pagination dots (roughly 1 dot per 3-5 items depending on viewport)
  const estimatedPages = Math.max(1, Math.ceil(projects.length / 4));

  // Determine if row has few items that fit without carousel scrolling
  const isFewItems = projects.length <= 3;

  return (
    <section className="relative py-3 sm:py-5 group/row select-none">
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        {/* Category Row Header */}
        <div className="mb-2 sm:mb-3 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <span className="w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-[#008CFF]" />
            <div className="flex items-baseline space-x-2.5">
              <h2
                onClick={() => setViewMode(viewMode === 'carousel' ? 'grid' : 'carousel')}
                className="text-base sm:text-xl md:text-2xl font-bold tracking-tight text-white hover:text-[#008CFF] transition-colors cursor-pointer flex items-center group/title"
              >
                {category.name}
                <span className="text-[11px] font-semibold text-[#008CFF] opacity-0 group-hover/row:opacity-100 transition-opacity ml-2 hidden sm:inline-flex items-center gap-0.5">
                  {viewMode === 'carousel' ? 'Grid View' : 'Carousel'} <ChevronRight className="w-3 h-3" />
                </span>
              </h2>
              <span className="text-xs sm:text-sm text-zinc-400 font-medium">
                ({projects.length} Master Cuts)
              </span>
            </div>
          </div>

          {/* Right Controls: View Switcher & Carousel Pagination Indicators */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* View Mode Toggle */}
            <button
              onClick={() => setViewMode(viewMode === 'carousel' ? 'grid' : 'carousel')}
              className="p-1.5 sm:p-1 rounded text-zinc-400 hover:text-white hover:bg-white/10 transition-colors flex items-center space-x-1 text-xs min-h-[36px] min-w-[36px] justify-center"
              title={viewMode === 'carousel' ? 'Switch to Grid View' : 'Switch to Carousel Row'}
              aria-label={viewMode === 'carousel' ? 'Switch to Grid View' : 'Switch to Carousel Row'}
            >
              {viewMode === 'carousel' ? (
                <>
                  <LayoutGrid className="w-4 h-4" />
                  <span className="hidden sm:inline text-[11px] font-semibold">Grid</span>
                </>
              ) : (
                <>
                  <Rows className="w-4 h-4" />
                  <span className="hidden sm:inline text-[11px] font-semibold">Row</span>
                </>
              )}
            </button>

            {/* Pagination dots (only in carousel mode) */}
            {viewMode === 'carousel' && estimatedPages > 1 && (
              <div className="hidden sm:flex items-center space-x-1 opacity-0 group-hover/row:opacity-100 transition-opacity duration-300">
                {Array.from({ length: estimatedPages }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-0.5 rounded-full transition-all duration-300 ${
                      activePage === idx ? 'bg-white w-4' : 'bg-zinc-700 w-2.5'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Display Container: Responsive Grid OR Netflix Carousel */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 py-2">
            {projects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={onSelectProject}
                index={idx}
                className="w-full flex-1"
              />
            ))}
          </div>
        ) : (
          <div className="relative">
            {/* Left Paddle Button (Netflix full-height edge rail) */}
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className={`hidden sm:flex absolute -left-4 md:-left-6 lg:-left-8 top-0 bottom-2 z-30 w-10 md:w-12 bg-gradient-to-r from-[#141414]/95 via-[#141414]/70 to-transparent text-white items-center justify-center transition-all duration-200 ${
                canScrollLeft
                  ? 'opacity-0 group-hover/row:opacity-100 cursor-pointer hover:scale-105'
                  : 'opacity-0 pointer-events-none'
              }`}
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-8 h-8 group-hover/row:scale-110 transition-transform drop-shadow" />
            </button>

            {/* Horizontal Cards Strip */}
            <div
              ref={rowRef}
              onScroll={checkScroll}
              className={`flex items-stretch gap-3 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory py-2.5 sm:py-4 px-0.5 ${
                isFewItems ? 'justify-start' : ''
              }`}
            >
              {projects.map((project, idx) => {
                // Responsive width calculation:
                // When row has few items: allow them to flex naturally up to max-w-[420px] without leaving empty void
                // When row has 4+ items: responsive columns matching Netflix (1 card mobile, 2 sm, 3 md, 4 lg, 5 xl)
                const cardWidthClass = isFewItems
                  ? 'flex-none sm:flex-1 w-[82vw] max-w-[280px] xs:w-[78vw] sm:min-w-[280px] sm:max-w-[440px] snap-start'
                  : 'w-[82vw] max-w-[280px] xs:w-[78vw] sm:w-[calc(50%-10px)] md:w-[calc(33.333%-12px)] lg:w-[calc(25%-14px)] xl:w-[calc(20%-15px)] flex-none snap-start';

                return (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onSelect={onSelectProject}
                    index={idx}
                    className={cardWidthClass}
                  />
                );
              })}
            </div>

            {/* Right Paddle Button (Netflix full-height edge rail) */}
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className={`hidden sm:flex absolute -right-4 md:-right-6 lg:-right-8 top-0 bottom-2 z-30 w-10 md:w-12 bg-gradient-to-l from-[#141414]/95 via-[#141414]/70 to-transparent text-white items-center justify-center transition-all duration-200 ${
                canScrollRight
                  ? 'opacity-0 group-hover/row:opacity-100 cursor-pointer hover:scale-105'
                  : 'opacity-0 pointer-events-none'
              }`}
              aria-label="Scroll right"
            >
              <ChevronRight className="w-8 h-8 group-hover/row:scale-110 transition-transform drop-shadow" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

