import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_ANALYSES,
  INITIAL_REPORTS,
  INITIAL_USERS,
} from '../data/initialData';
import type {
  AnalysisRecord,
  AppRoute,
  AppSettings,
  DashboardPage,
  Language,
  SavedReport,
  Theme,
  UserAccount,
} from '../types/aisat';

interface AppContextValue {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  dashboardPage: DashboardPage;
  setDashboardPage: (page: DashboardPage) => void;
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  currentUser: UserAccount | null;
  login: (identifier: string, username?: string) => void;
  logout: () => void;
  analyses: AnalysisRecord[];
  selectedAnalysisId: string | null;
  setSelectedAnalysisId: (id: string | null) => void;
  selectedMapLocation: { lat: number; lng: number };
  setSelectedMapLocation: (coords: { lat: number; lng: number }) => void;
  addAnalysis: (record: AnalysisRecord) => void;
  clearHistory: () => void;
  reports: SavedReport[];
  addReport: (report: SavedReport) => void;
  deleteReport: (id: string) => void;
  users: UserAccount[];
  addUser: (payload: Omit<UserAccount, 'id' | 'createdDate' | 'analysesCount'>) => void;
  updateUser: (id: string, patch: Partial<UserAccount>) => void;
  deleteUser: (id: string) => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetSettings: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [dashboardPage, setDashboardPage] = useState<DashboardPage>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Light mode default for the crisp internal dashboard matching user's screenshots
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('aisat_theme_v2');
      return saved === 'dark' || saved === 'light' ? saved : 'light';
    } catch {
      return 'light';
    }
  });

  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('aisat_lang_v2');
      return saved === 'ar' || saved === 'en' ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const raw = localStorage.getItem('aisat_user_v2');
      return raw ? (JSON.parse(raw) as UserAccount) : null;
    } catch {
      return null;
    }
  });

  const [analyses, setAnalyses] = useState<AnalysisRecord[]>(INITIAL_ANALYSES);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);
  const [selectedMapLocation, setSelectedMapLocation] = useState<{ lat: number; lng: number }>({
    lat: 25.10476,
    lng: 54.34305,
  });
  const [reports, setReports] = useState<SavedReport[]>(INITIAL_REPORTS);
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const raw = localStorage.getItem('aisat_settings_v2');
      return raw ? { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('aisat_theme_v2', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('aisat_lang_v2', language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem('aisat_settings_v2', JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  const setTheme = (next: Theme) => setThemeState(next);
  const toggleTheme = () => setThemeState((p) => (p === 'dark' ? 'light' : 'dark'));
  const setLanguage = (next: Language) => setLanguageState(next);

  const login = (identifier: string, username?: string) => {
    const matched = users.find(
      (u) =>
        u.email.toLowerCase() === identifier.toLowerCase() ||
        u.username.toLowerCase() === identifier.toLowerCase()
    );
    const user: UserAccount = matched ?? {
      id: `u-${Date.now()}`,
      username: username?.trim() || identifier.split('@')[0] || 'satellite_admin',
      email: identifier.includes('@') ? identifier : `${identifier}@satelliteproject.com`,
      role: 'Admin',
      status: 'Active',
      createdDate: new Date().toLocaleDateString('en-US'),
      analysesCount: analyses.length,
    };
    setCurrentUser(user);
    try {
      localStorage.setItem('aisat_user_v2', JSON.stringify(user));
    } catch {
      // ignore
    }
    setDashboardPage('overview');
    setRoute('dashboard');
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('aisat_user_v2');
    } catch {
      // ignore
    }
    setRoute('landing');
  };

  const addAnalysis = (record: AnalysisRecord) => {
    setAnalyses((prev) => [record, ...prev]);
    setSelectedAnalysisId(record.id);
    setSelectedMapLocation({ lat: record.latitude, lng: record.longitude });
  };

  const clearHistory = () => {
    setAnalyses([]);
    setSelectedAnalysisId(null);
  };

  const addReport = (report: SavedReport) => {
    setReports((prev) => [report, ...prev]);
  };

  const deleteReport = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  const addUser = (payload: Omit<UserAccount, 'id' | 'createdDate' | 'analysesCount'>) => {
    const today = new Date().toLocaleDateString('en-US');
    setUsers((prev) => [
      {
        ...payload,
        id: `u-${Date.now()}`,
        createdDate: today,
        analysesCount: 0,
      },
      ...prev,
    ]);
  };

  const updateUser = (id: string, patch: Partial<UserAccount>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
  };

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  return (
    <AppContext.Provider
      value={{
        route,
        setRoute,
        dashboardPage,
        setDashboardPage,
        theme,
        toggleTheme,
        setTheme,
        language,
        setLanguage,
        currentUser,
        login,
        logout,
        analyses,
        selectedAnalysisId,
        setSelectedAnalysisId,
        selectedMapLocation,
        setSelectedMapLocation,
        addAnalysis,
        clearHistory,
        reports,
        addReport,
        deleteReport,
        users,
        addUser,
        updateUser,
        deleteUser,
        settings,
        updateSettings,
        resetSettings,
        sidebarOpen,
        setSidebarOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
