export type TagCategory = 'alert' | 'prefer';

export interface PermanentTag {
  id: string;
  label: string;
  category: TagCategory;
}

export interface TimelineNote {
  id: string;
  content: string;
  createdAt: string;
  archived?: boolean;
}

export interface PersonCard {
  id: string;
  name: string;
  subtitle: string;
  avatarColor: string; // 色盤索引（字串）
  groups: string[];
  tags: PermanentTag[];
  relationNote: string;
  notes: TimelineNote[];
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  privacyBlur: boolean;
  autoBlurOnHide: boolean;
  pinHash?: string;
  lastBackupAt?: string;
  hasSeenInstallHint: boolean;
}

export interface AppState {
  schemaVersion: number;
  people: PersonCard[];
  settings: AppSettings;
}
