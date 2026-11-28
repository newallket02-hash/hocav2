import type { StyleProp, ViewStyle } from 'react-native';
import type { MapMarker } from '../types';

export interface MapFocus {
  /** đổi key để kích hoạt di chuyển camera */
  key: number;
  points: { latitude: number; longitude: number }[];
}

export interface AppMapProps {
  radius: number;
  markers: MapMarker[];
  focus?: MapFocus;
  style?: StyleProp<ViewStyle>;
}
