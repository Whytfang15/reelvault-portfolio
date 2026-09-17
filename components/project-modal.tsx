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
  Award,
  Edit3,
  Save,
  RotateCcw,
  Trash2,
  PlusCircle,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Project, supabase, ensureProjectDefaults } from '@/lib/supabase-client';
import { parseVideoUrl } from '@/lib/video-utils';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  allProjects?: Project[];
  onSelectProject?: (project: Project) => void;
  onUpdateProject?: (updatedProject: Project) => void;
}

export function ProjectModal({
  project,
  onClose,
  allProjects = [],
  onSelectProject,
  onUpdateProject,
}: ProjectModalProps) {
  const [currentProject, setCurrentProject] = useState<Project | null>(
    project ? ensureProjectDefaults(project) : null
  );
  const [inMyList, setInMyList] = useState(false);
  const [liked, setLiked] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Editable Form State
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    editor_name: '',
    genre_tag: '',
    software_suite: '',
    retention_rate: '',
    highlights_title: '',
    retention_highlights: [] as string[],
    cta_button_text: '',
    cta_button_link: '',
    quality_badge: '',
    audio_badge: '',
    age_rating: '',
    release_year: '',
    match_percentage: 98 as number | string,
    is_featured: false,
  });

  // Sync state whenever the selected project changes
  useEffect(() => {
    if (project) {
      const defaulted = ensureProjectDefaults(project);
      setCurrentProject(defaulted);
      setEditForm({
        title: defaulted.title || '',
        description: defaulted.description || '',
        editor_name: defaulted.editor_name || 'Shivam',
        genre_tag: defaulted.genre_tag || defaulted.category?.name || 'Showcase Edit',
        software_suite:
          defaulted.software_suite || 'Premiere Pro, After Effects, DaVinci Resolve, iZotope RX',
        retention_rate: defaulted.retention_rate || '65%+ Average View Duration',
        highlights_title: defaulted.highlights_title || 'Retention Architecture Highlights',
        retention_highlights: defaulted.retention_highlights && defaulted.retention_highlights.length > 0
          ? [...defaulted.retention_highlights]
          : [
              'Hook engineered to prevent 30-second drop-off',
              'Bespoke sound design & micro-risers every 2.5s',
              'Kinetic typography & zoom snaps',
              'Color graded for vibrant mobile HDR displays',
            ],
        cta_button_text: defaulted.cta_button_text || 'Commission Similar Edit',
        cta_button_link: defaulted.cta_button_link || '#contact',
        quality_badge: defaulted.quality_badge || '4K Ultra HD',
        audio_badge: defaulted.audio_badge || 'Spatial Audio',
        age_rating: defaulted.age_rating || '16+',
        release_year: defaulted.release_year || '2026',
        match_percentage: defaulted.match_percentage || 98,
        is_featured: !!defaulted.is_featured,
      });
      setIsEditing(false);
      setSaveSuccess(false);
      setSaveError(null);
    }
  }, [project]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isEditing) {
          setIsEditing(false);
        } else {
          onClose();
        }
      }
    };
    if (project) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, isEditing, onClose]);

  if (!project || !currentProject) return null;

  const parsed = parseVideoUrl(currentProject.video_url);

  // Recommendations: Other projects excluding current
  const relatedProjects = allProjects
    .filter((p) => p.id !== currentProject.id)
    .slice(0, 3);

  // Highlights array
  const highlights = currentProject.retention_highlights || [
    'Hook engineered to prevent 30-second drop-off',
    'Bespoke sound design & micro-risers every 2.5s',
    'Kinetic typography & zoom snaps',
    'Color graded for vibrant mobile HDR displays',
  ];

  // Save changes handler
  const handleSaveChanges = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentProject) return;

    setIsSaving(true);
    setSaveError(null);

    try {
      const sanitizedHighlights = editForm.retention_highlights
        .map((h) => h.trim())
        .filter((h) => h.length > 0);

      const payload: Partial<Project> = {
        title: editForm.title.trim() || currentProject.title,
        description: editForm.description,
        editor_name: editForm.editor_name.trim() || 'Shivam',
        genre_tag: editForm.genre_tag.trim() || 'Showcase Edit',
        software_suite: editForm.software_suite.trim(),
        retention_rate: editForm.retention_rate.trim(),
        highlights_title: editForm.highlights_title.trim() || 'Retention Architecture Highlights',
        retention_highlights:
          sanitizedHighlights.length > 0
            ? sanitizedHighlights
            : [
                'Hook engineered to prevent 30-second drop-off',
                'Bespoke sound design & micro-risers every 2.5s',
                'Kinetic typography & zoom snaps',
                'Color graded for vibrant mobile HDR displays',
              ],
        cta_button_text: editForm.cta_button_text.trim() || 'Commission Similar Edit',
        cta_button_link: editForm.cta_button_link.trim() || '#contact',
        quality_badge: editForm.quality_badge.trim() || '4K Ultra HD',
        audio_badge: editForm.audio_badge.trim() || 'Spatial Audio',
        age_rating: editForm.age_rating.trim() || '16+',
        release_year: editForm.release_year.trim() || '2026',
        match_percentage: editForm.match_percentage,
        is_featured: editForm.is_featured,
      };

      const { data, error } = await supabase
        .from('projects')
        .update(payload)
        .eq('id', currentProject.id);

      if (error) throw error;

      const merged = ensureProjectDefaults({
        ...currentProject,
        ...payload,
      });

      setCurrentProject(merged);
      if (onUpdateProject) {
        onUpdateProject(merged);
      }

      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setIsEditing(false);
      }, 700);
    } catch (err: any) {
      console.error('Failed to save video panel modifications', err);
      setSaveError(err.message || 'Could not update video panel');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddHighlight = () => {
    setEditForm((prev) => ({
      ...prev,
      retention_highlights: [...prev.retention_highlights, ''],
    }));
  };

  const handleUpdateHighlight = (index: number, val: string) => {
    setEditForm((prev) => {
      const next = [...prev.retention_highlights];
      next[index] = val;
      return { ...prev, retention_highlights: next };
    });
  };

  const handleRemoveHighlight = (index: number) => {
    setEditForm((prev) => {
      const next = prev.retention_highlights.filter((_, i) => i !== index);
      return { ...prev, retention_highlights: next };
    });
  };

  const handleCancelEdit = () => {
    const defaulted = ensureProjectDefaults(currentProject);
    setEditForm({
      title: defaulted.title || '',
      description: defaulted.description || '',
      editor_name: defaulted.editor_name || 'Shivam',
      genre_tag: defaulted.genre_tag || defaulted.category?.name || 'Showcase Edit',
      software_suite:
        defaulted.software_suite || 'Premiere Pro, After Effects, DaVinci Resolve, iZotope RX',
      retention_rate: defaulted.retention_rate || '65%+ Average View Duration',
      highlights_title: defaulted.highlights_title || 'Retention Architecture Highlights',
      retention_highlights: [...(defaulted.retention_highlights || [])],
      cta_button_text: defaulted.cta_button_text || 'Commission Similar Edit',
      cta_button_link: defaulted.cta_button_link || '#contact',
      quality_badge: defaulted.quality_badge || '4K Ultra HD',
      audio_badge: defaulted.audio_badge || 'Spatial Audio',
      age_rating: defaulted.age_rating || '16+',
      release_year: defaulted.release_year || '2026',
      match_percentage: defaulted.match_percentage || 98,
      is_featured: !!defaulted.is_featured,
    });
    setIsEditing(false);
  };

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
              title={currentProject.title}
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
              <Film className="w-12 h-12 text-[#008CFF]" />
              <p className="text-sm text-zinc-300">Direct streaming embed preview.</p>
              <a
                href={currentProject.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded bg-[#008CFF] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#0077db]"
              >
                <span>Open in Source Player</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* Editing Banner Toolbar if Edit Mode Active */}
        {isEditing && (
          <div className="bg-[#008CFF]/15 border-b border-[#008CFF]/30 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2 text-white font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#008CFF] animate-pulse" />
              <span>Editing Video Panel Details — changes will update this master cut instantly</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveChanges()}
                disabled={isSaving}
                className="px-4 py-1.5 rounded bg-[#008CFF] hover:bg-[#0077db] text-white font-bold flex items-center space-x-1.5 shadow-md shadow-[#008CFF]/20 transition-all disabled:opacity-50"
              >
                {saveSuccess ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white" />
                    <span>Saved!</span>
                  </>
                ) : isSaving ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Netflix Title & Metadata Body */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 bg-[#181818]">
          {/* Action Row & Title */}
          <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
            <div className="space-y-1.5 sm:space-y-2 max-w-xl w-full">
              <div className="flex items-center space-x-2">
                <span className="w-4 h-4 rounded bg-[#008CFF] text-white flex items-center justify-center font-netflix text-xs font-black flex-shrink-0">
                  F
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-[#008CFF] uppercase tracking-widest font-netflix">
                  A FONS ORIGINAL MASTER CUT
                </span>
              </div>

              {isEditing ? (
                <div className="space-y-1 pt-1">
                  <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                    Video Panel Title
                  </label>
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-[#252525] border border-white/20 text-white font-bold text-lg focus:outline-none focus:ring-2 focus:ring-[#008CFF]"
                    placeholder="Enter project title"
                  />
                </div>
              ) : (
                <h2 className="text-xl xs:text-2xl sm:text-3xl font-extrabold text-white leading-tight font-netflix tracking-wide break-words">
                  {currentProject.title}
                </h2>
              )}
            </div>

            {/* Quick Actions (Edit Button, Watchlist, Like, Source) */}
            <div className="flex items-center space-x-2 pt-1 flex-wrap">
              {/* Quick Edit Video Panel Button */}
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className={`inline-flex items-center space-x-1.5 px-3 sm:px-3.5 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all min-h-[40px] cursor-pointer ${
                  isEditing
                    ? 'bg-amber-500 hover:bg-amber-600 text-black shadow-lg shadow-amber-500/20'
                    : 'border border-[#008CFF]/50 bg-[#008CFF]/15 hover:bg-[#008CFF] text-[#008CFF] hover:text-white'
                }`}
                title="Edit all sections of this video panel"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditing ? 'Close Edit' : 'Edit Panel'}</span>
              </button>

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
                  className={`w-4 h-4 ${liked ? 'fill-[#008CFF] text-[#008CFF]' : ''}`}
                />
              </button>

              <a
                href={currentProject.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-3 sm:px-3.5 py-2 rounded border border-white/20 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 hover:text-white text-xs font-semibold transition-colors min-h-[40px]"
              >
                <span>Source</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Error message notification if saving failed */}
          {saveError && (
            <div className="p-3 rounded bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex items-center justify-between">
              <span>{saveError}</span>
              <button
                onClick={() => setSaveError(null)}
                className="text-white hover:text-zinc-300 font-bold ml-2"
              >
                ✕
              </button>
            </div>
          )}

          {/* Netflix 2-Column Details Layout */}
          {isEditing ? (
            /* Inline Edit Panel Form View */
            <form onSubmit={handleSaveChanges} className="space-y-6 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                {/* Left Column Edits */}
                <div className="md:col-span-2 space-y-4">
                  {/* Badges Edit Group */}
                  <div className="p-3.5 rounded-lg bg-[#222222] border border-white/10 space-y-3">
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                      Video Badges & Metrics
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="text-[10px] text-zinc-400 block mb-1">Match %</label>
                        <input
                          type="text"
                          value={editForm.match_percentage}
                          onChange={(e) =>
                            setEditForm({ ...editForm, match_percentage: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 rounded bg-[#2c2c2c] border border-white/10 text-emerald-400 font-bold text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                          placeholder="98"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-400 block mb-1">Year</label>
                        <input
                          type="text"
                          value={editForm.release_year}
                          onChange={(e) =>
                            setEditForm({ ...editForm, release_year: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 rounded bg-[#2c2c2c] border border-white/10 text-zinc-200 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                          placeholder="2026"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-400 block mb-1">Age Rating</label>
                        <input
                          type="text"
                          value={editForm.age_rating}
                          onChange={(e) =>
                            setEditForm({ ...editForm, age_rating: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 rounded bg-[#2c2c2c] border border-white/10 text-zinc-200 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                          placeholder="16+"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-400 block mb-1">Quality Badge</label>
                        <input
                          type="text"
                          value={editForm.quality_badge}
                          onChange={(e) =>
                            setEditForm({ ...editForm, quality_badge: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 rounded bg-[#2c2c2c] border border-white/10 text-zinc-200 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                          placeholder="4K Ultra HD"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <div>
                        <label className="text-[10px] text-zinc-400 block mb-1">Audio Badge</label>
                        <input
                          type="text"
                          value={editForm.audio_badge}
                          onChange={(e) =>
                            setEditForm({ ...editForm, audio_badge: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 rounded bg-[#2c2c2c] border border-white/10 text-zinc-200 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                          placeholder="Spatial Audio"
                        />
                      </div>
                      <div className="flex items-center pt-4">
                        <label className="flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editForm.is_featured}
                            onChange={(e) =>
                              setEditForm({ ...editForm, is_featured: e.target.checked })
                            }
                            className="w-4 h-4 rounded text-[#008CFF] focus:ring-0 accent-[#008CFF]"
                          />
                          <span>Show &quot;#1 in Trending&quot; Badge</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Description Edit */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                      Synopsis & Editing Strategy
                    </label>
                    <textarea
                      rows={4}
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded bg-[#252525] border border-white/20 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] placeholder-zinc-500 leading-relaxed"
                      placeholder="Describe pacing, narrative arcs, and technical execution..."
                    />
                  </div>

                  {/* Retention Highlights Box Edit */}
                  <div className="p-4 rounded-lg bg-[#202020] border border-[#008CFF]/40 space-y-3 shadow-md">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <div className="flex items-center space-x-2">
                        <Award className="w-4 h-4 text-[#008CFF]" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider">
                          Edit Highlights Section Header
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddHighlight}
                        className="text-xs text-[#008CFF] hover:text-[#38a6ff] flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Add Bullet Point</span>
                      </button>
                    </div>

                    <div>
                      <input
                        type="text"
                        value={editForm.highlights_title}
                        onChange={(e) =>
                          setEditForm({ ...editForm, highlights_title: e.target.value })
                        }
                        className="w-full px-3 py-1.5 rounded bg-[#2c2c2c] border border-white/15 text-white font-bold text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                        placeholder="Section title (e.g. Retention Architecture Highlights)"
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <label className="text-[11px] font-semibold text-zinc-400 block">
                        Retention Bullet Points (rendered in video modal):
                      </label>
                      {editForm.retention_highlights.map((bullet, idx) => (
                        <div key={idx} className="flex items-center space-x-2">
                          <span className="text-[#008CFF] font-bold text-sm w-4 text-center">
                            •
                          </span>
                          <input
                            type="text"
                            value={bullet}
                            onChange={(e) => handleUpdateHighlight(idx, e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded bg-[#282828] border border-white/10 text-zinc-200 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none placeholder-zinc-500"
                            placeholder={`Highlight #${idx + 1}`}
                          />
                          {editForm.retention_highlights.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveHighlight(idx)}
                              className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors"
                              title="Delete this bullet"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column Edits (Cast, Genre, Software, Retention, CTA) */}
                <div className="space-y-4 text-xs border-t md:border-t-0 md:border-l border-white/10 md:pl-6 pt-4 md:pt-0">
                  <div className="space-y-1">
                    <label className="text-zinc-400 font-bold block uppercase tracking-wider text-[10px]">
                      Lead Video Editor:
                    </label>
                    <input
                      type="text"
                      value={editForm.editor_name}
                      onChange={(e) => setEditForm({ ...editForm, editor_name: e.target.value })}
                      className="w-full px-3 py-1.5 rounded bg-[#252525] border border-white/15 text-white text-xs font-semibold focus:ring-1 focus:ring-[#008CFF] outline-none"
                      placeholder="Shivam"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-400 font-bold block uppercase tracking-wider text-[10px]">
                      Category & Genre:
                    </label>
                    <input
                      type="text"
                      value={editForm.genre_tag}
                      onChange={(e) => setEditForm({ ...editForm, genre_tag: e.target.value })}
                      className="w-full px-3 py-1.5 rounded bg-[#252525] border border-white/15 text-zinc-200 text-xs font-medium focus:ring-1 focus:ring-[#008CFF] outline-none"
                      placeholder="e.g. Documentary Master Cut"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-400 font-bold block uppercase tracking-wider text-[10px]">
                      Software Suite:
                    </label>
                    <input
                      type="text"
                      value={editForm.software_suite}
                      onChange={(e) =>
                        setEditForm({ ...editForm, software_suite: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded bg-[#252525] border border-white/15 text-zinc-200 text-xs font-medium focus:ring-1 focus:ring-[#008CFF] outline-none"
                      placeholder="Premiere Pro, After Effects, DaVinci Resolve, iZotope RX"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-400 font-bold block uppercase tracking-wider text-[10px]">
                      Audience Retention Metric:
                    </label>
                    <input
                      type="text"
                      value={editForm.retention_rate}
                      onChange={(e) =>
                        setEditForm({ ...editForm, retention_rate: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded bg-[#252525] border border-white/15 text-emerald-400 text-xs font-semibold focus:ring-1 focus:ring-[#008CFF] outline-none"
                      placeholder="65%+ Average View Duration"
                    />
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <label className="text-zinc-400 font-bold block uppercase tracking-wider text-[10px]">
                      Commission Button CTA:
                    </label>
                    <input
                      type="text"
                      value={editForm.cta_button_text}
                      onChange={(e) =>
                        setEditForm({ ...editForm, cta_button_text: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded bg-[#252525] border border-white/15 text-white text-xs font-semibold focus:ring-1 focus:ring-[#008CFF] outline-none"
                      placeholder="Button text (e.g. Commission Similar Edit)"
                    />
                    <input
                      type="text"
                      value={editForm.cta_button_link}
                      onChange={(e) =>
                        setEditForm({ ...editForm, cta_button_link: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded bg-[#252525] border border-white/15 text-zinc-300 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                      placeholder="Target anchor or link (e.g. #contact)"
                    />
                  </div>

                  <div className="pt-3 flex flex-col gap-2">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex items-center justify-center w-full py-3 rounded bg-[#008CFF] hover:bg-[#0077db] text-white font-bold uppercase tracking-wider text-xs transition-colors shadow-lg shadow-[#008CFF]/20 min-h-[44px] cursor-pointer disabled:opacity-50"
                    >
                      {isSaving ? 'Saving...' : 'Save Video Panel Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="flex items-center justify-center w-full py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            /* Normal View Mode with CSS Selector Elements 1 through 11 */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 pt-2">
              {/* Left Column (Synopsis & Retention Breakdown) */}
              <div className="md:col-span-2 space-y-4">
                {/* Badges row */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold text-zinc-300">
                  <span className="text-emerald-400 font-extrabold text-sm">
                    {currentProject.match_percentage || 98}% Match
                  </span>
                  <span>{currentProject.release_year || '2026'}</span>
                  <span className="border border-zinc-500 px-1.5 py-0.2 rounded text-[10px] text-zinc-300">
                    {currentProject.age_rating || '16+'}
                  </span>
                  <span className="border border-zinc-500 px-1.5 py-0.2 rounded text-[10px] text-zinc-300">
                    {currentProject.quality_badge || '4K Ultra HD'}
                  </span>
                  <span className="border border-zinc-500 px-1.5 py-0.2 rounded text-[10px] text-zinc-300">
                    {currentProject.audio_badge || 'Spatial Audio'}
                  </span>
                  {currentProject.is_featured && (
                    <span className="bg-[#008CFF] text-white px-2 py-0.5 rounded text-[10px] uppercase font-black">
                      #1 in Trending
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line font-normal">
                  {currentProject.description}
                </p>

                {/* Editing & Retention Strategy Notes (div:nth-of-type(2)) */}
                <div className="group relative p-4 rounded bg-[#222222] border border-white/5 hover:border-white/15 transition-all space-y-2">
                  {/* div:nth-of-type(1) - Contains Selector 2 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-xs font-bold text-white uppercase tracking-wider">
                      <Award className="w-4 h-4 text-[#008CFF]" />
                      <span className="text-white font-bold tracking-wide">
                        {currentProject.highlights_title || 'Retention Architecture Highlights'}
                      </span>
                    </div>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-[11px] text-[#008CFF] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                      title="Edit highlights"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  </div>

                  {/* div:nth-of-type(2) - Contains Selectors 1, 5, 3, 4 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300 pt-1">
                    {/* div:nth-of-type(1) - Contains Selector 1 */}
                    <div className="flex items-start space-x-1.5">
                      <span className="text-[#008CFF] font-bold text-sm leading-none mt-0.5">•</span>
                      <span className="text-zinc-300">
                        {highlights[0] || 'Hook engineered to prevent 30-second drop-off'}
                      </span>
                    </div>

                    {/* div:nth-of-type(2) - Contains Selector 5 */}
                    <div className="flex items-start space-x-1.5">
                      <span className="text-[#008CFF] font-bold text-sm leading-none mt-0.5">•</span>
                      <span className="text-zinc-300">
                        {highlights[1] || 'Bespoke sound design & micro-risers every 2.5s'}
                      </span>
                    </div>

                    {/* div:nth-of-type(3) - Contains Selector 3 */}
                    <div className="flex items-start space-x-1.5">
                      <span className="text-[#008CFF] font-bold text-sm leading-none mt-0.5">•</span>
                      <span className="text-zinc-300">
                        {highlights[2] || 'Kinetic typography & zoom snaps'}
                      </span>
                    </div>

                    {/* div:nth-of-type(4) - Contains Selector 4 */}
                    <div className="flex items-start space-x-1.5">
                      <span className="text-[#008CFF] font-bold text-sm leading-none mt-0.5">•</span>
                      <span className="text-zinc-300">
                        {highlights[3] || 'Color graded for vibrant mobile HDR displays'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column (Cast, Genres, Softwares) (div:nth-of-type(2)) */}
              <div className="group relative space-y-4 text-xs border-t md:border-t-0 md:border-l border-white/10 md:pl-6 pt-4 md:pt-0">
                {/* div:nth-of-type(1) - Contains Selector 11 */}
                <div className="p-1 rounded hover:bg-white/[0.03] transition-colors relative">
                  <span className="text-zinc-500 block mb-0.5">Lead Video Editor:</span>
                  <span className="text-white font-semibold">
                    {currentProject.editor_name || 'Shivam'}
                  </span>
                </div>

                {/* div:nth-of-type(2) - Contains Selector 10 */}
                <div className="p-1 rounded hover:bg-white/[0.03] transition-colors relative">
                  <span className="text-zinc-500 block mb-0.5">Category & Genre:</span>
                  <span className="text-zinc-300 font-medium">
                    {currentProject.genre_tag || currentProject.category?.name || 'Showcase Edit'}
                  </span>
                </div>

                {/* div:nth-of-type(3) - Contains Selectors 9 & 8 */}
                <div className="p-1 rounded hover:bg-white/[0.03] transition-colors relative">
                  <span className="text-zinc-500 block mb-0.5">Software Suite:</span>
                  <span className="text-zinc-300 font-medium leading-relaxed block">
                    {currentProject.software_suite ||
                      'Premiere Pro, After Effects, DaVinci Resolve, iZotope RX'}
                  </span>
                </div>

                {/* div:nth-of-type(4) - Contains Selector 6 */}
                <div className="p-1 rounded hover:bg-white/[0.03] transition-colors relative">
                  <span className="text-zinc-500 block mb-0.5">Audience Retention:</span>
                  <span className="text-emerald-400 font-semibold">
                    {currentProject.retention_rate || '65%+ Average View Duration'}
                  </span>
                </div>

                {/* div:nth-of-type(5) - Contains Selector 7 */}
                <div className="pt-2">
                  <a
                    href={currentProject.cta_button_link || '#contact'}
                    onClick={onClose}
                    className="flex items-center justify-center w-full py-3 rounded bg-[#008CFF] hover:bg-[#0077db] text-white font-bold uppercase tracking-wider text-xs transition-colors shadow-lg min-h-[44px]"
                  >
                    {currentProject.cta_button_text || 'Commission Similar Edit'}
                  </a>
                </div>
              </div>
            </div>
          )}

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
                        src={
                          rel.thumbnail_url ||
                          'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80'
                        }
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
                        <span className="text-emerald-400 font-bold">
                          {rel.match_percentage || 97}% Match
                        </span>
                        <span className="text-zinc-500">
                          {rel.quality_badge?.replace(' Ultra HD', '') || '4K'}
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-white line-clamp-1 group-hover:text-[#008CFF] transition-colors">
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
