import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface Category {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  created_at: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category_id: string;
  video_url: string;
  video_type: string;
  thumbnail_url?: string | null;
  is_featured: boolean;
  display_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
  category?: Category;

  // Customizable Video Panel Section Fields
  editor_name?: string;
  software_suite?: string;
  retention_rate?: string;
  highlights_title?: string;
  retention_highlights?: string[];
  cta_button_text?: string;
  cta_button_link?: string;
  genre_tag?: string;
  quality_badge?: string;
  audio_badge?: string;
  age_rating?: string;
  release_year?: string;
  match_percentage?: number | string;
  trending_badge?: string;
}

export interface SiteSettings {
  id?: string;
  // Branding & Logo
  site_name: string;
  site_subtitle: string;
  logo_letter: string;
  profile_avatar_url?: string;

  // Navigation Labels
  nav_home: string;
  nav_portfolio: string;
  nav_about: string;
  nav_contact: string;
  nav_cta_button: string;

  // Featured Hero Settings
  hero_featured_project_id?: string;
  hero_kicker: string;
  hero_top10_badge: string;
  hero_match_rate: string;
  hero_year: string;
  hero_quality_badge: string;
  hero_audio_badge: string;
  hero_override_title?: string;
  hero_override_description?: string;
  hero_override_thumbnail?: string;

  // About Section
  about_kicker: string;
  about_headline: string;
  about_subheadline: string;
  about_availability: string;
  about_quote: string;
  about_bio_p1: string;
  about_bio_p2: string;
  about_stats: { label: string; value: string }[];
  about_skills: { title: string; description: string }[];
  about_tools: string[];

  // Contact Section
  contact_kicker: string;
  contact_headline: string;
  contact_subheadline: string;
  contact_email: string;
  contact_location: string;
  contact_response_time: string;
  social_youtube: string;
  social_twitter: string;
  social_instagram: string;
  social_linkedin: string;
  booking_link?: string;
  social_booking_link?: string;

  // Footer Content
  footer_questions_text: string;
  footer_copyright: string;
  footer_tagline: string;
  
  updated_at?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'default',
  site_name: 'FONS',
  site_subtitle: 'SHIVAM • ORIGINALS',
  logo_letter: 'F',
  profile_avatar_url: '/5b2ee33f-bfe3-4371-bcd5-4bc306e9b9d1.png',

  nav_home: 'Home',
  nav_portfolio: 'Series & Cuts',
  nav_about: 'Behind The Timelines',
  nav_contact: 'Book Shivam',
  nav_cta_button: 'Hire Shivam',

  hero_kicker: 'A FONS ORIGINAL SHOWCASE',
  hero_top10_badge: '#1 in Portfolio',
  hero_match_rate: '99% Match',
  hero_year: '2026',
  hero_quality_badge: '4K Ultra HD',
  hero_audio_badge: 'Spatial Audio 5.1',
  hero_override_title: '',
  hero_override_description: '',
  hero_override_thumbnail: '',

  about_kicker: 'A FONS ORIGINAL FEATURETTE',
  about_headline: 'Meet Shivam — Editor & Retention Architect',
  about_subheadline: 'Engineering high-retention stories, psychological pacing, and broadcast-grade post-production for top-tier creators.',
  about_availability: 'Available for Selective Creator Commissions',
  about_quote: 'Modern YouTube editing is not merely cutting footage to background music—it is an exercise in cognitive engagement, narrative pacing, and emotional rhythm.',
  about_bio_p1: 'Over 5+ years of cutting for international YouTube channels in tech, deep-dive video essays, adrenaline challenges, and high-profile founder podcasts, I have refined an editorial philosophy centered on audience retention.',
  about_bio_p2: 'Every timeline is treated with surgical precision: audio passes through iZotope RX noise isolation, sound effects are placed to accent every emotional beat, and motion graphics are tuned to prevent 30-second viewer drops.',
  about_stats: [
    { label: 'Total Views Generated', value: '120M+' },
    { label: 'Long-Form Master Cuts', value: '450+' },
    { label: 'Avg. Retention Rate', value: '64%+' },
    { label: 'Years In The Edit Suite', value: '5+' },
  ],
  about_skills: [
    {
      title: 'Retention-Driven Pacing',
      description: 'Calculated rhythm, pattern interrupts, and visual hooks engineered to maximize audience watch time.',
    },
    {
      title: 'Cinematic Sound Design & Foley',
      description: 'Multi-layered SFX, bespoke risers, impact sweeps, and vocal mastering that immerses viewers headphone-first.',
    },
    {
      title: 'Kinetic Motion Graphics',
      description: 'After Effects kinetic typography, animated infographic overlays, 3D paper maps, and bespoke brand badges.',
    },
    {
      title: 'Color Look Dev & Grading',
      description: 'DaVinci Resolve node pipelines, natural skintone isolation, film emulations, and calibrated mobile HDR palettes.',
    },
  ],
  about_tools: [
    'Adobe Premiere Pro',
    'After Effects',
    'DaVinci Resolve Studio',
    'iZotope RX 10',
    'Adobe Audition',
    'Blender 3D',
  ],

  contact_kicker: 'GET STARTED • COMMISSION SHIVAM',
  contact_headline: 'Ready To Skyrocket Your Retention?',
  contact_subheadline: 'Currently taking on select YouTube channels, video essay creators, and studio productions for Q3-Q4. Drop your project timeline and footage links below.',
  contact_email: 'shivam.workroom@gmail.com',
  contact_location: 'Worldwide Remote • Studio UTC-7',
  contact_response_time: 'Usually responds within 24 hours',
  social_youtube: 'https://youtube.com',
  social_twitter: 'https://twitter.com',
  social_instagram: 'https://instagram.com',
  social_linkedin: 'https://linkedin.com',
  booking_link: '',

  footer_questions_text: 'Questions? Call or email Shivam:',
  footer_copyright: '© 2026 FONS STUDIO. All Master Cuts and Edits Protected.',
  footer_tagline: 'High-retention visual editing engineered for top 1% creators.',
  updated_at: new Date().toISOString(),
};

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Documentary & Storytelling',
    slug: 'documentary-storytelling',
    display_order: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: 'cat-2',
    name: 'High-Retention Edits',
    slug: 'high-retention-edits',
    display_order: 2,
    created_at: new Date().toISOString(),
  },
  {
    id: 'cat-3',
    name: 'Podcasts & Talking Head',
    slug: 'podcasts-talking-head',
    display_order: 3,
    created_at: new Date().toISOString(),
  },
  {
    id: 'cat-4',
    name: 'Viral Shorts & Reels',
    slug: 'viral-shorts-reels',
    display_order: 4,
    created_at: new Date().toISOString(),
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    title: 'The Rise of AI Cinema: A Deep Dive Documentary',
    description:
      'A cinematic 22-minute documentary exploring the history and future of generative storytelling. Engineered with custom 3D projection maps, immersive multi-layered foley sound design, and historical archival restoration to maintain 68% audience retention.',
    category_id: 'cat-1',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1280&auto=format&fit=crop&q=80',
    is_featured: true,
    display_order: 1,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-2',
    title: 'How Creator Studios Scale to 10M Subscribers',
    description:
      'Fast-paced analytical video essay dissecting modern YouTube algorithms and pacing. Featuring dynamic split-screens, kinetic typography, and punchy comedic timing designed for peak watch time.',
    category_id: 'cat-1',
    video_url: 'https://www.youtube.com/watch?v=fJ9rUzIMcZQ',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 2,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-3',
    title: 'I Survived 100 Hours In Extreme Wilderness',
    description:
      'Adrenaline-fueled challenge video edit with high-energy sound design, speed ramps, dramatic riser builds, and custom motion graphics HUD overlays tracking vital stats.',
    category_id: 'cat-2',
    video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 1,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-4',
    title: 'Speedrun Marathon: Frame By Frame Breakdown',
    description:
      'Ultra-precise gaming analysis with slow-motion zooms, animated arrows, keyboard inputs visualization, and seamless audio synchronization.',
    category_id: 'cat-2',
    video_url: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 2,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-5',
    title: 'Inside Silicon Valley: Founder Confessions Podcast',
    description:
      'Multi-camera 4K podcast edit with automated speaker-tracking zooms, vocal clarity mastering via iZotope RX, and bespoke lower-third branding.',
    category_id: 'cat-3',
    video_url: 'https://www.youtube.com/watch?v=9bZkp7q19f0',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 1,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-6',
    title: 'Masterclass: Color Grading Cinematic Teal & Orange',
    description:
      'Educational masterclass video featuring node-tree breakdowns, waveform scope overlays, before/after wipe transitions, and clean sound mixing.',
    category_id: 'cat-3',
    video_url: 'https://www.youtube.com/watch?v=OPf0YbXqDm0',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 2,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-7',
    title: '3 Editing Tricks That Gained 50M Views (Viral Reel)',
    description:
      'Vertical 9:16 format with hyper-engaging sound effects, auto-captions with custom animation styles, seamless looping cut, and sound effects every 1.5 seconds.',
    category_id: 'cat-4',
    video_url: 'https://www.youtube.com/watch?v=3JZ_D3ELwOQ',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 1,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-8',
    title: 'The Lost Architecture of Ancient Rome: Visual Essay',
    description:
      '24-minute architectural retrospective featuring 3D reconstruction overlays, period-accurate ambient sound design, and historical archival pacing.',
    category_id: 'cat-1',
    video_url: 'https://www.youtube.com/watch?v=kYJ5A3G-zYg',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 3,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-9',
    title: 'The Silicon Engine: Microchips That Powered Humanity',
    description:
      'Deep dive documentary into semiconductor fabrication with macro photography, clean infographics, and cinematic synthesizer soundscapes.',
    category_id: 'cat-1',
    video_url: 'https://www.youtube.com/watch?v=fJ9rUzIMcZQ',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 4,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-10',
    title: 'We Built an Underground Bunker in 72 Hours',
    description:
      'High-stakes build challenge with 1.2-second retention hook cycles, countdown graphics, multi-angle time lapses, and heavy impact bass hits.',
    category_id: 'cat-2',
    video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 3,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-11',
    title: 'Extreme $100,000 Mystery Box Elimination',
    description:
      'Fast-tempo gameshow-style video edit featuring custom motion graphics HUDs, contestant heartbeat SFX, and calibrated dopamine pacing.',
    category_id: 'cat-2',
    video_url: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 4,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-12',
    title: 'The Psychology of Virality with Top Tech Creators',
    description:
      'Long-form podcast cut featuring dynamic 2-camera picture-in-picture, visual B-roll cutaways, animated quote highlights, and broadcast sound.',
    category_id: 'cat-3',
    video_url: 'https://www.youtube.com/watch?v=9bZkp7q19f0',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 3,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-13',
    title: 'Studio Audio Secrets: Acoustic Treatment & RX Mastering',
    description:
      'Studio engineering tutorial with live spectrum analyzer visualizer overlays, A/B noise suppression comparison, and crisp vocal chains.',
    category_id: 'cat-3',
    video_url: 'https://www.youtube.com/watch?v=OPf0YbXqDm0',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 4,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-14',
    title: 'Sound Foley Hack Top Hollywood Editors Never Share',
    description:
      'Hyper-fast 40-second vertical masterclass demonstrating whoosh-hit layering, low-end sub drops, and audio transitions.',
    category_id: 'cat-4',
    video_url: 'https://www.youtube.com/watch?v=3JZ_D3ELwOQ',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 2,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'proj-15',
    title: 'The 3-Second Retention Hook Blueprint (Shorts Breakdown)',
    description:
      'Kinetic frame-by-frame breakdown of why viewers stay past the critical 3-second dropoff mark. Includes retention graphs and motion titles.',
    category_id: 'cat-4',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    video_type: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1280&auto=format&fit=crop&q=80',
    is_featured: false,
    display_order: 3,
    published: true,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Helper to ensure all video panel fields have sensible defaults
export function ensureProjectDefaults(p: Project): Project {
  const highlights = Array.isArray(p.retention_highlights) && p.retention_highlights.length > 0
    ? p.retention_highlights
    : [
        'Hook engineered to prevent 30-second drop-off',
        'Bespoke sound design & micro-risers every 2.5s',
        'Kinetic typography & zoom snaps',
        'Color graded for vibrant mobile HDR displays',
      ];

  return {
    ...p,
    editor_name: p.editor_name || 'Shivam',
    genre_tag: p.genre_tag || (p.category?.name || 'Showcase Edit'),
    software_suite: p.software_suite || 'Premiere Pro, After Effects, DaVinci Resolve, iZotope RX',
    retention_rate: p.retention_rate || '65%+ Average View Duration',
    highlights_title: p.highlights_title || 'Retention Architecture Highlights',
    retention_highlights: highlights,
    cta_button_text: p.cta_button_text || 'Commission Similar Edit',
    cta_button_link: p.cta_button_link || '#contact',
    quality_badge: p.quality_badge || '4K Ultra HD',
    audio_badge: p.audio_badge || 'Spatial Audio',
    age_rating: p.age_rating || '16+',
    release_year: p.release_year || '2026',
    match_percentage: p.match_percentage || 98,
  };
}

// Helper to get / set mock data in localStorage if available
function getStorage<T>(key: string, defaultVal: T): T {
  if (typeof window === 'undefined') return defaultVal;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultVal;
  } catch {
    return defaultVal;
  }
}

function setStorage<T>(key: string, val: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
    try {
      window.dispatchEvent(new CustomEvent('fons_storage_update', { detail: { key } }));
      window.dispatchEvent(new Event('storage'));
    } catch {
      // fallback
    }
  } catch (e) {
    console.error('Local storage write error', e);
  }
}

const CATEGORIES_KEY = 'fons_categories';
const PROJECTS_KEY = 'fons_projects';
const AUTH_KEY = 'fons_auth_user';
const DELETED_PROJECTS_KEY = 'fons_deleted_project_ids';
const SITE_SETTINGS_KEY = 'fons_site_settings';

class MockSupabaseClient {
  constructor() {
    if (typeof window !== 'undefined') {
      // Seamlessly migrate previous reelvault data if existing
      if (!window.localStorage.getItem(CATEGORIES_KEY) && window.localStorage.getItem('reelvault_categories')) {
        window.localStorage.setItem(CATEGORIES_KEY, window.localStorage.getItem('reelvault_categories')!);
      }
      if (!window.localStorage.getItem(PROJECTS_KEY) && window.localStorage.getItem('reelvault_projects')) {
        window.localStorage.setItem(PROJECTS_KEY, window.localStorage.getItem('reelvault_projects')!);
      }
      if (!window.localStorage.getItem(AUTH_KEY) && window.localStorage.getItem('reelvault_auth_user')) {
        window.localStorage.setItem(AUTH_KEY, window.localStorage.getItem('reelvault_auth_user')!);
      }

      if (!window.localStorage.getItem(CATEGORIES_KEY)) {
        setStorage(CATEGORIES_KEY, INITIAL_CATEGORIES);
      }
      if (!window.localStorage.getItem(SITE_SETTINGS_KEY)) {
        setStorage(SITE_SETTINGS_KEY, DEFAULT_SITE_SETTINGS);
      }
      if (!window.localStorage.getItem(PROJECTS_KEY)) {
        const deletedIds = new Set(getStorage<string[]>(DELETED_PROJECTS_KEY, []));
        const filteredInitial = INITIAL_PROJECTS.filter((p) => !deletedIds.has(p.id));
        setStorage(PROJECTS_KEY, filteredInitial);
      } else {
        // Enforce that deleted projects are strictly excluded upon reload
        const deletedIds = new Set(getStorage<string[]>(DELETED_PROJECTS_KEY, []));
        if (deletedIds.size > 0) {
          const current = getStorage<Project[]>(PROJECTS_KEY, []);
          const sanitized = current.filter((p) => !deletedIds.has(p.id)).map(ensureProjectDefaults);
          setStorage(PROJECTS_KEY, sanitized);
        } else {
          const current = getStorage<Project[]>(PROJECTS_KEY, []);
          if (current.length > 0) {
            const withDefaults = current.map(ensureProjectDefaults);
            setStorage(PROJECTS_KEY, withDefaults);
          }
        }
      }
    }
  }

  from(table: string) {
    let selectedCols = '*';
    let filterCategory: string | null = null;
    let filterPublished: boolean | null = null;
    let filterId: string | null = null;
    let orderByCol: string = 'display_order';
    let orderAsc: boolean = true;

    const queryBuilder = {
      select(cols = '*') {
        selectedCols = cols;
        return queryBuilder;
      },
      eq(column: string, val: any) {
        if (column === 'category_id') filterCategory = val;
        if (column === 'published') filterPublished = val;
        if (column === 'id') filterId = val;
        return queryBuilder;
      },
      order(column: string, opts = { ascending: true }) {
        orderByCol = column;
        orderAsc = opts?.ascending ?? true;
        return queryBuilder;
      },
      async then(resolve: (res: { data: any; error: any }) => void) {
        if (table === 'site_settings') {
          const currentSettings = getStorage(SITE_SETTINGS_KEY, DEFAULT_SITE_SETTINGS);
          resolve({ data: [currentSettings], error: null });
          return;
        }

        if (table === 'categories') {
          let cats: Category[] = getStorage(CATEGORIES_KEY, INITIAL_CATEGORIES);
          cats.sort((a, b) => (orderAsc ? a.display_order - b.display_order : b.display_order - a.display_order));
          resolve({ data: cats, error: null });
          return;
        }

        if (table === 'projects') {
          const deletedIds = new Set(getStorage<string[]>(DELETED_PROJECTS_KEY, []));
          let projs: Project[] = getStorage(PROJECTS_KEY, INITIAL_PROJECTS).filter(
            (p) => !deletedIds.has(p.id)
          );
          if (filterPublished !== null) {
            projs = projs.filter((p) => p.published === filterPublished);
          }
          if (filterCategory) {
            projs = projs.filter((p) => p.category_id === filterCategory);
          }
          if (filterId) {
            projs = projs.filter((p) => p.id === filterId);
          }
          projs.sort((a: any, b: any) => {
            const va = a[orderByCol];
            const vb = b[orderByCol];
            if (va < vb) return orderAsc ? -1 : 1;
            if (va > vb) return orderAsc ? 1 : -1;
            return 0;
          });

          // Join category if requested
          const cats: Category[] = getStorage(CATEGORIES_KEY, INITIAL_CATEGORIES);
          const catMap = new Map(cats.map((c) => [c.id, c]));
          const withCats = projs.map((p) => ensureProjectDefaults({
            ...p,
            category: catMap.get(p.category_id),
          }));

          resolve({ data: withCats, error: null });
          return;
        }

        resolve({ data: [], error: null });
      },
      async insert(rows: any[]) {
        if (table === 'categories') {
          const cats: Category[] = getStorage(CATEGORIES_KEY, INITIAL_CATEGORIES);
          const newCats: Category[] = rows.map((r, i) => ({
            id: r.id || 'cat-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
            name: r.name || 'New Category',
            slug: r.slug || (r.name ? r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'category'),
            display_order: r.display_order ?? (cats.length + 1 + i),
            created_at: new Date().toISOString(),
            ...r,
          }));
          const updated = [...cats, ...newCats];
          setStorage(CATEGORIES_KEY, updated);
          return { data: newCats, error: null };
        }

        if (table === 'projects') {
          const projs: Project[] = getStorage(PROJECTS_KEY, INITIAL_PROJECTS);
          const newProjs = rows.map((r) => ({
            id: r.id || 'proj-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            ...r,
          }));
          const updated = [...projs, ...newProjs];
          setStorage(PROJECTS_KEY, updated);

          // If any of these IDs were in deleted set, remove them
          const deletedIds = getStorage<string[]>(DELETED_PROJECTS_KEY, []);
          const newIds = new Set(newProjs.map((p) => p.id));
          const cleanedDeleted = deletedIds.filter((id) => !newIds.has(id));
          setStorage(DELETED_PROJECTS_KEY, cleanedDeleted);

          return { data: newProjs, error: null };
        }
        return { data: rows, error: null };
      },
      update(updates: any) {
        return {
          eq(column: string, val: any) {
            if (table === 'site_settings') {
              const current = getStorage(SITE_SETTINGS_KEY, DEFAULT_SITE_SETTINGS);
              const updated = { ...current, ...updates, updated_at: new Date().toISOString() };
              setStorage(SITE_SETTINGS_KEY, updated);
              return Promise.resolve({ data: updated, error: null });
            }

            if (table === 'categories' && column === 'id') {
              const cats: Category[] = getStorage(CATEGORIES_KEY, INITIAL_CATEGORIES);
              const updated = cats.map((c) => (c.id === val ? { ...c, ...updates } : c));
              setStorage(CATEGORIES_KEY, updated);
              return Promise.resolve({ data: updated.find((c) => c.id === val), error: null });
            }

            if (table === 'projects' && column === 'id') {
              const projs: Project[] = getStorage(PROJECTS_KEY, INITIAL_PROJECTS);
              const updated = projs.map((p) => (p.id === val ? { ...p, ...updates, updated_at: new Date().toISOString() } : p));
              setStorage(PROJECTS_KEY, updated);
              return Promise.resolve({ data: updated.find((p) => p.id === val), error: null });
            }
            return Promise.resolve({ data: null, error: null });
          },
        };
      },
      delete() {
        return {
          eq(column: string, val: any) {
            try {
              if (table === 'categories' && column === 'id') {
                const cats: Category[] = getStorage(CATEGORIES_KEY, INITIAL_CATEGORIES);
                const remaining = cats.filter((c) => c.id !== val);
                setStorage(CATEGORIES_KEY, remaining);
                return Promise.resolve({ data: null, error: null });
              }

              if (table === 'projects' && column === 'id') {
                const projs: Project[] = getStorage(PROJECTS_KEY, INITIAL_PROJECTS);
                const remaining = projs.filter((p) => p.id !== val);
                setStorage(PROJECTS_KEY, remaining);

                // Persist deleted project ID
                const deletedIds = getStorage<string[]>(DELETED_PROJECTS_KEY, []);
                if (!deletedIds.includes(val)) {
                  setStorage(DELETED_PROJECTS_KEY, [...deletedIds, val]);
                }
                return Promise.resolve({ data: null, error: null });
              }
              return Promise.resolve({ data: null, error: null });
            } catch (err: any) {
              return Promise.resolve({ data: null, error: err });
            }
          },
        };
      },
    };

    return queryBuilder;
  }

  storage = {
    from(bucket: string) {
      return {
        async upload(filePath: string, file: File) {
          // Convert file to base64 DataURL for mock storage
          return new Promise<{ data: { path: string } | null; error: any }>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              const dataUrl = reader.result as string;
              if (typeof window !== 'undefined') {
                try {
                  window.localStorage.setItem(`mock_upload_${filePath}`, dataUrl);
                } catch {
                  // If storage limit reached, fallback gracefully
                }
              }
              resolve({ data: { path: filePath }, error: null });
            };
            reader.onerror = () => resolve({ data: null, error: new Error('Failed to read file') });
            reader.readAsDataURL(file);
          });
        },
        getPublicUrl(filePath: string) {
          if (typeof window !== 'undefined') {
            const stored = window.localStorage.getItem(`mock_upload_${filePath}`);
            if (stored) return { data: { publicUrl: stored } };
          }
          return { data: { publicUrl: `https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1280&auto=format&fit=crop&q=80` } };
        },
      };
    },
  };

  auth = {
    async getSession() {
      const user = getStorage(AUTH_KEY, null);
      if (user) {
        return { data: { session: { user, access_token: 'mock-token' } }, error: null };
      }
      return { data: { session: null }, error: null };
    },
    async signInWithPassword({ email }: { email: string; password?: string }) {
      const user = {
        id: 'usr-admin-1',
        email: email || 'shivam@fons.com',
        user_metadata: { name: 'Shivam' },
      };
      setStorage(AUTH_KEY, user);
      return { data: { user, session: { user, access_token: 'mock-token' } }, error: null };
    },
    async signUp({ email }: { email: string; password?: string }) {
      const user = {
        id: 'usr-admin-1',
        email: email || 'shivam@fons.com',
        user_metadata: { name: 'Shivam' },
      };
      setStorage(AUTH_KEY, user);
      return { data: { user, session: { user, access_token: 'mock-token' } }, error: null };
    },
    async signOut() {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(AUTH_KEY);
      }
      return { error: null };
    },
    onAuthStateChange(callback: (event: string, session: any) => void) {
      // Call once initially
      const user = getStorage(AUTH_KEY, null);
      const session = user ? { user, access_token: 'mock-token' } : null;
      callback('INITIAL', session);
      return {
        data: {
          subscription: {
            unsubscribe: () => {},
          },
        },
      };
    },
  };
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isRealSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('your-supabase-url')
);

export const supabase = (isRealSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : new MockSupabaseClient()) as unknown as SupabaseClient;

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const { data, error } = await supabase.from('site_settings').select('*');
    if (!error && data && data.length > 0 && data[0]) {
      return { ...DEFAULT_SITE_SETTINGS, ...data[0] };
    }
  } catch (e) {
    console.warn('Error reading site_settings:', e);
  }

  if (typeof window !== 'undefined') {
    return getStorage(SITE_SETTINGS_KEY, DEFAULT_SITE_SETTINGS);
  }
  return DEFAULT_SITE_SETTINGS;
}

export async function saveSiteSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const merged: SiteSettings = {
    ...current,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    setStorage(SITE_SETTINGS_KEY, merged);
  }

  try {
    await supabase.from('site_settings').update(merged).eq('id', 'default');
  } catch (e) {
    console.warn('Error writing site_settings:', e);
  }

  return merged;
}
