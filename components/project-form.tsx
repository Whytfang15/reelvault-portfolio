'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  Play,
  Check,
  AlertCircle,
  Film,
  Sparkles,
  Award,
  PlusCircle,
  Trash2,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Project, Category, supabase } from '@/lib/supabase-client';
import { parseVideoUrl } from '@/lib/video-utils';

interface ProjectFormProps {
  initialProject?: Project | null;
  categories: Category[];
  onSave: (savedProject: Project) => void;
  onCancel: () => void;
}

export function ProjectForm({
  initialProject,
  categories,
  onSave,
  onCancel,
}: ProjectFormProps) {
  const [formData, setFormData] = useState<Partial<Project>>({
    title: initialProject?.title || '',
    description: initialProject?.description || '',
    category_id: initialProject?.category_id || (categories[0]?.id || ''),
    video_url: initialProject?.video_url || '',
    video_type: initialProject?.video_type || 'youtube',
    thumbnail_url: initialProject?.thumbnail_url || '',
    is_featured: initialProject?.is_featured ?? false,
    display_order: initialProject?.display_order ?? 1,
    published: initialProject?.published ?? true,

    // Video Panel Section Customization
    editor_name: initialProject?.editor_name || 'Shivam',
    genre_tag: initialProject?.genre_tag || '',
    software_suite:
      initialProject?.software_suite || 'Premiere Pro, After Effects, DaVinci Resolve, iZotope RX',
    retention_rate: initialProject?.retention_rate || '65%+ Average View Duration',
    highlights_title: initialProject?.highlights_title || 'Retention Architecture Highlights',
    retention_highlights:
      initialProject?.retention_highlights && initialProject.retention_highlights.length > 0
        ? [...initialProject.retention_highlights]
        : [
            'Hook engineered to prevent 30-second drop-off',
            'Bespoke sound design & micro-risers every 2.5s',
            'Kinetic typography & zoom snaps',
            'Color graded for vibrant mobile HDR displays',
          ],
    cta_button_text: initialProject?.cta_button_text || 'Commission Similar Edit',
    cta_button_link: initialProject?.cta_button_link || '#contact',
    quality_badge: initialProject?.quality_badge || '4K Ultra HD',
    audio_badge: initialProject?.audio_badge || 'Spatial Audio',
    age_rating: initialProject?.age_rating || '16+',
    release_year: initialProject?.release_year || '2026',
    match_percentage: initialProject?.match_percentage || 98,
  });

  const [panelSectionOpen, setPanelSectionOpen] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Auto-detect video type when video_url changes
  useEffect(() => {
    if (formData.video_url) {
      const parsed = parseVideoUrl(formData.video_url);
      setFormData((prev) => ({
        ...prev,
        video_type: parsed.type,
      }));
    }
  }, [formData.video_url]);

  const parsedVideo = parseVideoUrl(formData.video_url || '');

  // Handle image upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
      const filePath = `thumbnails/${fileName}`;

      const { data, error } = await supabase.storage
        .from('thumbnails')
        .upload(filePath, file);

      if (error) {
        throw error;
      }

      const { data: urlData } = supabase.storage
        .from('thumbnails')
        .getPublicUrl(filePath);

      setFormData((prev) => ({
        ...prev,
        thumbnail_url: urlData.publicUrl,
      }));
    } catch (err: any) {
      console.error('Upload failed, using fallback FileReader', err);
      // Fallback: read directly as DataURL so the admin can still save immediately
      const reader = new FileReader();
      reader.onload = () => {
        setFormData((prev) => ({
          ...prev,
          thumbnail_url: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
    }
  };

  const handleAddHighlight = () => {
    setFormData((prev) => ({
      ...prev,
      retention_highlights: [...(prev.retention_highlights || []), ''],
    }));
  };

  const handleUpdateHighlight = (idx: number, val: string) => {
    setFormData((prev) => {
      const arr = [...(prev.retention_highlights || [])];
      arr[idx] = val;
      return { ...prev, retention_highlights: arr };
    });
  };

  const handleRemoveHighlight = (idx: number) => {
    setFormData((prev) => {
      const arr = (prev.retention_highlights || []).filter((_, i) => i !== idx);
      return { ...prev, retention_highlights: arr };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const parsed = parseVideoUrl(formData.video_url || '');
      // If no thumbnail was uploaded and it's YouTube, use default YouTube thumbnail
      let finalThumb = formData.thumbnail_url;
      if (!finalThumb && parsed.defaultThumbnail) {
        finalThumb = parsed.defaultThumbnail;
      }

      const payload: Partial<Project> = {
        ...formData,
        thumbnail_url: finalThumb || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1280&auto=format&fit=crop&q=80',
        video_type: parsed.type,
      };

      if (initialProject?.id) {
        const { data, error } = await supabase
          .from('projects')
          .update(payload)
          .eq('id', initialProject.id);

        if (error) throw error;
        onSave({ ...initialProject, ...payload } as Project);
      } else {
        const { data, error } = await supabase
          .from('projects')
          .insert([payload]);

        if (error) throw error;
        const created = (data && data[0]) || {
          id: 'proj-' + Date.now(),
          ...payload,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        onSave(created as Project);
      }
    } catch (err) {
      console.error('Error saving project', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#181818] border border-white/[0.08] rounded-lg shadow-2xl p-4 sm:p-8 space-y-5 sm:space-y-6 my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-3 sm:pb-4">
          <div className="flex items-center space-x-2.5">
            <span className="w-7 h-7 rounded bg-[#008CFF] flex items-center justify-center text-white font-netflix text-sm font-black flex-shrink-0">
              F
            </span>
            <h2 className="text-lg sm:text-xl font-bold font-netflix text-white tracking-wide">
              {initialProject ? 'EDIT MASTER CUT' : 'NEW MASTER CUT'}
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="p-2 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
              Project Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. How MrBeast Edits 100M View Videos"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 rounded bg-[#333333] border-0 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] placeholder-zinc-400 min-h-[44px]"
            />
          </div>

          {/* Video URL & Detection */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Video URL (YouTube, Vimeo, Google Drive, or Direct .mp4) *
              </label>
              {formData.video_url && (
                <button
                  type="button"
                  onClick={() => setPreviewOpen(!previewOpen)}
                  className="text-xs text-[#008CFF] hover:text-[#38a6ff] flex items-center gap-1 font-semibold p-1"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{previewOpen ? 'Hide' : 'Preview'}</span>
                </button>
              )}
            </div>
            <input
              type="url"
              required
              placeholder="https://www.youtube.com/watch?v=..."
              value={formData.video_url}
              onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
              className="w-full px-4 py-3 rounded bg-[#333333] border-0 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] placeholder-zinc-400 min-h-[44px]"
            />
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-zinc-400 pt-0.5">
              <span>Detected Engine: <strong className="text-white uppercase font-mono">{formData.video_type || 'unknown'}</strong></span>
              {parsedVideo.defaultThumbnail && !formData.thumbnail_url && (
                <span className="text-emerald-400">✓ Auto YouTube thumbnail available</span>
              )}
            </div>
          </div>

          {/* Live Video Preview Box */}
          {previewOpen && formData.video_url && (
            <div
              className="relative aspect-video w-full shrink-0 rounded overflow-hidden bg-black border border-white/15"
              style={{ aspectRatio: '16 / 9' }}
            >
              {parsedVideo.embedUrl ? (
                <iframe
                  src={parsedVideo.embedUrl}
                  className="absolute inset-0 w-full h-full border-0"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 w-full h-full flex items-center justify-center text-zinc-400 text-xs">
                  Invalid or unparseable embed URL
                </div>
              )}
            </div>
          )}

          {/* Category & Display Order */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Category *
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-4 py-3 rounded bg-[#333333] border-0 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] min-h-[44px]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Row Display Order
              </label>
              <input
                type="number"
                min={1}
                value={formData.display_order}
                onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 1 })}
                className="w-full px-4 py-3 rounded bg-[#333333] border-0 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] min-h-[44px]"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
              Synopsis & Editing Techniques
            </label>
            <textarea
              rows={3}
              placeholder="Narrative hook, sound design layers, retention pacing tricks..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 rounded bg-[#333333] border-0 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] placeholder-zinc-400 resize-none"
            />
          </div>

          {/* Thumbnail Upload */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center justify-between">
              <span>Thumbnail Poster</span>
              <span className="text-zinc-500 font-normal lowercase text-[10px] sm:text-xs">(auto-populated if YouTube)</span>
            </label>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <label className="cursor-pointer flex items-center justify-center space-x-2 px-4 py-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-bold uppercase tracking-wider text-white border border-white/10 transition-colors w-full sm:w-auto min-h-[44px]">
                <Upload className="w-4 h-4" />
                <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <div className="flex items-center gap-2 flex-1">
                <span className="text-xs text-zinc-500 whitespace-nowrap hidden sm:inline">or URL:</span>
                <input
                  type="url"
                  placeholder="https://... (direct image URL)"
                  value={formData.thumbnail_url || ''}
                  onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
                  className="w-full px-4 py-2.5 rounded bg-[#333333] border-0 text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#008CFF] min-h-[44px]"
                />
              </div>
            </div>

            {formData.thumbnail_url && (
              <div className="relative aspect-video w-40 sm:w-48 rounded overflow-hidden border border-white/15 mt-2 bg-black">
                <img
                  src={formData.thumbnail_url}
                  alt="Thumbnail preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Video Panel & Retention Architecture (Modal Display) */}
          <div className="rounded-lg bg-[#222222] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => setPanelSectionOpen(!panelSectionOpen)}
              className="w-full px-4 py-3 bg-[#262626] hover:bg-[#2a2a2a] flex items-center justify-between text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-[#008CFF]" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Video Panel Details & Retention Highlights
                </span>
              </div>
              {panelSectionOpen ? (
                <ChevronUp className="w-4 h-4 text-zinc-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-zinc-400" />
              )}
            </button>

            {panelSectionOpen && (
              <div className="p-4 space-y-4 border-t border-white/5">
                {/* Editor, Genre, Retention Rate */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider block">
                      Lead Video Editor
                    </label>
                    <input
                      type="text"
                      value={formData.editor_name || ''}
                      onChange={(e) => setFormData({ ...formData, editor_name: e.target.value })}
                      placeholder="e.g. Shivam"
                      className="w-full px-3 py-2 rounded bg-[#333333] border-0 text-white text-xs focus:ring-2 focus:ring-[#008CFF] outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider block">
                      Category / Genre Tag
                    </label>
                    <input
                      type="text"
                      value={formData.genre_tag || ''}
                      onChange={(e) => setFormData({ ...formData, genre_tag: e.target.value })}
                      placeholder="e.g. Showcase Edit"
                      className="w-full px-3 py-2 rounded bg-[#333333] border-0 text-white text-xs focus:ring-2 focus:ring-[#008CFF] outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider block">
                      Audience Retention Metric
                    </label>
                    <input
                      type="text"
                      value={formData.retention_rate || ''}
                      onChange={(e) => setFormData({ ...formData, retention_rate: e.target.value })}
                      placeholder="e.g. 68%+ Average View Duration"
                      className="w-full px-3 py-2 rounded bg-[#333333] border-0 text-white text-xs focus:ring-2 focus:ring-[#008CFF] outline-none"
                    />
                  </div>
                </div>

                {/* Software Suite */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider block">
                    Software Suite
                  </label>
                  <input
                    type="text"
                    value={formData.software_suite || ''}
                    onChange={(e) => setFormData({ ...formData, software_suite: e.target.value })}
                    placeholder="e.g. Premiere Pro, After Effects, DaVinci Resolve, iZotope RX"
                    className="w-full px-3 py-2 rounded bg-[#333333] border-0 text-white text-xs focus:ring-2 focus:ring-[#008CFF] outline-none"
                  />
                </div>

                {/* Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">Match %</label>
                    <input
                      type="text"
                      value={formData.match_percentage || ''}
                      onChange={(e) => setFormData({ ...formData, match_percentage: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded bg-[#333333] border-0 text-emerald-400 font-bold text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">Year</label>
                    <input
                      type="text"
                      value={formData.release_year || ''}
                      onChange={(e) => setFormData({ ...formData, release_year: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded bg-[#333333] border-0 text-zinc-200 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">Age Rating</label>
                    <input
                      type="text"
                      value={formData.age_rating || ''}
                      onChange={(e) => setFormData({ ...formData, age_rating: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded bg-[#333333] border-0 text-zinc-200 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">Quality</label>
                    <input
                      type="text"
                      value={formData.quality_badge || ''}
                      onChange={(e) => setFormData({ ...formData, quality_badge: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded bg-[#333333] border-0 text-zinc-200 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-[10px] text-zinc-400 block mb-1">Audio</label>
                    <input
                      type="text"
                      value={formData.audio_badge || ''}
                      onChange={(e) => setFormData({ ...formData, audio_badge: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded bg-[#333333] border-0 text-zinc-200 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                    />
                  </div>
                </div>

                {/* Retention Highlights Header & Bullets */}
                <div className="p-3 rounded bg-[#1e1e1e] border border-white/5 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                    <span className="text-[11px] font-bold text-white uppercase tracking-wider">
                      Retention Highlights (Bullet Points)
                    </span>
                    <button
                      type="button"
                      onClick={handleAddHighlight}
                      className="text-xs text-[#008CFF] hover:text-[#38a6ff] flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Add Bullet</span>
                    </button>
                  </div>

                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">Section Header</label>
                    <input
                      type="text"
                      value={formData.highlights_title || ''}
                      onChange={(e) => setFormData({ ...formData, highlights_title: e.target.value })}
                      placeholder="Retention Architecture Highlights"
                      className="w-full px-3 py-1.5 rounded bg-[#2b2b2b] border-0 text-white text-xs font-bold focus:ring-1 focus:ring-[#008CFF] outline-none"
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    {(formData.retention_highlights || []).map((bullet, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <span className="text-[#008CFF] font-bold text-sm w-4 text-center">•</span>
                        <input
                          type="text"
                          value={bullet}
                          onChange={(e) => handleUpdateHighlight(idx, e.target.value)}
                          placeholder={`Highlight point #${idx + 1}`}
                          className="flex-1 px-3 py-1.5 rounded bg-[#2b2b2b] border-0 text-zinc-200 text-xs focus:ring-1 focus:ring-[#008CFF] outline-none"
                        />
                        {(formData.retention_highlights || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveHighlight(idx)}
                            className="p-1 text-zinc-500 hover:text-red-400 transition-colors"
                            title="Remove bullet"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Commission Button CTA */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider block">
                      Commission Button Text
                    </label>
                    <input
                      type="text"
                      value={formData.cta_button_text || ''}
                      onChange={(e) => setFormData({ ...formData, cta_button_text: e.target.value })}
                      placeholder="Commission Similar Edit"
                      className="w-full px-3 py-2 rounded bg-[#333333] border-0 text-white text-xs focus:ring-2 focus:ring-[#008CFF] outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider block">
                      Commission Target Link
                    </label>
                    <input
                      type="text"
                      value={formData.cta_button_link || ''}
                      onChange={(e) => setFormData({ ...formData, cta_button_link: e.target.value })}
                      placeholder="#contact"
                      className="w-full px-3 py-2 rounded bg-[#333333] border-0 text-white text-xs focus:ring-2 focus:ring-[#008CFF] outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Toggles: Featured & Published */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 border-t border-white/10">
            <label className="flex items-center space-x-3 cursor-pointer p-3 rounded bg-black/40 border border-white/5 hover:border-white/20 min-h-[44px]">
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                className="w-5 h-5 text-[#008CFF] rounded focus:ring-0 accent-[#008CFF]"
              />
              <div>
                <span className="text-xs font-bold text-white block">Hero Spotlight</span>
                <span className="text-[11px] text-zinc-400 block">Feature at top of homepage</span>
              </div>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer p-3 rounded bg-black/40 border border-white/5 hover:border-white/20 min-h-[44px]">
              <input
                type="checkbox"
                checked={formData.published}
                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                className="w-5 h-5 text-[#008CFF] rounded focus:ring-0 accent-[#008CFF]"
              />
              <div>
                <span className="text-xs font-bold text-white block">Live Stream State</span>
                <span className="text-[11px] text-zinc-400 block">Visible to public visitors</span>
              </div>
            </label>
          </div>

          {/* Form Actions */}
          <div className="pt-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 border-t border-white/10">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-3 sm:py-2.5 rounded text-zinc-300 hover:text-white hover:bg-zinc-800 text-xs font-bold uppercase tracking-wider transition-colors min-h-[44px] flex items-center justify-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 sm:py-2.5 rounded bg-[#008CFF] hover:bg-[#0077db] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#008CFF]/20 flex items-center justify-center space-x-2 transition-all disabled:opacity-50 min-h-[44px]"
            >
              {saving ? <span>Saving...</span> : <span>Save Master Cut</span>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
