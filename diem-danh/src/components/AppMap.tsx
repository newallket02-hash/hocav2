import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';
import { CENTER } from '../config';
import type { AppMapProps } from './mapTypes';

export default function AppMap({ radius, markers, focus, style }: AppMapProps) {
  const ref = useRef<MapView>(null);

  useEffect(() => {
    if (!focus || !ref.current) return;
    if (focus.points.length === 1) {
      ref.current.animateToRegion(
        { ...focus.points[0], latitudeDelta: 0.004, longitudeDelta: 0.004 },
        400,
      );
    } else {
      ref.current.fitToCoordinates(focus.points, {
        edgePadding: { top: 60, right: 60, bottom: 60, left: 60 },
        animated: true,
      });
    }
  }, [focus?.key]);

  return (
    <MapView
      ref={ref}
      style={[styles.map, style]}
      initialRegion={{ ...CENTER, latitudeDelta: 0.012, longitudeDelta: 0.012 }}
      showsCompass={false}
      toolbarEnabled={false}
    >
      <Circle
        center={CENTER}
        radius={radius}
        strokeColor="#7c3aed"
        strokeWidth={2}
        fillColor="rgba(124,58,237,0.1)"
      />
      {markers.map((m) => (
        <Marker
          key={`${m.id}-${m.emoji}-${m.color}-${m.dim ? 1 : 0}`}
          coordinate={{ latitude: m.latitude, longitude: m.longitude }}
          title={m.title}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={[styles.mk, { borderColor: m.color, opacity: m.dim ? 0.55 : 1 }]}>
            <Text style={styles.emoji}>{m.emoji}</Text>
          </View>
        </Marker>
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  mk: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#fff',
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 18 },
});
