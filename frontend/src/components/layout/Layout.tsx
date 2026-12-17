import React, { useState } from 'react';
import {
  LayoutDashboard,
  Sprout,
  Layers,
  CloudRain,
  Droplets,
  BarChart3,
  HelpCircle,
  Info,
  MapPin,
  Calendar,
  Menu,
  X,
  Globe,
} from 'lucide-react';
import type { DistrictSummary, LanguageCode, PageId, StateSummary } from '../../types';
import { LANGUAGE_OPTIONS, t } from '../../i18n/translations';

interface LayoutProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  states: StateSummary[];
  districts: DistrictSummary[];
  selectedState: string;
  selectedDistrict: string | null;
  selectedSeason: string;
  language: LanguageCode;
  onStateChange: (state: string) => void;
  onDistrictChange: (district: string | null) => void;
  onSeasonChange: (season: string) => void;
  onLanguageChange: (lang: LanguageCode) => void;
  pageTitle: string;
  pageDescription: string;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: PageId; labelKey: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', labelKey: 'navDashboard', icon: LayoutDashboard },
  { id: 'recommendation', labelKey: 'navRecommendation', icon: Sprout },
  { id: 'soil', labelKey: 'navSoil', icon: Layers },
  { id: 'weather', labelKey: 'navWeather', icon: CloudRain },
  { id: 'water', labelKey: 'navWater', icon: Droplets },
  { id: 'historical', labelKey: 'navHistorical', icon: BarChart3 },
  { id: 'explainable', labelKey: 'navExplainable', icon: HelpCircle },
  { id: 'about', labelKey: 'navAbout', icon: Info },
];

export const Layout: React.FC<LayoutProps> = ({
  activePage,
  onSelectPage,
  states,
  districts,
  selectedState,
  selectedDistrict,
  selectedSeason,
  language,
  onStateChange,
  onDistrictChange,
  onSeasonChange,
  onLanguageChange,
  pageTitle,
  pageDescription,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E4EAE2]">
      {/* Project Name & Tagline */}
      <div className="px-5 py-4 border-b border-[#E4EAE2] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#237A4B] to-[#164B35] flex items-center justify-center text-white shadow-[0_4px_14px_rgba(35,122,75,0.28)]">
            <Sprout className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#164B35] leading-tight truncate">
              {t(language, 'appName')}
            </div>
            <div className="text-[11px] font-medium text-[#237A4B] truncate">
              {t(language, 'appSubtitle')}
            </div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#68766B] hover:bg-[#F5F8F2]"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links (No Settings page) */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectPage(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-[#237A4B] text-white shadow-[0_4px_14px_rgba(35,122,75,0.25)]'
                  : 'text-[#243329] hover:bg-[#F5F8F2] hover:text-[#164B35]'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#68766B]'}`} />
              <span className="truncate">{t(language, item.labelKey)}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom: Select Language */}
      <div className="p-4 border-t border-[#E4EAE2] bg-[#FAFDF9]">
        <label
          htmlFor="language-selector"
          className="flex items-center gap-1.5 text-xs font-semibold text-[#243329] mb-1.5"
        >
          <Globe className="w-3.5 h-3.5 text-[#237A4B]" />
          <span>{t(language, 'selectLanguage')}</span>
        </label>
        <select
          id="language-selector"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
          className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#E4EAE2] rounded-lg text-[#243329] focus:outline-none focus:ring-2 focus:ring-[#237A4B]/30 focus:border-[#237A4B]"
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.label} ({opt.native})
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F8F2] text-[#243329]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#164B35]/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E4EAE2] px-4 lg:px-7 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-[#E4EAE2] text-[#243329] hover:bg-[#F5F8F2]"
                aria-label="Open navigation"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#237A4B]/10 text-[#164B35] font-semibold border border-[#237A4B]/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#237A4B]" />
                  {t(language, 'statesBadge')}
                </span>
                <span className="hidden sm:inline text-[#68766B] font-medium">
                  {t(language, 'allIndiaSupport')}
                </span>
              </div>
            </div>

            {/* State, District, and Crop Season Selectors */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg px-2.5 py-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#237A4B] shrink-0" />
                <select
                  aria-label="State or Union Territory"
                  value={selectedState}
                  onChange={(e) => onStateChange(e.target.value)}
                  className="bg-transparent text-xs font-medium text-[#243329] focus:outline-none max-w-[180px]"
                >
                  <option value="All India">{t(language, 'allIndia')}</option>
                  {states.map((s) => (
                    <option key={s.state_name} value={s.state_name}>
                      {s.state_name} ({s.admin_type === 'Union Territory' ? 'UT' : 'State'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg px-2.5 py-1.5">
                <select
                  aria-label="District"
                  value={selectedDistrict ?? ''}
                  disabled={selectedState === 'All India' || districts.length === 0}
                  onChange={(e) => onDistrictChange(e.target.value || null)}
                  className="bg-transparent text-xs font-medium text-[#243329] focus:outline-none max-w-[180px] disabled:opacity-60"
                >
                  <option value="">
                    {selectedState === 'All India' ? t(language, 'chooseStateFirst') : t(language, 'allDistricts')}
                  </option>
                  {districts.map((d) => (
                    <option key={d.district_key} value={d.district_name}>
                      {d.district_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg px-2.5 py-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#3186C8] shrink-0" />
                <select
                  aria-label="Crop Season"
                  value={selectedSeason}
                  onChange={(e) => onSeasonChange(e.target.value)}
                  className="bg-transparent text-xs font-medium text-[#243329] focus:outline-none"
                >
                  <option value="Kharif">{t(language, 'seasonKharif')}</option>
                  <option value="Rabi">{t(language, 'seasonRabi')}</option>
                  <option value="Summer">{t(language, 'seasonSummer')}</option>
                  <option value="Whole Year">{t(language, 'seasonWholeYear')}</option>
                </select>
              </div>
            </div>
          </div>
        </header>

        {/* Page Title & Content */}
        <main className="flex-1 p-4 lg:p-7 max-w-[1440px] w-full mx-auto">
          <div className="mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-[#164B35] tracking-tight">
              {pageTitle}
            </h1>
            <p className="text-sm text-[#68766B] mt-1">{pageDescription}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
};
