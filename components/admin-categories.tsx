'use client';

import React, { useState } from 'react';
import {
  FolderPlus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  X,
  AlertTriangle,
  Layers,
  Sparkles,
  Plus,
} from 'lucide-react';
import { Category, Project, supabase } from '@/lib/supabase-client';

interface AdminCategoriesProps {
  categories: Category[];
  projects: Project[];
  onRefresh: () => Promise<void>;
}

export function AdminCategories({
  categories,
  projects,
  onRefresh,
}: AdminCategoriesProps) {
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({ name: '', slug: '' });
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3500);
  };

  const handleStartCreate = () => {
    setEditingCategory(null);
    setFormData({ name: '', slug: '' });
    setIsCreating(true);
  };

  const handleStartEdit = (cat: Category) => {
    setIsCreating(false);
    setEditingCategory(cat);
    setFormData({ name: cat.name, slug: cat.slug });
  };

  const handleNameChange = (name: string) => {
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setFormData({ name, slug: isCreating ? slug : formData.slug });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      setActionLoading(true);
      const slug = formData.slug.trim() || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

      if (isCreating) {
        const nextOrder = categories.length > 0 ? Math.max(...categories.map((c) => c.display_order || 0)) + 1 : 1;
        await supabase.from('categories').insert([
          {
            name: formData.name.trim(),
            slug,
            display_order: nextOrder,
          },
        ]);
        showToast(`Category "${formData.name.trim()}" created successfully.`);
      } else if (editingCategory) {
        await supabase
          .from('categories')
          .update({
            name: formData.name.trim(),
            slug,
          })
          .eq('id', editingCategory.id);
        showToast(`Category "${formData.name.trim()}" updated successfully.`);
      }

      setIsCreating(false);
      setEditingCategory(null);
      setFormData({ name: '', slug: '' });
      await onRefresh();
    } catch (err: any) {
      console.error('Failed to save category:', err);
      showToast('Error saving category: ' + (err?.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    try {
      const current = categories[index];
      const target = categories[targetIndex];

      const currentOrder = current.display_order;
      const targetOrder = target.display_order;

      await supabase.from('categories').update({ display_order: targetOrder }).eq('id', current.id);
      await supabase.from('categories').update({ display_order: currentOrder }).eq('id', target.id);

      await onRefresh();
      showToast('Category display order updated.');
    } catch (err) {
      console.error('Failed to reorder categories', err);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    try {
      setActionLoading(true);
      const catId = deletingCategory.id;
      const catName = deletingCategory.name;

      await supabase.from('categories').delete().eq('id', catId);
      setDeletingCategory(null);
      await onRefresh();
      showToast(`Category "${catName}" removed.`);
    } catch (err: any) {
      console.error('Failed to delete category:', err);
      showToast('Error deleting category: ' + (err?.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {feedbackToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg bg-[#222] border border-emerald-500/40 text-emerald-400 text-xs font-semibold shadow-2xl flex items-center space-x-2 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{feedbackToast}</span>
        </div>
      )}

      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-lg bg-[#181818] border border-white/[0.08]">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
            <Layers className="w-4 h-4 text-[#008CFF]" />
            <span>Category Rows & Order</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Organize the Netflix-style rows on the home page. Reorder rows or create new content sections.
          </p>
        </div>
        {!isCreating && !editingCategory && (
          <button
            onClick={handleStartCreate}
            className="inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded bg-[#008CFF] hover:bg-[#0077db] text-white text-xs font-bold uppercase tracking-wider transition-colors min-h-[40px] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Category</span>
          </button>
        )}
      </div>

      {/* Create / Edit Form Card */}
      {(isCreating || editingCategory) && (
        <form
          onSubmit={handleSaveCategory}
          className="p-5 rounded-lg bg-[#1f1f1f] border border-[#008CFF]/40 shadow-xl space-y-4 animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#008CFF]" />
              <span>{isCreating ? 'Create New Category Row' : `Edit Category: ${editingCategory?.name}`}</span>
            </h3>
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setEditingCategory(null);
              }}
              className="p-1 rounded text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Category Display Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Documentary & Storytelling"
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded bg-[#2a2a2a] border border-white/10 text-white text-sm focus:outline-none focus:border-[#008CFF] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                URL Slug (auto-generated)
              </label>
              <input
                type="text"
                required
                placeholder="e.g. documentary-storytelling"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded bg-[#2a2a2a] border border-white/10 text-zinc-300 text-sm focus:outline-none focus:border-[#008CFF] font-mono text-xs transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setEditingCategory(null);
              }}
              className="px-4 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 rounded bg-[#008CFF] hover:bg-[#0077db] text-xs font-bold text-white uppercase tracking-wider transition-colors disabled:opacity-50 flex items-center space-x-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isCreating ? 'Create Category' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Category List Table */}
      <div className="rounded-lg bg-[#181818] border border-white/[0.08] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#121212] text-zinc-400 font-bold uppercase tracking-wider border-b border-white/[0.08]">
              <tr>
                <th className="py-3 px-4 w-16 text-center">Row</th>
                <th className="py-3 px-4">Category Name</th>
                <th className="py-3 px-4">Slug</th>
                <th className="py-3 px-4 text-center">Videos</th>
                <th className="py-3 px-4 text-center">Reorder</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {categories.map((category, index) => {
                const assignedProjects = projects.filter((p) => p.category_id === category.id);
                return (
                  <tr key={category.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4 text-center font-mono text-zinc-400 font-semibold">
                      #{index + 1}
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-[#008CFF]" />
                        <span>{category.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-zinc-400 text-[11px]">
                      {category.slug}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-800 text-zinc-300 border border-white/5">
                        {assignedProjects.length} cuts
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center space-x-1">
                        <button
                          disabled={index === 0}
                          onClick={() => handleMoveOrder(index, 'up')}
                          className="p-1.5 rounded hover:bg-zinc-800 disabled:opacity-20 text-zinc-400 hover:text-white transition-colors"
                          title="Move Row Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={index === categories.length - 1}
                          onClick={() => handleMoveOrder(index, 'down')}
                          className="p-1.5 rounded hover:bg-zinc-800 disabled:opacity-20 text-zinc-400 hover:text-white transition-colors"
                          title="Move Row Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center space-x-1.5">
                        <button
                          onClick={() => handleStartEdit(category)}
                          className="p-1.5 rounded hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
                          title="Edit Category"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingCategory(category)}
                          className="p-1.5 rounded hover:bg-red-950/40 text-zinc-400 hover:text-red-400 transition-colors"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Category Modal */}
      {deletingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-lg bg-[#181818] border border-white/10 shadow-2xl p-6 space-y-4">
            <div className="flex items-center space-x-3 text-red-400">
              <div className="w-10 h-10 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Delete Category Row?</h3>
                <p className="text-xs text-zinc-400">This action cannot be undone.</p>
              </div>
            </div>

            <div className="p-3.5 rounded bg-black/40 border border-white/5 space-y-1">
              <p className="text-sm font-semibold text-white">
                &ldquo;{deletingCategory.name}&rdquo;
              </p>
              {projects.filter((p) => p.category_id === deletingCategory.id).length > 0 && (
                <p className="text-xs text-amber-400 font-medium">
                  Note: {projects.filter((p) => p.category_id === deletingCategory.id).length} videos are currently assigned to this row. They will remain in your library.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setDeletingCategory(null)}
                className="px-4 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-xs font-bold text-white uppercase tracking-wider transition-colors disabled:opacity-50"
              >
                {actionLoading ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
