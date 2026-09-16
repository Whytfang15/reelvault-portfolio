'use client';

import React, { useState, useEffect } from 'react';
import {
  Save,
  RotateCcw,
  Check,
  Globe,
  Sliders,
  Play,
  User,
  Mail,
  FileText,
  Plus,
  Trash2,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Film,
  Upload,
  Camera,
  Loader2,
  ImageIcon,
} from 'lucide-react';
import {
  SiteSettings,
  DEFAULT_SITE_SETTINGS,
  getSiteSettings,
  saveSiteSettings,
  Project,
  supabase,
} from '@/lib/supabase-client';

interface AdminSiteSettingsProps {
  projects: Project[];
  onSaved?: () => void;
}

export function AdminSiteSettings({ projects, onSaved }: AdminSiteSettingsProps) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [activeSubTab, setActiveSubTab] = useState<
    'branding' | 'hero' | 'about' | 'contact' | 'footer'
  >('branding');
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const current = await getSiteSettings();
      setSettings(current);
      if (current.profile_avatar_url) {
        setAvatarPreview(current.profile_avatar_url);
      }
    }
    load();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (< 10MB)
    if (file.size > 10 * 1024 * 1024) {
      showToast('Image is too large. Please select an image under 10MB.');
      return;
    }

    setAvatarUploading(true);
    try {
      const fileExt = file.name.split('.').pop() || 'png';
      const fileName = `avatar_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      let uploadedUrl = '';
      try {
        const { data, error } = await supabase.storage
          .from('thumbnails')
          .upload(filePath, file);

        if (!error && data) {
          const { data: urlData } = supabase.storage
            .from('thumbnails')
            .getPublicUrl(filePath);
          if (urlData?.publicUrl) {
            uploadedUrl = urlData.publicUrl;
          }
        }
      } catch (storageErr) {
        console.warn('Storage bucket upload fallback:', storageErr);
      }

      // If storage returned no url or failed, fallback gracefully to FileReader data URL
      if (!uploadedUrl) {
        uploadedUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(file);
        });
      }

      setAvatarPreview(uploadedUrl);
      const updated = { ...settings, profile_avatar_url: uploadedUrl };
      setSettings(updated);
      await saveSiteSettings(updated);
      showToast('New profile photo uploaded & saved!');
      if (onSaved) onSaved();
    } catch (err) {
      console.error('Failed to process avatar file', err);
      showToast('Failed to upload profile photo. Please try again.');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleResetAvatar = async () => {
    const defaultUrl = '/5b2ee33f-bfe3-4371-bcd5-4bc306e9b9d1.png';
    setAvatarPreview(defaultUrl);
    const updated = { ...settings, profile_avatar_url: defaultUrl };
    setSettings(updated);
    try {
      await saveSiteSettings(updated);
      showToast('Profile photo reset to default avatar.');
      if (onSaved) onSaved();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(settings);
      showToast('All site template settings saved successfully!');
      if (onSaved) onSaved();
    } catch (err) {
      console.error('Failed to save site settings', err);
      showToast('Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    try {
      await saveSiteSettings(DEFAULT_SITE_SETTINGS);
      setSettings(DEFAULT_SITE_SETTINGS);
      setConfirmResetOpen(false);
      showToast('Site settings reset to original defaults.');
      if (onSaved) onSaved();
    } catch (err) {
      console.error('Failed to reset', err);
    } finally {
      setSaving(false);
    }
  };

  // Stat item helpers
  const handleStatChange = (index: number, field: 'label' | 'value', val: string) => {
    const updated = [...(settings.about_stats || [])];
    updated[index] = { ...updated[index], [field]: val };
    setSettings({ ...settings, about_stats: updated });
  };

  const handleAddStat = () => {
    setSettings({
      ...settings,
      about_stats: [...(settings.about_stats || []), { label: 'New Metric', value: '100+' }],
    });
  };

  const handleRemoveStat = (index: number) => {
    setSettings({
      ...settings,
      about_stats: (settings.about_stats || []).filter((_, i) => i !== index),
    });
  };

  // Skill item helpers
  const handleSkillChange = (index: number, field: 'title' | 'description', val: string) => {
    const updated = [...(settings.about_skills || [])];
    updated[index] = { ...updated[index], [field]: val };
    setSettings({ ...settings, about_skills: updated });
  };

  const handleAddSkill = () => {
    setSettings({
      ...settings,
      about_skills: [
        ...(settings.about_skills || []),
        { title: 'New Signature Skill', description: 'Editorial and retention methodology...' },
      ],
    });
  };

  const handleRemoveSkill = (index: number) => {
    setSettings({
      ...settings,
      about_skills: (settings.about_skills || []).filter((_, i) => i !== index),
    });
  };

  // Tool tag helpers
  const handleToolChange = (index: number, val: string) => {
    const updated = [...(settings.about_tools || [])];
    updated[index] = val;
    setSettings({ ...settings, about_tools: updated });
  };

  const handleAddTool = () => {
    setSettings({
      ...settings,
      about_tools: [...(settings.about_tools || []), 'New Suite Tool'],
    });
  };

  const handleRemoveTool = (index: number) => {
    setSettings({
      ...settings,
      about_tools: (settings.about_tools || []).filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg bg-[#222] border border-emerald-500/40 text-emerald-400 text-xs font-semibold shadow-2xl flex items-center space-x-2 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-lg bg-[#181818] border border-white/[0.08]">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-[#008CFF]" />
            <span>Site Content & Template Customizer</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Update all portfolio text, branding, personal profile picture, hero spotlight video, services, and contact info without touching code.
          </p>
        </div>
        <div className="flex items-center space-x-2 sm:space-x-3">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-semibold transition-colors min-h-[38px] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded bg-[#008CFF] hover:bg-[#0077db] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#008CFF]/25 transition-colors disabled:opacity-50 min-h-[38px] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving Changes...' : 'Save All Settings'}</span>
          </button>
        </div>
      </div>

      {/* Section Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 border-b border-white/10">
        {[
          { id: 'branding', label: 'Branding & Profile', icon: Globe },
          { id: 'hero', label: 'Featured Hero Video', icon: Play },
          { id: 'about', label: 'About & Skills', icon: User },
          { id: 'contact', label: 'Contact & Socials', icon: Mail },
          { id: 'footer', label: 'Footer & Legal', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-t text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap min-h-[40px] cursor-pointer ${
                isActive
                  ? 'bg-[#181818] text-[#008CFF] border-b-2 border-[#008CFF]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Form Panels */}
      <div className="p-5 sm:p-7 rounded-b-lg rounded-tr-lg bg-[#181818] border border-white/[0.08] shadow-2xl space-y-6">
        {/* 1. BRANDING & NAVIGATION */}
        {activeSubTab === 'branding' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Globe className="w-4 h-4 text-[#008CFF]" />
                <span>Website Identity & Header Logo</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Configure your portfolio studio name, personal avatar, and top navigation bar branding.
              </p>
            </div>

            {/* Profile Picture / Avatar Editor */}
            <div className="p-5 rounded-lg bg-[#202020] border border-[#008CFF]/30 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                    <Camera className="w-4 h-4 text-[#008CFF]" />
                    <span>Personal Profile Picture (Header Avatar)</span>
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Upload or update your personal photo displayed in the top-right header and profile dropdown.
                  </p>
                </div>
                {avatarUploading && (
                  <span className="inline-flex items-center space-x-1.5 text-xs text-[#008CFF] font-medium">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Uploading photo...</span>
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pt-1">
                {/* Circular Avatar Preview with Electric Blue Ring */}
                <div className="relative flex-shrink-0 group">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full p-[2px] bg-gradient-to-tr from-[#008CFF] via-[#38bdf8] to-[#0055B3] shadow-[0_0_20px_rgba(0,140,255,0.45)] flex items-center justify-center">
                    <div className="w-full h-full rounded-full overflow-hidden bg-[#070D1A] flex items-center justify-center">
                      <img
                        src={avatarPreview || settings.profile_avatar_url || '/5b2ee33f-bfe3-4371-bcd5-4bc306e9b9d1.png'}
                        alt="Profile Preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-[center_20%]"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/5b2ee33f-bfe3-4371-bcd5-4bc306e9b9d1.png';
                        }}
                      />
                    </div>
                  </div>
                  <label
                    htmlFor="profile-avatar-upload"
                    className="absolute bottom-0 right-0 p-1.5 rounded-full bg-[#008CFF] text-white hover:bg-[#0077db] transition-colors shadow-lg cursor-pointer border-2 border-[#181818]"
                    title="Change profile picture"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </label>
                </div>

                {/* Upload & controls */}
                <div className="space-y-3 min-w-0 flex-1 w-full">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label
                      htmlFor="profile-avatar-upload"
                      className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded bg-[#008CFF] hover:bg-[#0077db] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-md shadow-[#008CFF]/25 min-h-[36px]"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload New Picture</span>
                    </label>
                    <input
                      id="profile-avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarFileChange}
                    />

                    {settings.profile_avatar_url !== '/5b2ee33f-bfe3-4371-bcd5-4bc306e9b9d1.png' && (
                      <button
                        type="button"
                        onClick={handleResetAvatar}
                        className="inline-flex items-center space-x-1.5 px-3 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-semibold transition-colors min-h-[36px] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset to Default</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-zinc-400">
                      Direct Photo Image URL or Path
                    </label>
                    <input
                      type="text"
                      value={settings.profile_avatar_url || ''}
                      onChange={(e) => {
                        setSettings({ ...settings, profile_avatar_url: e.target.value });
                        setAvatarPreview(e.target.value);
                      }}
                      placeholder="/5b2ee33f-bfe3-4371-bcd5-4bc306e9b9d1.png or https://..."
                      className="w-full px-3 py-1.5 rounded bg-[#181818] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#008CFF]"
                    />
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Supports JPG, PNG, and WebP. Changes will reflect instantly on your portfolio header and navigation menu.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Site Name (Wordmark)
                </label>
                <input
                  type="text"
                  value={settings.site_name}
                  onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
                  placeholder="e.g. FONS"
                  className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Sub-brand / Tagline in Header
                </label>
                <input
                  type="text"
                  value={settings.site_subtitle}
                  onChange={(e) => setSettings({ ...settings, site_subtitle: e.target.value })}
                  placeholder="e.g. SHIVAM • ORIGINALS"
                  className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Logo Badge Letter
                </label>
                <input
                  type="text"
                  maxLength={2}
                  value={settings.logo_letter}
                  onChange={(e) => setSettings({ ...settings, logo_letter: e.target.value.toUpperCase() })}
                  placeholder="e.g. F"
                  className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] transition-colors font-bold text-center"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08]">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-3">
                Navigation Menu Labels
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400">Home Link Label</label>
                  <input
                    type="text"
                    value={settings.nav_home}
                    onChange={(e) => setSettings({ ...settings, nav_home: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#008CFF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400">Portfolio Link Label</label>
                  <input
                    type="text"
                    value={settings.nav_portfolio}
                    onChange={(e) => setSettings({ ...settings, nav_portfolio: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#008CFF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400">About Link Label</label>
                  <input
                    type="text"
                    value={settings.nav_about}
                    onChange={(e) => setSettings({ ...settings, nav_about: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#008CFF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400">Contact Link Label</label>
                  <input
                    type="text"
                    value={settings.nav_contact}
                    onChange={(e) => setSettings({ ...settings, nav_contact: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#008CFF]"
                  />
                </div>
              </div>

              <div className="mt-4 max-w-sm space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-400">Primary CTA Button Label</label>
                <input
                  type="text"
                  value={settings.nav_cta_button}
                  onChange={(e) => setSettings({ ...settings, nav_cta_button: e.target.value })}
                  placeholder="e.g. Hire Shivam"
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#008CFF]"
                />
              </div>
            </div>
          </div>
        )}

        {/* 2. FEATURED HERO VIDEO */}
        {activeSubTab === 'hero' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Play className="w-4 h-4 text-[#E50914]" />
                <span>Featured Hero Showcase</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Select which cut commands the top Netflix-style spotlight, plus customize metadata badges.
              </p>
            </div>

            {/* Project Picker for Hero */}
            <div className="p-4 rounded-lg bg-[#222] border border-[#E50914]/30 space-y-2">
              <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Film className="w-4 h-4 text-[#E50914]" />
                <span>Active Hero Spotlight Video</span>
              </label>
              <select
                value={settings.hero_featured_project_id || ''}
                onChange={(e) => setSettings({ ...settings, hero_featured_project_id: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded bg-[#181818] border border-white/15 text-white text-sm focus:outline-none focus:border-[#E50914] transition-colors"
              >
                <option value="">Default (First project marked as featured)</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} {p.is_featured ? '★ [Featured]' : ''}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-zinc-400">
                You can directly choose any project in your portfolio to be the hero spotlight, or leave as Default to use the project starred with the feature badge.
              </p>
            </div>

            {/* Badges & Meta */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-400">Top 10 Badge</label>
                <input
                  type="text"
                  value={settings.hero_top10_badge}
                  onChange={(e) => setSettings({ ...settings, hero_top10_badge: e.target.value })}
                  placeholder="#1 in Portfolio"
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-400">Match Rate</label>
                <input
                  type="text"
                  value={settings.hero_match_rate}
                  onChange={(e) => setSettings({ ...settings, hero_match_rate: e.target.value })}
                  placeholder="99% Match"
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-400">Release Year</label>
                <input
                  type="text"
                  value={settings.hero_year}
                  onChange={(e) => setSettings({ ...settings, hero_year: e.target.value })}
                  placeholder="2026"
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-400">Quality Badge</label>
                <input
                  type="text"
                  value={settings.hero_quality_badge}
                  onChange={(e) => setSettings({ ...settings, hero_quality_badge: e.target.value })}
                  placeholder="4K Ultra HD"
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-400">Audio Badge</label>
                <input
                  type="text"
                  value={settings.hero_audio_badge}
                  onChange={(e) => setSettings({ ...settings, hero_audio_badge: e.target.value })}
                  placeholder="Spatial Audio 5.1"
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-400">Hero Kicker</label>
                <input
                  type="text"
                  value={settings.hero_kicker}
                  onChange={(e) => setSettings({ ...settings, hero_kicker: e.target.value })}
                  placeholder="A FONS ORIGINAL SHOWCASE"
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                />
              </div>
            </div>

            {/* Custom Overrides (Optional) */}
            <div className="pt-3 border-t border-white/[0.08] space-y-4">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Custom Hero Headline & Description Overrides (Optional)
              </h4>
              <p className="text-xs text-zinc-400">
                Leave empty to automatically display the selected video&apos;s title and description.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400">Custom Title Override</label>
                  <input
                    type="text"
                    value={settings.hero_override_title || ''}
                    onChange={(e) => setSettings({ ...settings, hero_override_title: e.target.value })}
                    placeholder="Leave empty to use project title"
                    className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400">Custom Backdrop Thumbnail URL</label>
                  <input
                    type="url"
                    value={settings.hero_override_thumbnail || ''}
                    onChange={(e) => setSettings({ ...settings, hero_override_thumbnail: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-400">Custom Hero Description Override</label>
                <textarea
                  rows={2}
                  value={settings.hero_override_description || ''}
                  onChange={(e) => setSettings({ ...settings, hero_override_description: e.target.value })}
                  placeholder="Leave empty to use project description"
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914] resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* 3. ABOUT & SKILLS */}
        {activeSubTab === 'about' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <User className="w-4 h-4 text-[#E50914]" />
                <span>About Section, Philosophy & Skills</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Manage your bio, key achievements, retention stats, and signature skill cards.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Section Kicker
                </label>
                <input
                  type="text"
                  value={settings.about_kicker}
                  onChange={(e) => setSettings({ ...settings, about_kicker: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Availability Status Badge
                </label>
                <input
                  type="text"
                  value={settings.about_availability}
                  onChange={(e) => setSettings({ ...settings, about_availability: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Main Headline
              </label>
              <input
                type="text"
                value={settings.about_headline}
                onChange={(e) => setSettings({ ...settings, about_headline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#E50914]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Sub-headline
              </label>
              <input
                type="text"
                value={settings.about_subheadline}
                onChange={(e) => setSettings({ ...settings, about_subheadline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#E50914]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Editorial Philosophy Quote
              </label>
              <textarea
                rows={2}
                value={settings.about_quote}
                onChange={(e) => setSettings({ ...settings, about_quote: e.target.value })}
                className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914] resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Biography Paragraph 1
                </label>
                <textarea
                  rows={3}
                  value={settings.about_bio_p1}
                  onChange={(e) => setSettings({ ...settings, about_bio_p1: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914] resize-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Biography Paragraph 2
                </label>
                <textarea
                  rows={3}
                  value={settings.about_bio_p2}
                  onChange={(e) => setSettings({ ...settings, about_bio_p2: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914] resize-none"
                />
              </div>
            </div>

            {/* Performance Stats Cards */}
            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Performance Metrics / Stats (4 Cards)
                </h4>
                <button
                  type="button"
                  onClick={handleAddStat}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white transition-colors"
                >
                  <Plus className="w-3 h-3 text-[#E50914]" />
                  <span>Add Stat</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(settings.about_stats || []).map((stat, i) => (
                  <div key={i} className="p-3 rounded bg-[#202020] border border-white/5 space-y-2 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveStat(i)}
                      className="absolute top-2 right-2 text-zinc-500 hover:text-red-400 p-1"
                      title="Remove"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <div className="space-y-1">
                      <label className="text-[10px] text-zinc-400 uppercase font-bold">Metric Value</label>
                      <input
                        type="text"
                        value={stat.value}
                        onChange={(e) => handleStatChange(i, 'value', e.target.value)}
                        className="w-full px-2 py-1 rounded bg-[#181818] text-white text-xs font-bold border border-white/10"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-zinc-400 uppercase font-bold">Label</label>
                      <input
                        type="text"
                        value={stat.label}
                        onChange={(e) => handleStatChange(i, 'label', e.target.value)}
                        className="w-full px-2 py-1 rounded bg-[#181818] text-zinc-300 text-xs border border-white/10"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Signature Skills Cards */}
            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Signature Skills & Capabilities (Cards)
                </h4>
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white transition-colors"
                >
                  <Plus className="w-3 h-3 text-[#E50914]" />
                  <span>Add Skill</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(settings.about_skills || []).map((skill, i) => (
                  <div key={i} className="p-3.5 rounded bg-[#202020] border border-white/5 space-y-2 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(i)}
                      className="absolute top-2.5 right-2.5 text-zinc-500 hover:text-red-400 p-1"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="space-y-1">
                      <label className="text-[10px] text-zinc-400 uppercase font-bold">Skill Title</label>
                      <input
                        type="text"
                        value={skill.title}
                        onChange={(e) => handleSkillChange(i, 'title', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded bg-[#181818] text-white text-xs font-bold border border-white/10"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-zinc-400 uppercase font-bold">Description</label>
                      <textarea
                        rows={2}
                        value={skill.description}
                        onChange={(e) => handleSkillChange(i, 'description', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded bg-[#181818] text-zinc-300 text-xs border border-white/10 resize-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Editing Tools Badges */}
            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Suite Software & Hardware Tools
                </h4>
                <button
                  type="button"
                  onClick={handleAddTool}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white transition-colors"
                >
                  <Plus className="w-3 h-3 text-[#E50914]" />
                  <span>Add Tool</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(settings.about_tools || []).map((tool, i) => (
                  <div key={i} className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-[#242424] border border-white/10">
                    <input
                      type="text"
                      value={tool}
                      onChange={(e) => handleToolChange(i, e.target.value)}
                      className="bg-transparent text-xs text-white focus:outline-none w-32 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTool(i)}
                      className="text-zinc-500 hover:text-red-400 p-0.5"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. CONTACT & SOCIALS */}
        {activeSubTab === 'contact' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Mail className="w-4 h-4 text-[#E50914]" />
                <span>Contact Inquiries & Social Profiles</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Edit your inquiry email, turnaround guarantees, and external social channels.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Direct Studio Email
                </label>
                <input
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                  placeholder="shivam.workroom@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#E50914]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Base Location
                </label>
                <input
                  type="text"
                  value={settings.contact_location}
                  onChange={(e) => setSettings({ ...settings, contact_location: e.target.value })}
                  placeholder="e.g. Worldwide Remote • Studio UTC-7"
                  className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#E50914]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Turnaround / Response Time
                </label>
                <input
                  type="text"
                  value={settings.contact_response_time}
                  onChange={(e) => setSettings({ ...settings, contact_response_time: e.target.value })}
                  placeholder="Usually responds within 24 hours"
                  className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#E50914]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Section Kicker
                </label>
                <input
                  type="text"
                  value={settings.contact_kicker}
                  onChange={(e) => setSettings({ ...settings, contact_kicker: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Call Booking Link (Optional)
                </label>
                <input
                  type="url"
                  value={settings.social_booking_link || ''}
                  onChange={(e) => setSettings({ ...settings, social_booking_link: e.target.value })}
                  placeholder="https://calendly.com/..."
                  className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Section Headline
              </label>
              <input
                type="text"
                value={settings.contact_headline}
                onChange={(e) => setSettings({ ...settings, contact_headline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#E50914]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Section Subtitle / Description
              </label>
              <textarea
                rows={2}
                value={settings.contact_subheadline}
                onChange={(e) => setSettings({ ...settings, contact_subheadline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914] resize-none"
              />
            </div>

            {/* Social Channels URLs */}
            <div className="pt-4 border-t border-white/[0.08]">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-3">
                Social Profiles & Links
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400">YouTube Channel</label>
                  <input
                    type="url"
                    value={settings.social_youtube}
                    onChange={(e) => setSettings({ ...settings, social_youtube: e.target.value })}
                    placeholder="https://youtube.com/..."
                    className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400">X / Twitter</label>
                  <input
                    type="url"
                    value={settings.social_twitter}
                    onChange={(e) => setSettings({ ...settings, social_twitter: e.target.value })}
                    placeholder="https://twitter.com/..."
                    className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400">Instagram</label>
                  <input
                    type="url"
                    value={settings.social_instagram}
                    onChange={(e) => setSettings({ ...settings, social_instagram: e.target.value })}
                    placeholder="https://instagram.com/..."
                    className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400">LinkedIn</label>
                  <input
                    type="url"
                    value={settings.social_linkedin}
                    onChange={(e) => setSettings({ ...settings, social_linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full px-3 py-2 rounded bg-[#242424] border border-white/10 text-white text-xs focus:outline-none focus:border-[#E50914]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. FOOTER & LEGAL */}
        {activeSubTab === 'footer' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <FileText className="w-4 h-4 text-[#E50914]" />
                <span>Footer Content & Copyright</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Customize copyright text, footer inquiry line, and bottom brand tagline.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Questions Prompt Line
              </label>
              <input
                type="text"
                value={settings.footer_questions_text}
                onChange={(e) => setSettings({ ...settings, footer_questions_text: e.target.value })}
                placeholder="Questions? Call or email Shivam:"
                className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#E50914]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Copyright Notice
              </label>
              <input
                type="text"
                value={settings.footer_copyright}
                onChange={(e) => setSettings({ ...settings, footer_copyright: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#E50914]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Footer Tagline / Brand Stamp
              </label>
              <input
                type="text"
                value={settings.footer_tagline}
                onChange={(e) => setSettings({ ...settings, footer_tagline: e.target.value })}
                placeholder="Only on FONS • 4K HDR Master Quality"
                className="w-full px-3.5 py-2.5 rounded bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:border-[#E50914]"
              />
            </div>
          </div>
        )}

        {/* Bottom Save Bar inside the form */}
        <div className="pt-5 border-t border-white/[0.08] flex items-center justify-between">
          <span className="text-[11px] text-zinc-400">
            Changes apply in real-time to your portfolio preview and stay saved in your database.
          </span>
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded bg-[#E50914] hover:bg-[#c11119] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#E50914]/25 transition-colors disabled:opacity-50 min-h-[40px] cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {/* Reset Defaults Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-lg bg-[#181818] border border-white/10 shadow-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Reset All Settings to Default?</h3>
            <p className="text-xs text-zinc-400">
              This will reset the site title, about texts, footer, and navigation labels back to the original FONS Studio template defaults. Your added video cuts will not be affected.
            </p>
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-4 py-2 rounded bg-[#E50914] hover:bg-[#c11119] text-xs font-bold text-white uppercase tracking-wider transition-colors"
              >
                Reset to Defaults
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
