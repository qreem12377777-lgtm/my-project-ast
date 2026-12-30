import React from 'react';
import {
  Activity,
  Clock,
  FileText,
  Globe,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  PlusCircle,
  Satellite,
  Settings,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DashboardPage } from '../../types/aisat';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

interface NavGroup {
  label: string;
  labelAr: string;
  items: Array<{
    id: DashboardPage;
    label: string;
    labelAr: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'MAIN MENU',
    labelAr: 'القائمة الرئيسية',
    items: [
      { id: 'overview', label: 'Dashboard', labelAr: 'لوحة التحكم', icon: LayoutDashboard },
      { id: 'new-analysis', label: 'New Analysis', labelAr: 'تحليل جديد', icon: PlusCircle },
      { id: 'land-cover', label: 'Land Cover Analysis', labelAr: 'تحليل الغطاء الأرضي', icon: Globe },
    ],
  },
  {
    label: 'MONITORING',
    labelAr: 'المراقبة',
    items: [
      { id: 'history', label: 'Analysis History', labelAr: 'سجل التحليلات', icon: History },
      { id: 'timeline', label: 'Historical Timeline', labelAr: 'الخط الزمني التاريخي', icon: Clock },
      { id: 'evaluation', label: 'Model Evaluation', labelAr: 'تقييم النموذج', icon: Activity },
    ],
  },
  {
    label: 'OUTPUTS',
    labelAr: 'المخرجات',
    items: [
      { id: 'reports', label: 'Reports', labelAr: 'التقارير', icon: FileText },
    ],
  },
  {
    label: 'PREFERENCES',
    labelAr: 'التفضيلات',
    items: [
      { id: 'settings', label: 'Settings', labelAr: 'الإعدادات', icon: Settings },
    ],
  },
  {
    label: 'ADMINISTRATION',
    labelAr: 'الإدارة',
    items: [
      { id: 'users', label: 'User Management', labelAr: 'إدارة المستخدمين', icon: Users },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const {
    dashboardPage,
    setDashboardPage,
    setRoute,
    theme,
    toggleTheme,
    language,
    setLanguage,
    currentUser,
    logout,
    sidebarOpen,
    setSidebarOpen,
  } = useApp();

  const isAr = language === 'ar';
  const activeNav = ALL_ITEMS.find((i) => i.id === dashboardPage);
  const displayName = currentUser?.username ?? 'satellite_admin';
  const displayRole = currentUser?.role ?? 'Admin';
  const initials = displayName.slice(0, 2).toUpperCase();

  const handleNav = (id: DashboardPage) => {
    setDashboardPage(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#f2f6fc] dark:bg-[#060b16] text-slate-900 dark:text-slate-100">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Deep-midnight orbital sidebar */}
      <aside
        className={`fixed inset-y-0 z-50 w-64 bg-gradient-to-b from-[#081224] via-[#0c1a34] to-[#081326] text-slate-200 flex flex-col transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 shrink-0 ${
          isAr ? 'right-0 border-l border-white/8' : 'left-0 border-r border-white/8'
        } ${
          sidebarOpen
            ? 'translate-x-0'
            : isAr
            ? 'translate-x-full lg:translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Subtle top orbital glow inside sidebar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.16),transparent_70%)]"
        />

        {/* Brand Header */}
        <div className="relative h-[74px] px-5 flex items-center justify-between border-b border-white/8 shrink-0">
          <button
            type="button"
            onClick={() => setRoute('landing')}
            className="flex items-center gap-3 text-start cursor-pointer group"
          >
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-blue-950/60 ring-1 ring-white/20 shrink-0 group-hover:scale-105 transition-transform">
              <Satellite className="w-5 h-5" />
            </span>
            <div className="leading-tight">
              <div className="font-display text-base font-bold text-white tracking-tight">AI SAT</div>
              <div className="text-[11px] text-sky-300/80">
                {isAr ? 'رصد الأرض الذكي' : 'Change Detection'}
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Grouped Menu */}
        <nav className="relative flex-1 overflow-y-auto px-3.5 py-5 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-2 text-[10px] font-semibold tracking-[0.12em] text-slate-400/80">
                {isAr ? group.labelAr : group.label}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = dashboardPage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-blue-950/60 ring-1 ring-white/15'
                          : 'text-slate-300 hover:bg-white/7 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 opacity-95" />
                      <span className="truncate">{isAr ? item.labelAr : item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom User Profile Chip + Logout */}
        <div className="relative p-3.5 border-t border-white/8 space-y-2.5 shrink-0">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/5 border border-white/8 px-3 py-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500/30 to-blue-600/40 border border-sky-400/30 flex items-center justify-center font-mono text-[11px] font-bold text-sky-200 shrink-0">
              {initials}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-xs font-semibold text-white">{displayName}</div>
              <div className="text-[10px] text-sky-300/80">
                {displayRole === 'Admin'
                  ? isAr
                    ? 'مشرف النظام'
                    : 'Administrator'
                  : isAr
                  ? 'مستخدم'
                  : 'Analyst'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-white/12 hover:border-white/25 bg-white/4 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>{isAr ? 'تسجيل الخروج' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Elevated Glass Topbar */}
        <header className="h-15 px-4 sm:px-8 flex items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/82 dark:bg-[#0a1222]/85 backdrop-blur-md sticky top-0 z-30 shrink-0 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs min-w-0">
              <button
                type="button"
                onClick={() => setRoute('landing')}
                className="font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-sky-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isAr ? 'AI SAT الرئيسية' : 'AI SAT Home'}
              </button>
              <span className="text-slate-300 dark:text-slate-700">/</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                {activeNav ? (isAr ? activeNav.labelAr : activeNav.label) : 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {dashboardPage !== 'new-analysis' && (
              <button
                type="button"
                onClick={() => setDashboardPage('new-analysis')}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? 'تحليل جديد' : 'New Analysis'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {language === 'en' ? 'العربية' : 'EN'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-7 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
