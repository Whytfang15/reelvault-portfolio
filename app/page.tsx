'use client';

import React, { useState, useEffect } from 'react';
import { supabase, Category, Project, SiteSettings, DEFAULT_SITE_SETTINGS, getSiteSettings, INITIAL_CATEGORIES, INITIAL_PROJECTS, ensureProjectDefaults } from '@/lib/supabase-client';
import { Navbar } from '@/components/navbar';
import { FeaturedHero } from '@/components/featured-hero';
import { CategoryRow } from '@/components/category-row';
import { ProjectModal } from '@/components/project-modal';
import { AboutSection } from '@/components/about-section';
import { ContactSection } from '@/components/contact-section';
import { Footer } from '@/components/footer';

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [featuredProject, setFeaturedProject] = useState<Project | null>(INITIAL_PROJECTS[0] || null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAllData = async () => {
    try {
      // Fetch site settings
      const settings = await getSiteSettings();
      setSiteSettings(settings);

      // Fetch categories
      const { data: cats } = await supabase
        .from('categories')
        .select('*')
        .order('display_order', { ascending: true });

      // Fetch published projects
      const { data: projs } = await supabase
        .from('projects')
        .select('*')
        .eq('published', true)
        .order('display_order', { ascending: true });

      if (cats) setCategories(cats);
      if (projs) {
        setProjects(projs);
        // If settings specify a hero project id, prioritize it
        let featured: Project | null = null;
        if (settings?.hero_featured_project_id) {
          featured = projs.find((p) => p.id === settings.hero_featured_project_id) || null;
        }
        if (!featured) {
          featured = projs.find((p) => p.is_featured) || projs[0] || null;
        }
        setFeaturedProject(featured);
      }
    } catch (err) {
      console.error('Failed to load portfolio data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();

    // Listen for cross-tab or local updates to site_settings or projects
    const handleStorageChange = (e: any) => {
      const key = e?.key || e?.detail?.key;
      if (!key || key === 'fons_site_settings' || key === 'fons_projects' || key === 'fons_categories') {
        loadAllData();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('fons_storage_update', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('fons_storage_update', handleStorageChange);
    };
  }, []);

  const displayProjects = searchQuery.trim()
    ? projects.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : projects;

  return (
    <main className="min-h-screen bg-[#141414] text-white flex flex-col selection:bg-[#008CFF] selection:text-white">
      {/* Top Navigation */}
      <Navbar settings={siteSettings} onSearch={(q) => setSearchQuery(q)} />

      {/* Featured Video Hero */}
      <FeaturedHero
        settings={siteSettings}
        featuredProject={featuredProject}
        onWatch={(proj) => setSelectedProject(proj)}
      />

      {/* Netflix-Style Category Rows */}
      <div id="portfolio" className="relative z-20 -mt-16 sm:-mt-24 pb-14 sm:pb-20 space-y-4 sm:space-y-6">
        {searchQuery.trim() && (
          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 md:px-8 lg:px-12 2xl:px-16 pt-4 pb-2">
            <p className="text-zinc-400 text-sm">
              Search results for <span className="text-white font-bold">&ldquo;{searchQuery}&rdquo;</span> ({displayProjects.length} found)
            </p>
          </div>
        )}

        {categories.map((category) => {
          const catProjects = displayProjects.filter((p) => p.category_id === category.id);
          if (catProjects.length === 0 && searchQuery.trim()) return null;
          return (
            <CategoryRow
              key={category.id}
              category={category}
              projects={catProjects}
              onSelectProject={(proj) => setSelectedProject(proj)}
            />
          );
        })}
      </div>

      {/* About Shivam */}
      <AboutSection settings={siteSettings} />

      {/* Contact & Inquiries */}
      <ContactSection settings={siteSettings} />

      {/* Site Footer */}
      <Footer settings={siteSettings} />

      {/* Video Detail & Player Modal */}
      <ProjectModal
        project={selectedProject}
        allProjects={projects}
        onSelectProject={(proj) => setSelectedProject(proj)}
        onClose={() => setSelectedProject(null)}
        onUpdateProject={(updatedProj) => {
          setSelectedProject(updatedProj);
          setProjects((prev) =>
            prev.map((p) => (p.id === updatedProj.id ? updatedProj : p))
          );
          if (featuredProject?.id === updatedProj.id) {
            setFeaturedProject(updatedProj);
          }
        }}
      />
    </main>
  );
}
