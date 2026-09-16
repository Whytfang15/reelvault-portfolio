'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Film,
  Search,
  Bell,
  User,
  Shield,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Play,
  ArrowRight,
  Clapperboard,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { SiteSettings, DEFAULT_SITE_SETTINGS } from '@/lib/supabase-client';

interface NavbarProps {
  onSearch?: (query: string) => void;
  settings?: SiteSettings;
}

export function Navbar({ onSearch, settings }: NavbarProps) {
  const currentSettings = settings || DEFAULT_SITE_SETTINGS;
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('home');
  const [avatarSrc, setAvatarSrc] = useState<string>(
    currentSettings.profile_avatar_url || '/5b2ee33f-bfe3-4371-bcd5-4bc306e9b9d1.png'
  );
  const [imgError, setImgError] = useState(false);
  const { user, signOut } = useAuth();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentSettings.profile_avatar_url) {
      setAvatarSrc(currentSettings.profile_avatar_url);
      setImgError(false);
    }
  }, [currentSettings.profile_avatar_url]);

  // Background blur on scroll & section spy
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const scrollPos = window.scrollY + 200;
      const portfolioEl = document.getElementById('portfolio');
      const aboutEl = document.getElementById('about');
      const contactEl = document.getElementById('contact');

      if (contactEl && scrollPos >= contactEl.offsetTop) {
        setActiveTab('contact');
      } else if (aboutEl && scrollPos >= aboutEl.offsetTop) {
        setActiveTab('about');
      } else if (portfolioEl && scrollPos >= portfolioEl.offsetTop) {
        setActiveTab('shows');
      } else {
        setActiveTab('home');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Click outside listener for dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node) &&
        !searchQuery
      ) {
        setSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchQuery]);

  const toggleSearch = () => {
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }
      return next;
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (onSearch) onSearch(q);
  };

  const navLinks = [
    { label: currentSettings.nav_home || 'Home', href: '#featured', id: 'home' },
    { label: currentSettings.nav_portfolio || 'Shows', href: '#portfolio', id: 'shows' },
    { label: 'Master Cuts', href: '#portfolio', id: 'movies' },
    { label: 'New & Popular', href: '#portfolio', id: 'popular' },
    { label: currentSettings.nav_about || 'About Craft', href: '#about', id: 'about' },
    { label: currentSettings.nav_contact || 'Inquire', href: '#contact', id: 'contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#070C16]/95 backdrop-blur-xl border-b border-[#008CFF]/15 shadow-[0_10px_35px_-10px_rgba(0,140,255,0.18)] py-2.5'
          : 'bg-gradient-to-b from-[#070B14]/95 via-[#0A1022]/85 to-transparent py-3.5 sm:py-4'
      }`}
    >
      {/* Subtle Ambient Blue Glow Accents */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#008CFF]/35 to-transparent pointer-events-none" />
      <div className="absolute top-0 left-1/4 right-1/4 h-6 bg-[#008CFF]/10 blur-xl pointer-events-none" />

      <div className="max-w-[1700px] mx-auto px-4 sm:px-8 lg:px-12 flex items-center justify-between relative">
        {/* Left: FONS Studio Logo */}
        <div className="flex items-center space-x-6 lg:space-x-8 flex-shrink-0">
          <Link
            href="/"
            onClick={() => setActiveTab('home')}
            className="flex items-center space-x-2.5 group select-none"
            aria-label="Fons Studio Home"
          >
            {/* Electric Blue Modern Geometric Emblem */}
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-gradient-to-br from-[#008CFF] to-[#0055B3] flex items-center justify-center shadow-md shadow-[#008CFF]/35 ring-1 ring-[#008CFF]/40 group-hover:scale-105 group-hover:shadow-[#008CFF]/60 transition-all duration-200 flex-shrink-0">
              <span className="font-netflix text-white text-xl sm:text-2xl font-black leading-none">
                {currentSettings.logo_letter || 'F'}
              </span>
            </div>

            {/* Vibrant Electric Blue Wordmark */}
            <div className="flex items-baseline space-x-1.5">
              <span className="font-netflix text-2xl sm:text-3xl tracking-wider text-[#008CFF] font-black leading-none group-hover:text-[#33A3FF] transition-colors drop-shadow-[0_0_14px_rgba(0,140,255,0.4)]">
                {currentSettings.site_name || 'FONS'}
              </span>
              <span className="font-netflix text-lg sm:text-xl tracking-wider text-white font-bold opacity-95 hidden xs:inline">
                STUDIO
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links in Center/Left */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-1.5 text-sm">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setActiveTab(link.id)}
                  className={`transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'bg-white/10 text-white font-semibold px-3.5 xl:px-4 py-1.5 rounded-full shadow-sm'
                      : 'text-zinc-300 hover:text-white font-normal px-2.5 xl:px-3 py-1.5 rounded-full hover:bg-white/5 transition-colors'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Right: Search, Notifications, Clients, Avatar & Mobile Hamburger */}
        <div className="flex items-center space-x-3 sm:space-x-5 flex-shrink-0">
          {/* Expandable Search Input (Minimalist Magnifier with subtle blue accent) */}
          <div ref={searchContainerRef} className="relative flex items-center">
            <div
              className={`flex items-center overflow-hidden transition-all duration-300 ease-out ${
                searchOpen
                  ? 'w-36 xs:w-48 sm:w-60 px-2.5 py-1 bg-[#070D1A]/95 border border-[#008CFF]/40 focus-within:border-[#008CFF] shadow-[0_0_15px_rgba(0,140,255,0.25)] rounded-full mr-1'
                  : 'w-0 border-none px-0'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-[#008CFF] mr-2 flex-shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Titles, pacing, cuts..."
                className={`bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none w-full ${
                  searchOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    if (onSearch) onSearch('');
                  }}
                  className="text-zinc-400 hover:text-[#008CFF] ml-1 p-0.5"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={toggleSearch}
              className="p-1.5 text-white hover:text-[#008CFF] transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center focus:outline-none group"
              aria-label="Search portfolio"
              title="Search master cuts"
            >
              <Search className="w-5 h-5 transition-transform group-hover:scale-110" />
            </button>
          </div>

          {/* Notification Bell with Electric Blue Badge */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileDropdownOpen(false);
              }}
              className="relative p-1.5 text-white hover:text-[#008CFF] transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center focus:outline-none group"
              aria-label="View notifications"
              title="Recent cuts & updates"
            >
              <Bell className="w-5 h-5 transition-transform group-hover:scale-110" />
              <span className="absolute -top-0.5 -right-1 px-1 min-w-[16px] h-4 rounded-full bg-[#008CFF] text-white text-[9px] font-black flex items-center justify-center ring-2 ring-[#070C16] leading-none shadow-md shadow-[#008CFF]/40">
                15
              </span>
            </button>

            {/* Notifications Menu */}
            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl bg-[#090F1E]/95 backdrop-blur-xl border border-[#008CFF]/25 shadow-2xl p-4 space-y-3 z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <span className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#008CFF] inline-block" />
                    <span>Editor Notifications</span>
                  </span>
                  <span className="text-[10px] font-semibold text-[#008CFF] bg-[#008CFF]/15 border border-[#008CFF]/30 px-2 py-0.5 rounded-full">
                    Live
                  </span>
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-start space-x-2.5 hover:bg-white/5 p-2 rounded-lg transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-[#008CFF]/20 text-[#008CFF] flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </div>
                    <div>
                      <p className="text-zinc-200 font-medium leading-snug">
                        New YouTube Retention Master Cut uploaded to Series Row.
                      </p>
                      <span className="text-[10px] text-[#008CFF]/80 font-medium">1 hour ago</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2.5 hover:bg-white/5 p-2 rounded-lg transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-zinc-200 font-medium leading-snug">
                        Monthly Production & Retention editing slots now open.
                      </p>
                      <span className="text-[10px] text-emerald-400/80 font-medium">Available now</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Client / Direct Hire Tag */}
          <a
            href="#contact"
            className="hidden md:flex items-center space-x-2 text-xs font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer group"
            title="Client Inquiries & Bookings"
          >
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-[#008CFF] to-[#0055B3] flex items-center justify-center text-[9px] font-black text-white shadow-sm shadow-[#008CFF]/30 group-hover:scale-105 transition-transform">
              PRO
            </div>
            <span className="hidden xl:inline group-hover:text-[#008CFF] transition-colors">Clients</span>
          </a>

          {/* Personal Profile Avatar with Subtle Blue Circular Border */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => {
                setProfileDropdownOpen(!profileDropdownOpen);
                setNotificationsOpen(false);
              }}
              className="flex items-center space-x-1.5 p-0.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer min-h-[36px] focus:outline-none group"
              aria-label="Account Profile menu"
            >
              {/* Circular Avatar with Electric Blue Ring Accent */}
              <div className="w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-full p-[1.5px] bg-gradient-to-tr from-[#008CFF] via-[#38bdf8] to-[#0055B3] shadow-[0_0_10px_rgba(0,140,255,0.45)] group-hover:shadow-[0_0_16px_rgba(0,140,255,0.7)] group-hover:scale-105 transition-all flex items-center justify-center flex-shrink-0">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#070D1A] flex items-center justify-center">
                  {!imgError ? (
                    <img
                      src={avatarSrc}
                      alt="Shivam Profile"
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover object-[center_20%]"
                      onError={() => {
                        if (avatarSrc !== '/shivam-avatar.png' && avatarSrc !== '/avatar.png') {
                          setAvatarSrc('/shivam-avatar.png');
                        } else if (avatarSrc === '/shivam-avatar.png') {
                          setAvatarSrc('/avatar.png');
                        } else {
                          setImgError(true);
                        }
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B132B] to-[#070C16] text-[#008CFF] font-black text-xs">
                      S
                    </div>
                  )}
                </div>
              </div>

              <ChevronDown
                className={`w-3.5 h-3.5 text-zinc-300 group-hover:text-[#008CFF] transition-transform duration-200 ${
                  profileDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Profile Menu Dropdown */}
            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl bg-[#090F1E]/95 backdrop-blur-xl border border-[#008CFF]/25 shadow-2xl py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-2.5 border-b border-white/10 flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-full p-[1.5px] bg-gradient-to-tr from-[#008CFF] to-[#0055B3] shadow-md shadow-[#008CFF]/30 flex-shrink-0">
                    <div className="w-full h-full rounded-full overflow-hidden bg-[#070D1A] flex items-center justify-center">
                      {!imgError ? (
                        <img
                          src={avatarSrc}
                          alt="Shivam"
                          referrerPolicy="no-referrer"
                          className="w-full h-full rounded-full object-cover object-[center_20%]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#070D1A] text-[#008CFF] font-bold text-sm">
                          S
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-white block truncate">Shivam</span>
                    <span className="text-[10px] text-[#008CFF] block truncate font-medium">
                      Lead YouTube Video Editor
                    </span>
                  </div>
                </div>

                <div className="py-1">
                  <Link
                    href="/admin"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2.5 px-4 py-2.5 text-zinc-200 hover:bg-[#008CFF]/20 hover:text-white transition-colors"
                  >
                    <Shield className="w-4 h-4 text-[#008CFF]" />
                    <span className="font-medium">Studio Admin CMS</span>
                  </Link>

                  <a
                    href="#about"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2.5 px-4 py-2.5 text-zinc-200 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-[#008CFF]" />
                    <span>About Craft & Timelines</span>
                  </a>

                  <a
                    href="#contact"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2.5 px-4 py-2.5 text-zinc-200 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <Film className="w-4 h-4 text-[#008CFF]" />
                    <span>Inquire / Book Shivam</span>
                  </a>
                </div>

                <div className="pt-1 border-t border-white/10">
                  {user ? (
                    <button
                      onClick={() => {
                        signOut();
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      Sign Out of Admin
                    </button>
                  ) : (
                    <Link
                      href="/admin/login"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="block px-4 py-2.5 text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      Admin Sign In
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-white hover:text-[#008CFF] rounded-md hover:bg-white/10 transition-colors focus:outline-none cursor-pointer"
            aria-label="Open mobile navigation"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#008CFF]" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#070C16]/98 backdrop-blur-2xl border-b border-[#008CFF]/20 px-5 pt-3 pb-6 space-y-4 animate-in slide-in-from-top-3 duration-200 max-h-[calc(100vh-64px)] overflow-y-auto">
          {/* Mobile Search Input with Electric Blue border */}
          <div className="relative pt-1">
            <div className="flex items-center px-3 py-2 bg-[#090F1E] border border-[#008CFF]/30 rounded-full focus-within:border-[#008CFF] shadow-[0_0_12px_rgba(0,140,255,0.15)]">
              <Search className="w-4 h-4 text-[#008CFF] mr-2 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search videos, pacing, documentaries..."
                className="bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none w-full"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    if (onSearch) onSearch('');
                  }}
                  className="text-zinc-400 hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Navigation Pill Links in Mobile Drawer */}
          <div className="flex flex-wrap gap-2 pt-2">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => {
                    setActiveTab(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-xs px-3.5 py-2 rounded-full transition-colors ${
                    isActive
                      ? 'bg-[#008CFF]/20 text-[#008CFF] font-bold border border-[#008CFF]/40'
                      : 'text-zinc-300 hover:text-white bg-[#0B132B]/60 border border-white/5'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>

          <div className="pt-3 border-t border-white/10 flex flex-col space-y-2">
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-white/5 hover:bg-[#008CFF]/15 text-white text-xs font-semibold transition-colors"
            >
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-[#008CFF]" />
                <span>Studio Admin CMS Portal</span>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400" />
            </Link>

            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center w-full py-2.5 rounded-lg bg-[#008CFF] hover:bg-[#0077db] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#008CFF]/30 min-h-[42px] transition-colors"
            >
              {currentSettings.nav_cta_button || 'Book Shivam For A Cut'}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

