// Core application data types for FasalDoc.

export type Language = 'en' | 'ur';
export type TextSize = 'normal' | 'large' | 'xlarge';
export type CropId = 'wheat' | 'rice' | 'cotton' | 'sugarcane';

/** A string available in every supported language. */
export interface Localized {
  en: string;
  ur: string;
}

export interface SourceRef {
  title: string;
  url?: string;
}

export interface Crop {
  id: CropId;
  name: string;
  localizedName: Localized;
  image: string;
  description: Localized;
}

export type AssessmentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'demo';

/** Why a record is pending; shown to the user so the state is never ambiguous. */
export type PendingReason = 'offline' | 'no_service';

export interface Assessment {
  id: string;
  cropId: CropId;
  /** Compressed photo as a Blob (user photo) or a URL to a bundled demo illustration. */
  image: Blob | string;
  thumbnail?: Blob | string;
  createdAt: string;
  updatedAt?: string;
  status: AssessmentStatus;
  pendingReason?: PendingReason;
  errorMessage?: string;
  /** Condition id from the knowledge base (only for demo cases or a real configured service). */
  possibleCondition?: string;
  symptoms?: Localized[];
  explanation?: Localized;
  treatment?: string;
  prevention?: string;
  source?: SourceRef[];
  isDemo: boolean;
}

export interface DailyForecast {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  rainProbability: number | null;
  windMax: number;
  gustMax: number;
}

export interface Weather {
  location: string;
  latitude: number;
  longitude: number;
  temperature: number;
  weatherCode: number;
  humidity: number;
  windSpeed: number;
  rainProbability: number | null;
  forecast: DailyForecast[];
  updatedAt: string;
  source: string;
}

export interface MarketPrice {
  id: string;
  cropId: CropId;
  market: string;
  variety: Localized;
  minPrice: number;
  maxPrice: number;
  currency: 'PKR';
  unit: Localized;
  updatedAt: string;
  source: string;
  isDemo: boolean;
}

export type CalendarStage = 'land' | 'sowing' | 'irrigation' | 'fertilization' | 'monitoring' | 'harvesting';

export interface CalendarActivity {
  id: string;
  cropId: CropId;
  stage: CalendarStage;
  season: Localized;
  title: Localized;
  description: Localized;
  details: Localized[];
  completed: boolean;
  source: SourceRef[];
}

export interface UserPreferences {
  language: Language;
  location: string;
  audioEnabled: boolean;
  textSize: TextSize;
  onboarded: boolean;
}

export interface AppNotification {
  id: string;
  kind: 'weather' | 'sync' | 'info';
  severity: 'info' | 'warning';
  title: Localized;
  description: Localized;
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface SavedAdvice {
  id: string;
  kind: 'treatment' | 'prevention' | 'voice';
  conditionId?: string;
  cropId?: CropId;
  title: Localized;
  body: Localized;
  savedAt: string;
}
