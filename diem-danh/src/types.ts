export type StaffStatus = 'working' | 'off';

export interface StaffRecord {
  id: string;
  name?: string;
  avatar?: string;
  lat?: number;
  lng?: number;
  status?: StaffStatus;
  start?: number;
  end?: number;
  updated?: number;
  demo?: boolean;
}

export type Zone = 'in' | 'out' | 'lost' | 'off';

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  emoji: string;
  color: string;
  dim?: boolean;
  title?: string;
}
