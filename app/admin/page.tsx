'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Film,
  Plus,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Eye,
  EyeOff,
  Star,
  CheckCircle2,
  LogOut,
  Sparkles,
  Play,
  Layers,
  ArrowLeft,
  AlertTriangle,
  Loader2,
  Sliders,
} from 'lucide-react';
import { supabase, Category, Project } from '@/lib/supabase-client';
import { useAuth } from '@/lib/auth-context';
import { ProjectForm } from '@/components/project-form';
import { ProjectModal } from '@/components/project-modal';
import { AdminCategories } from '@/components/admin-categories';
import { AdminSiteSettings } from '@/components/admin-site-settings';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, signOut, loading: authLoading } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [adminTab, setAdminTab] = useState<'projects' | 'categories' | 'settings'>('projects');

  // Modals
  const [editingProject, setEditingProject] = useState<Project | null | 'new'>(null);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  // Deletion State
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteSuccessToast, setDeleteSuccessToast] = useState<string | null>(null);

  // Close delete modal on Escape key if not loading
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && projectToDelete && !deleteLoading) {
        setProjectToDelete(null);
        setDeleteError(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [projectToDelete, deleteLoading]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const { data: cats } = await supabase
        .from('categories')
        .select('*')
        .order('display_order', { ascending: true });

      const { data: projs } = await supabase
        .from('projects')
        .select('*')
        .order('display_order', { ascending: true });

      if (cats) setCategories(cats);
      if (projs) setProjects(projs);
    } catch (err) {
      console.error('Error fetching admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleTogglePublished = async (proj: Project) => {
    const updatedVal = !proj.published;
    setProjects((prev) =>
      prev.map((p) => (p.id === proj.id ? { ...p, published: updatedVal } : p))
    );
    await supabase.from('projects').update({ published: updatedVal }).eq('id', proj.id);
  };

  const handleToggleFeatured = async (proj: Project) => {
    const updatedVal = !proj.is_featured;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === proj.id) return { ...p, is_featured: updatedVal };
        if (updatedVal) return { ...p, is_featured: false };
        return p;
      })
    );
    await supabase.from('projects').update({ is_featured: updatedVal }).eq('id', proj.id);
  };

  const handleMoveOrder = async (projId: string, direction: 'up' | 'down') => {
    const activeList = filteredProjects;
    const currentIdxInFilter = activeList.findIndex((p) => p.id === projId);
    if (currentIdxInFilter === -1) return;
    const targetIdxInFilter = direction === 'up' ? currentIdxInFilter - 1 : currentIdxInFilter + 1;
    if (targetIdxInFilter < 0 || targetIdxInFilter >= activeList.length) return;

    const currentProj = activeList[currentIdxInFilter];
    const targetProj = activeList[targetIdxInFilter];

    const currentOrder = currentProj.display_order;
    const targetOrder = targetProj.display_order;

    setProjects((prev) =>
      prev
        .map((p) => {
          if (p.id === currentProj.id) return { ...p, display_order: targetOrder };
          if (p.id === targetProj.id) return { ...p, display_order: currentOrder };
          return p;
        })
        .sort((a, b) => a.display_order - b.display_order)
    );

    await supabase.from('projects').update({ display_order: targetOrder }).eq('id', currentProj.id);
    await supabase.from('projects').update({ display_order: currentOrder }).eq('id', targetProj.id);
  };

  const openDeleteDialog = (proj: Project) => {
    setDeleteError(null);
    setProjectToDelete(proj);
  };

  const handleCancelDelete = () => {
    if (deleteLoading) return;
    setProjectToDelete(null);
    setDeleteError(null);
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    try {
      setDeleteLoading(true);
      setDeleteError(null);
      const targetId = projectToDelete.id;
      const targetTitle = projectToDelete.title;

      const { error } = await supabase.from('projects').delete().eq('id', targetId);
      if (error) {
        throw new Error(error.message || 'Failed to delete project from database.');
      }

      // Immediately update local UI state
      setProjects((prev) => prev.filter((p) => p.id !== targetId));

      // Close preview or edit modals if they were open for this project
      if (previewProject?.id === targetId) {
        setPreviewProject(null);
      }
      if (typeof editingProject === 'object' && editingProject?.id === targetId) {
        setEditingProject(null);
      }

      // Close delete dialog
      setProjectToDelete(null);

      // Trigger success feedback
      setDeleteSuccessToast(`"${targetTitle}" was permanently deleted.`);
      setTimeout(() => {
        setDeleteSuccessToast(null);
      }, 4000);
    } catch (err: any) {
      console.error('Error deleting project:', err);
      setDeleteError(err?.message || 'Failed to delete project. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSaveProject = (saved: Project) => {
    setEditingProject(null);
    fetchAllData();
  };

  const filteredProjects =
    activeCategory === 'all'
      ? projects
      : projects.filter((p) => p.category_id === activeCategory);

  const publishedCount = projects.filter((p) => p.published).length;
  const draftCount = projects.length - publishedCount;
  const featuredProj = projects.find((p) => p.is_featured);

  return (
    <div className="min-h-screen bg-[#141414] text-white selection:bg-[#008CFF] selection:text-white pb-20">
      {/* Top Admin Header Bar */}
      <header className="sticky top-0 z-40 bg-[#181818]/95 backdrop-blur-md border-b border-white/10 px-3 sm:px-8 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2 sm:space-x-4">
          <Link
            href="/"
            className="flex items-center space-x-1 sm:space-x-2 text-zinc-400 hover:text-white transition-colors text-xs font-medium py-1.5 px-2 sm:px-2.5 rounded bg-black/40 border border-white/5 hover:border-white/20 min-h-[36px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Public Site</span>
          </Link>
          <div className="h-4 w-[1px] bg-white/10" />
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            <span className="w-5 h-5 rounded bg-[#008CFF] text-white flex items-center justify-center font-netflix text-xs font-black flex-shrink-0">
              F
            </span>
            <span className="font-netflix text-lg sm:text-xl tracking-wider text-white">
              FONS <span className="text-[#008CFF]">STUDIO</span>
            </span>
          </div>
        </div>

        {/* Center Admin Navigation Tabs */}
        <div className="flex items-center space-x-1 bg-black/60 p-1 rounded-lg border border-white/10 order-3 sm:order-2 w-full sm:w-auto justify-center">
          <button
            onClick={() => setAdminTab('projects')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors min-h-[32px] cursor-pointer ${
              adminTab === 'projects'
                ? 'bg-[#008CFF] text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Projects ({projects.length})</span>
          </button>
          <button
            onClick={() => setAdminTab('categories')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors min-h-[32px] cursor-pointer ${
              adminTab === 'categories'
                ? 'bg-[#008CFF] text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Categories ({categories.length})</span>
          </button>
          <button
            onClick={() => setAdminTab('settings')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors min-h-[32px] cursor-pointer ${
              adminTab === 'settings'
                ? 'bg-[#008CFF] text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Site Settings</span>
          </button>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-4 order-2 sm:order-3">
          <div className="hidden lg:flex items-center space-x-2 text-xs text-zinc-400 bg-black/40 px-3 py-1.5 rounded border border-white/10">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Studio Session: <strong className="text-white">{user?.email || 'Shivam (Editor)'}</strong></span>
          </div>

          <button
            onClick={() => setEditingProject('new')}
            className="flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3.5 py-1.5 rounded bg-[#008CFF] hover:bg-[#0077db] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-[#008CFF]/25 transition-all min-h-[36px] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Cut</span>
          </button>

          {user && (
            <button
              onClick={() => {
                signOut();
                router.push('/admin/login');
              }}
              className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
              title="Sign Out"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* TAB 1: CATEGORIES ROW MANAGEMENT */}
        {adminTab === 'categories' && (
          <AdminCategories
            categories={categories}
            projects={projects}
            onRefresh={fetchAllData}
          />
        )}

        {/* TAB 2: SITE SETTINGS & TEMPLATE CUSTOMIZATION */}
        {adminTab === 'settings' && (
          <AdminSiteSettings
            projects={projects}
            onSaved={fetchAllData}
          />
        )}

        {/* TAB 3: PROJECTS MANAGEMENT */}
        {adminTab === 'projects' && (
          <div className="space-y-8 animate-in fade-in duration-150">
        {/* KPI Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-[#181818] border border-white/[0.08] shadow-lg space-y-1">
            <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">Total Video Cuts</span>
            <div className="text-3xl font-black text-white font-netflix tracking-wide">
              {projects.length}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-[#181818] border border-white/[0.08] shadow-lg space-y-1">
            <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">Published Live</span>
            <div className="text-3xl font-black text-emerald-400 font-netflix tracking-wide">
              {publishedCount}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-[#181818] border border-white/[0.08] shadow-lg space-y-1">
            <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">Draft Cuts</span>
            <div className="text-3xl font-black text-amber-400 font-netflix tracking-wide">
              {draftCount}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-[#181818] border border-white/[0.08] shadow-lg space-y-1">
            <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">Trending Hero</span>
            <div className="text-sm font-semibold text-white truncate pt-1">
              {featuredProj ? featuredProj.title : 'None set'}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3.5 py-2 sm:py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap min-h-[38px] ${
                activeCategory === 'all'
                  ? 'bg-white text-black'
                  : 'bg-[#181818] text-zinc-400 hover:text-white border border-white/10'
              }`}
            >
              All Projects ({projects.length})
            </button>
            {categories.map((cat) => {
              const count = projects.filter((p) => p.category_id === cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 sm:py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap min-h-[38px] ${
                    activeCategory === cat.id
                      ? 'bg-white text-black'
                      : 'bg-[#181818] text-zinc-400 hover:text-white border border-white/10'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setEditingProject('new')}
            className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 sm:py-1.5 rounded bg-[#181818] hover:bg-[#252525] text-white text-xs font-semibold border border-white/10 transition-colors min-h-[38px] w-full sm:w-auto"
          >
            <Plus className="w-3.5 h-3.5 text-[#008CFF]" />
            <span>Add Project</span>
          </button>
        </div>

        {/* Projects List / Management Table */}
        <div className="rounded-lg bg-[#181818] border border-white/[0.08] overflow-hidden shadow-2xl">
          {filteredProjects.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Film className="w-10 h-10 text-[#008CFF] mx-auto" />
              <p className="text-sm text-zinc-400">No projects found in this category.</p>
              <button
                onClick={() => setEditingProject('new')}
                className="px-4 py-2 rounded bg-[#008CFF] text-white text-xs font-bold uppercase tracking-wider"
              >
                Add First Video
              </button>
            </div>
          ) : (
            <>
              {/* Mobile Card List (xs, sm, md:hidden) */}
              <div className="block md:hidden divide-y divide-white/10">
                {filteredProjects.map((project, idx) => {
                  const cat = categories.find((c) => c.id === project.category_id);
                  return (
                    <div key={project.id} className="p-4 space-y-3 bg-[#181818]">
                      {/* Top Bar: Order, Category & Status Badges */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-1.5">
                          {/* Order buttons */}
                          <div className="inline-flex items-center bg-black/40 rounded border border-white/10 p-0.5">
                            <button
                              onClick={() => handleMoveOrder(project.id, 'up')}
                              disabled={idx === 0}
                              className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-20 transition-colors min-w-[28px] min-h-[28px] flex items-center justify-center cursor-pointer"
                              title="Move Up"
                              aria-label="Move project up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-mono text-zinc-300 text-xs px-1 font-semibold">
                              #{project.display_order}
                            </span>
                            <button
                              onClick={() => handleMoveOrder(project.id, 'down')}
                              disabled={idx === filteredProjects.length - 1}
                              className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-20 transition-colors min-w-[28px] min-h-[28px] flex items-center justify-center cursor-pointer"
                              title="Move Down"
                              aria-label="Move project down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="px-2 py-1 rounded text-[10px] font-semibold bg-zinc-900 text-zinc-300 border border-white/10 truncate max-w-[110px]">
                            {cat?.name || 'Unassigned'}
                          </span>
                        </div>

                        <div className="flex items-center space-x-1.5">
                          {/* Featured toggle */}
                          <button
                            onClick={() => handleToggleFeatured(project)}
                            className={`p-2 rounded border transition-all min-w-[36px] min-h-[36px] flex items-center justify-center ${
                              project.is_featured
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                : 'bg-black/40 text-zinc-500 border-white/5'
                            }`}
                            title={project.is_featured ? 'Hero Spotlight Enabled' : 'Set as Hero Spotlight'}
                            aria-label="Toggle hero spotlight"
                          >
                            <Star className={`w-4 h-4 ${project.is_featured ? 'fill-current' : ''}`} />
                          </button>

                          {/* Published status toggle */}
                          <button
                            onClick={() => handleTogglePublished(project)}
                            className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-all min-h-[36px] ${
                              project.published
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                            }`}
                            aria-label="Toggle published status"
                          >
                            {project.published ? (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>Live</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>Draft</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Middle: Thumbnail & Title Info */}
                      <div className="flex items-start space-x-3">
                        <div
                          onClick={() => setPreviewProject(project)}
                          className="relative aspect-video w-24 sm:w-28 rounded overflow-hidden bg-black flex-shrink-0 cursor-pointer border border-white/10"
                        >
                          <img
                            src={project.thumbnail_url || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=300&auto=format&fit=crop&q=80'}
                            alt={project.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Play className="w-5 h-5 text-white fill-white" />
                          </div>
                        </div>

                        <div className="space-y-1 min-w-0 flex-1">
                          <h3
                            onClick={() => setPreviewProject(project)}
                            className="text-white font-semibold text-sm line-clamp-2 hover:text-[#008CFF] cursor-pointer leading-snug"
                          >
                            {project.title}
                          </h3>
                          <p className="text-zinc-400 text-xs line-clamp-1">
                            {project.description}
                          </p>
                          <div className="flex items-center space-x-2 text-[10px] text-zinc-500 pt-0.5">
                            <span className="uppercase font-mono">{project.video_type}</span>
                            <span>•</span>
                            <a
                              href={project.video_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-zinc-300 inline-flex items-center gap-0.5"
                            >
                              Source <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </div>
                      </div>

                      {/* Bottom: Action Buttons */}
                      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/5">
                        <button
                          onClick={() => setPreviewProject(project)}
                          className="py-2 px-3 rounded bg-black/40 hover:bg-zinc-800 border border-white/5 text-zinc-300 hover:text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors min-h-[40px]"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
                        <button
                          onClick={() => setEditingProject(project)}
                          className="py-2 px-3 rounded bg-black/40 hover:bg-zinc-800 border border-white/5 text-zinc-300 hover:text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors min-h-[40px]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openDeleteDialog(project)}
                          className="py-2 px-3 rounded bg-[#E50914]/10 hover:bg-[#E50914]/20 border border-[#E50914]/20 text-[#ff4c55] text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors min-h-[40px] cursor-pointer"
                          aria-label={`Delete ${project.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Management Table (hidden on mobile, visible on md+) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-black/60 text-zinc-400 uppercase font-bold text-[10px] tracking-wider border-b border-white/10">
                    <tr>
                      <th className="py-3.5 px-4 w-12 text-center">Order</th>
                      <th className="py-3.5 px-4">Title & Synopsis</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4 text-center">Hero Feature</th>
                      <th className="py-3.5 px-4 text-center">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredProjects.map((project, idx) => {
                      const cat = categories.find((c) => c.id === project.category_id);
                      return (
                        <tr
                          key={project.id}
                          className="hover:bg-white/[0.03] transition-colors group"
                        >
                          {/* Order & Reorder Arrows */}
                          <td className="py-3 px-4 text-center">
                            <div className="flex flex-col items-center space-y-0.5">
                              <button
                                onClick={() => handleMoveOrder(project.id, 'up')}
                                disabled={idx === 0}
                                className="p-1 text-zinc-500 hover:text-white disabled:opacity-20 transition-colors cursor-pointer"
                                title="Move Up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <span className="font-mono text-zinc-400 text-[11px]">
                                {project.display_order}
                              </span>
                              <button
                                onClick={() => handleMoveOrder(project.id, 'down')}
                                disabled={idx === filteredProjects.length - 1}
                                className="p-1 text-zinc-500 hover:text-white disabled:opacity-20 transition-colors cursor-pointer"
                                title="Move Down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                          {/* Project Info & Thumbnail */}
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3.5">
                              <div
                                onClick={() => setPreviewProject(project)}
                                className="relative aspect-video w-20 sm:w-24 rounded overflow-hidden bg-black flex-shrink-0 cursor-pointer group/thumb border border-white/10"
                              >
                                <img
                                  src={project.thumbnail_url || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=300&auto=format&fit=crop&q=80'}
                                  alt={project.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform"
                                />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity">
                                  <Play className="w-4 h-4 text-white fill-white" />
                                </div>
                              </div>

                              <div className="space-y-0.5 min-w-0 max-w-sm sm:max-w-md">
                                <h3
                                  onClick={() => setPreviewProject(project)}
                                  className="text-white font-semibold truncate hover:text-[#008CFF] cursor-pointer"
                                >
                                  {project.title}
                                </h3>
                                <p className="text-zinc-400 truncate text-[11px]">
                                  {project.description}
                                </p>
                                <div className="flex items-center space-x-2 text-[10px] text-zinc-500 pt-0.5">
                                  <span className="uppercase font-mono">{project.video_type}</span>
                                  <span>•</span>
                                  <a
                                    href={project.video_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-zinc-300 flex items-center gap-0.5"
                                  >
                                    Link <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-1 rounded text-[11px] font-medium bg-zinc-900 text-zinc-300 border border-white/10">
                              {cat?.name || 'Unassigned'}
                            </span>
                          </td>

                          {/* Featured Toggle */}
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleToggleFeatured(project)}
                              className={`p-1.5 rounded border transition-all ${
                                project.is_featured
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                                  : 'bg-black/40 text-zinc-500 border-white/5 hover:text-white'
                              }`}
                              title={project.is_featured ? 'Featured in Hero (Click to disable)' : 'Set as Featured in Hero'}
                            >
                              <Star className={`w-4 h-4 ${project.is_featured ? 'fill-current' : ''}`} />
                            </button>
                          </td>

                          {/* Published Toggle */}
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleTogglePublished(project)}
                              className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                                project.published
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                  : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                              }`}
                            >
                              {project.published ? (
                                <>
                                  <Eye className="w-3 h-3" />
                                  <span>Live</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3" />
                                  <span>Draft</span>
                                </>
                              )}
                            </button>
                          </td>

                          {/* Action Buttons */}
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center space-x-1">
                              <button
                                onClick={() => setPreviewProject(project)}
                                className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                                title="Watch Preview Player"
                              >
                                <Play className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditingProject(project)}
                                className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                                title="Edit Project Details"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openDeleteDialog(project)}
                                className="p-1.5 rounded text-zinc-400 hover:text-[#E50914] hover:bg-[#E50914]/10 transition-colors cursor-pointer"
                                title={`Delete "${project.title}"`}
                                aria-label={`Delete "${project.title}"`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
        </div>
        )}
      </main>

      {/* Project Form Modal (Create or Edit) */}
      {editingProject && (
        <ProjectForm
          initialProject={editingProject === 'new' ? null : editingProject}
          categories={categories}
          onSave={handleSaveProject}
          onCancel={() => setEditingProject(null)}
        />
      )}

      {/* Video Detail / Preview Modal */}
      <ProjectModal
        project={previewProject}
        allProjects={projects}
        onSelectProject={(proj) => setPreviewProject(proj)}
        onClose={() => setPreviewProject(null)}
      />

      {/* Netflix-styled Delete Confirmation Dialog */}
      {projectToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          onClick={handleCancelDelete}
        >
          <div
            className="relative w-full max-w-md bg-[#181818] border border-white/15 rounded-xl shadow-2xl overflow-hidden text-white animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top red branding accent bar */}
            <div className="h-1 bg-[#E50914] w-full" />

            <div className="p-5 sm:p-6 space-y-4">
              {/* Header with Icon */}
              <div className="flex items-start space-x-3.5">
                <div className="w-11 h-11 rounded-full bg-[#E50914]/15 border border-[#E50914]/30 flex items-center justify-center text-[#E50914] shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <h3 id="delete-dialog-title" className="text-base sm:text-lg font-bold text-white tracking-tight">
                    Delete Project?
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Are you sure you want to permanently delete this project? This will remove the master cut, video player embed, and retention notes from your portfolio.
                  </p>
                </div>
              </div>

              {/* Project snippet preview */}
              <div className="p-3 rounded-lg bg-black/60 border border-white/10 flex items-center space-x-3">
                <div className="relative aspect-video w-20 rounded overflow-hidden bg-zinc-900 shrink-0 border border-white/10">
                  <img
                    src={projectToDelete.thumbnail_url || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=300&auto=format&fit=crop&q=80'}
                    alt={projectToDelete.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#008CFF] font-semibold block">
                    {categories.find((c) => c.id === projectToDelete.category_id)?.name || 'Project'}
                  </span>
                  <h4 className="text-xs sm:text-sm font-semibold text-white line-clamp-2 leading-snug">
                    {projectToDelete.title}
                  </h4>
                </div>
              </div>

              {/* Error message display if deletion failed */}
              {deleteError && (
                <div className="p-3 rounded bg-red-950/50 border border-red-500/30 text-xs text-red-200 flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 text-[#E50914] shrink-0 mt-0.5" />
                  <span className="leading-snug">{deleteError}</span>
                </div>
              )}

              {/* Confirmation Action Buttons */}
              <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-white/5">
                <button
                  type="button"
                  disabled={deleteLoading}
                  onClick={handleCancelDelete}
                  className="px-4 py-2 rounded text-xs font-semibold text-zinc-300 hover:text-white bg-[#262626] hover:bg-[#333333] border border-white/10 transition-colors disabled:opacity-50 min-h-[38px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteLoading}
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded text-xs font-bold uppercase tracking-wider text-white bg-[#E50914] hover:bg-[#c11119] transition-all disabled:opacity-50 flex items-center justify-center space-x-1.5 shadow-lg shadow-[#E50914]/25 min-h-[38px] cursor-pointer"
                >
                  {deleteLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Project</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Notification Toast */}
      {deleteSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-lg bg-[#181818] border border-emerald-500/40 text-white shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-medium">{deleteSuccessToast}</span>
        </div>
      )}
    </div>
  );
}
