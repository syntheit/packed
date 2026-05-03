// A single checklist item
export interface ChecklistItem {
  id: string;         // UUID
  text: string;       // Item name, e.g. "9 pairs of socks"
  emoji: string;      // Auto-suggested or user-chosen emoji
  checked: boolean;
  group?: string;     // Optional group name, e.g. "Toiletries"
  sortOrder: number;  // For manual ordering
  createdAt: string;  // ISO timestamp
}

// The two list types in the app
export type ListType = 'toPack' | 'toDo';

// A complete checklist (both lists + metadata)
export interface ChecklistData {
  toPack: ChecklistItem[];
  toDo: ChecklistItem[];
  version: number; // Schema version for future migrations
}

// A saved template
export interface Template {
  id: string;
  name: string;      // User-given name, e.g. "Beach Trip"
  data: ChecklistData;
  createdAt: string;
  updatedAt: string;
}

// App settings
export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
}

// Export format (what gets written to JSON files)
export interface ExportPayload {
  appName: 'packed';
  version: number;
  exportedAt: string;
  data: ChecklistData;
}
