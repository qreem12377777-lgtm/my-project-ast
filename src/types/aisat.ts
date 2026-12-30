export type Language = 'en' | 'ar';
export type Theme = 'dark' | 'light';

export type AppRoute =
  | 'landing'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'dashboard';

export type DashboardPage =
  | 'overview'
  | 'new-analysis'
  | 'land-cover'
  | 'history'
  | 'timeline'
  | 'evaluation'
  | 'reports'
  | 'settings'
  | 'users';

export type UserRole = 'Admin' | 'User';
export type UserStatus = 'Active' | 'Inactive';

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdDate: string;
  analysesCount: number;
}

export interface AnalysisRecord {
  id: string;
  number: number;
  title: string;
  titleAr: string;
  location: string;
  locationAr: string;
  analysisDateTime: string;
  shortDate: string;
  beforeDate: string;
  afterDate: string;
  changePercentage: number;
  classification: 'High Change' | 'Moderate Change' | 'Low Change';
  detectionStatus: 'Change Detected' | 'No Significant Change';
  latitude: number;
  longitude: number;
  areaSqMeters: number;
  areaHectares: number;
  areaSqKm: number;
  beforeImage: string;
  afterImage: string;
  changeMaskImage?: string;
  isDemo: boolean;
}

export interface DemoCase {
  id: string;
  name: string;
  nameAr: string;
  region: string;
  regionAr: string;
  beforeDate: string;
  afterDate: string;
  latitude: number;
  longitude: number;
  bounds: [[number, number], [number, number]];
  changePercentage: number;
  classification: 'High Change' | 'Moderate Change' | 'Low Change';
  areaSqKm: number;
  beforeImage: string;
  afterImage: string;
}

export interface RegionLandCover {
  region: string;
  regionAr: string;
  vegetationChangeKm2: number;
  builtUpChangeKm2: number;
  waterChangeKm2: number;
  rows: Array<{
    category: string;
    categoryAr: string;
    val2018: number;
    val2024: number;
    changeKm2: number;
    changePct: number;
  }>;
  seed: number;
}

export interface YearlyTimelineRow {
  year: number;
  coveragePct: number;
  quality: 'High' | 'Moderate' | 'Low';
  vegetationPct: number;
  builtUpPct: number;
  waterPct: number;
  trend: 'Eligible' | 'Not eligible';
  deltaVeg?: number;
  deltaBuilt?: number;
  deltaWater?: number;
}

export interface RegionTimeline {
  region: string;
  regionAr: string;
  rows: YearlyTimelineRow[];
}

export interface ThresholdEvaluationRow {
  threshold: number;
  precision: number;
  recall: number;
  f1Score: number;
  iou: number;
  isBest?: boolean;
}

export interface SavedReport {
  id: string;
  createdAt: string;
  analysisId: string;
  region: string;
  changePercentage: number;
  classification: 'High Change' | 'Moderate Change' | 'Low Change';
  beforeDate: string;
  afterDate: string;
  latitude: number;
  longitude: number;
  beforeImage: string;
  afterImage: string;
  areaSqKm: number;
}

export interface AppSettings {
  defaultOverlayOpacity: number;
  includeBeforeAfter: boolean;
  includeChangeMap: boolean;
  username: string;
  email: string;
}
