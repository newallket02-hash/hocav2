import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppMap from '../components/AppMap';
import type { MapFocus } from '../components/mapTypes';
import { AVATARS, CENTER, HCM_POINTS, STALE_MS } from '../config';
import { distance, fmtTime } from '../geo';
import { C } from '../theme';
import type { Conn } from '../hooks/useStaff';
import type { MapMarker, StaffRecord, Zone } from '../types';

interface Props {
  recs: Record<string, StaffRecord>;
  conn: Conn;
  radius: number;
  onRadius: (v: number) => void;
  patch: (id: string, obj: Partial<StaffRecord>) => Promise<boolean>;
  clearAll: () => Promise<void>;
  onClose: () => void;
}

const ZONE: Record<Zone, { color: string; label: string }> = {
  in: { color: C.green, label: 'Trong vùng' },
  out: { color: C.amber, label: 'Ngoài vùng' },
  lost: { color: C.rose, label: 'Mất tín hiệu' },
  off: { color: C.slate400, label: 'Đã hết ca' },
};

export default function ManagerScreen({ recs, conn, radius, onRadius, patch, clearAll, onClose }: Props) {
  const [open, setOpen] = useState(true);
  const [focus, setFocus] = useState<MapFocus>();
  const [now, setNow] = useState(Date.now());

  // cập nhật 15s/lần để phát hiện "mất tín hiệu"
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  const rows = useMemo(() => {
    return Object.values(recs)
      .sort((a, b) => (b.updated ?? 0) - (a.updated ?? 0))
      .map((r) => {
        const has = typeof r.lat === 'number' && typeof r.lng === 'number';
        const d = has ? distance(r.lat!, r.lng!, CENTER.latitude, CENTER.longitude) : null;
        const stale = r.status === 'working' && !r.demo && now - (r.updated ?? 0) > STALE_MS;
        let zone: Zone;
        if (r.status === 'off') zone = 'off';
        else if (stale) zone = 'lost';
        else if (has && d! <= radius) zone = 'in';
        else zone = 'out';
        return { r, has, d, zone };
      });
  }, [recs, radius, now]);

  const count = (z: Zone) => rows.filter((x) => x.zone === z).length;
  const nIn = count('in');
  const nOut = count('out');
  const nLost = count('lost');
  const nOff = count('off');

  const markers = useMemo<MapMarker[]>(() => {
    const list: MapMarker[] = [
      { id: 'center', latitude: CENTER.latitude, longitude: CENTER.longitude, emoji: '📍', color: C.purple },
    ];
    rows.forEach(({ r, has, zone }) => {
      if (!has) return;
      list.push({
        id: r.id,
        latitude: r.lat!,
        longitude: r.lng!,
        emoji: r.avatar || '🧑‍💼',
        color: ZONE[zone].color,
        dim: zone === 'off' || zone === 'lost',
        title: (r.name ?? '') + (zone === 'lost' ? ' (mất tín hiệu)' : ''),
      });
    });
    return list;
  }, [rows]);

  const addDemo = () => {
    const names = ['Trần Minh', 'Lê Hoa', 'Phạm Tuấn', 'Võ Lan', 'Đặng Khoa', 'Bùi Mai'];
    const ang = Math.random() * 6.283;
    const r = Math.random() * radius * 1.8;
    const lat = CENTER.latitude + (r * Math.cos(ang)) / 111320;
    const lng =
      CENTER.longitude + (r * Math.sin(ang)) / (111320 * Math.cos((CENTER.latitude * Math.PI) / 180));
    patch('demo' + Date.now().toString(36), {
      name: names[Math.floor(Math.random() * names.length)] + ' (mẫu)',
      avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
      lat,
      lng,
      status: Math.random() < 0.2 ? 'off' : 'working',
      start: Date.now() - Math.random() * 3.6e6,
      demo: true,
    });
  };

  const confirmClear = () =>
    Alert.alert('Xóa dữ liệu', 'Xóa toàn bộ dữ liệu nhân viên trên máy chủ?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa', style: 'destructive', onPress: () => clearAll() },
    ]);

  const step = (delta: number) => onRadius(Math.min(1500, Math.max(50, radius + delta)));

  return (
    <View style={{ flex: 1 }}>
      <AppMap radius={radius} markers={markers} focus={focus} style={StyleSheet.absoluteFill} />

      <View style={s.topBar} pointerEvents="box-none">
        <Pressable style={s.pill} onPress={onClose}>
          <Text style={s.pillText}>✓ Điểm danh</Text>
        </Pressable>
        <View style={s.pill}>
          <Text style={s.title}>Quản Lý Thảo Điền</Text>
          <Text style={[s.connText, { color: conn.ok ? C.greenDark : C.rose }]}>
            {conn.ok ? 'Đang trực tuyến' : 'Mất kết nối'}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable style={s.pill} onPress={() => setFocus({ key: Date.now(), points: HCM_POINTS })}>
            <Text style={s.pillText}>TP.HCM</Text>
          </Pressable>
          <Pressable style={s.pill} onPress={() => setFocus({ key: Date.now(), points: [CENTER] })}>
            <Text style={s.pillText}>◎</Text>
          </Pressable>
        </View>
      </View>

      <View style={[s.sheet, !open && { maxHeight: 64 }]}>
        <Pressable onPress={() => setOpen(!open)} style={s.sheetHead}>
          <View style={s.grab} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={s.sum}>
              {nIn} trong · {nOut} ngoài · {nLost} mất TH · {nOff} hết ca
            </Text>
            <Text style={s.hint}>{open ? 'Thu nhỏ ⌄' : 'Mở rộng ⌃'}</Text>
          </View>
        </Pressable>
        {open && (
          <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4 }}>
            <View style={s.radiusBox}>
              <Text style={s.radiusLabel}>◎ Bán kính cho phép</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Pressable style={s.stepBtn} onPress={() => step(-50)}>
                  <Text style={s.stepText}>−</Text>
                </Pressable>
                <Text style={s.radiusVal}>{radius}m</Text>
                <Pressable style={s.stepBtn} onPress={() => step(50)}>
                  <Text style={s.stepText}>+</Text>
                </Pressable>
              </View>
            </View>

            <View style={s.stats}>
              {[
                [nIn, 'Trong vùng', '#ecfdf5', C.greenDark],
                [nOut, 'Ngoài vùng', '#fffbeb', '#b45309'],
                [nLost, 'Mất tín hiệu', '#fff1f2', C.roseDark],
                [nOff, 'Hết ca', C.slate100, C.slate500],
              ].map(([n, label, bg, fg]) => (
                <View key={label as string} style={[s.stat, { backgroundColor: bg as string }]}>
                  <Text style={[s.statN, { color: fg as string }]}>{n}</Text>
                  <Text style={[s.statL, { color: fg as string }]}>{label}</Text>
                </View>
              ))}
            </View>

            <View style={s.listHead}>
              <Text style={s.listTitle}>Danh sách nhân viên</Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Pressable style={[s.chip, { backgroundColor: '#fff1f2' }]} onPress={confirmClear}>
                  <Text style={[s.chipText, { color: C.roseDark }]}>🗑</Text>
                </Pressable>
                <Pressable style={[s.chip, { backgroundColor: '#f5f3ff' }]} onPress={addDemo}>
                  <Text style={[s.chipText, { color: C.purple }]}>+ Thêm NV mẫu</Text>
                </Pressable>
              </View>
            </View>

            {rows.length === 0 && (
              <Text style={s.empty}>
                Chưa có nhân viên nào. Bấm "Thêm NV mẫu" hoặc bắt đầu ca ở trang điểm danh.
              </Text>
            )}
            {rows.map(({ r, has, d, zone }) => (
              <Pressable
                key={r.id}
                style={s.row}
                onPress={() => has && setFocus({ key: Date.now(), points: [{ latitude: r.lat!, longitude: r.lng! }] })}
              >
                <View style={[s.rowAvatar, { borderColor: ZONE[zone].color }]}>
                  <Text style={{ fontSize: 20 }}>{r.avatar || '🧑‍💼'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.rowName} numberOfLines={1}>
                    {r.name || 'Chưa đặt tên'}
                  </Text>
                  <Text style={s.rowSub}>
                    {zone === 'lost' && r.updated ? `Vị trí cuối lúc ${fmtTime(r.updated)} · ` : ''}
                    {d !== null ? `${Math.round(d)} m · ` : ''}
                    {r.start ? `Từ ${fmtTime(r.start)}` : ''}
                  </Text>
                </View>
                <View style={[s.tag, { backgroundColor: ZONE[zone].color }]}>
                  <Text style={s.tagText}>{!has && zone === 'out' ? 'Đang định vị' : ZONE[zone].label}</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  topBar: { position: 'absolute', top: 48, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  pill: { backgroundColor: 'rgba(255,255,255,.95)', paddingHorizontal: 12, paddingVertical: 9, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, elevation: 4 },
  pillText: { fontSize: 11, fontWeight: '700', color: C.slate700 },
  title: { fontSize: 12, fontWeight: '700', color: C.slate900 },
  connText: { fontSize: 10 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '58%', backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 20, elevation: 12, overflow: 'hidden' },
  sheetHead: { paddingTop: 10, paddingBottom: 10, paddingHorizontal: 20 },
  grab: { width: 40, height: 6, borderRadius: 3, backgroundColor: C.slate200, alignSelf: 'center', marginBottom: 8 },
  sum: { fontSize: 12, fontWeight: '700', color: C.slate700 },
  hint: { fontSize: 12, fontWeight: '700', color: C.slate500 },
  radiusBox: { backgroundColor: '#faf5ff', borderWidth: 1, borderColor: '#f3e8ff', borderRadius: 16, padding: 12, marginBottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  radiusLabel: { fontSize: 12, fontWeight: '600', color: '#581c87' },
  radiusVal: { fontSize: 12, fontWeight: '700', color: C.white, backgroundColor: C.purple, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99, overflow: 'hidden', minWidth: 56, textAlign: 'center' },
  stepBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.white, borderWidth: 1, borderColor: '#e9d5ff', alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 18, color: C.purple, fontWeight: '700', lineHeight: 20 },
  stats: { flexDirection: 'row', gap: 6, marginBottom: 14 },
  stat: { flex: 1, borderRadius: 12, padding: 8, alignItems: 'center' },
  statN: { fontSize: 16, fontWeight: '800' },
  statL: { fontSize: 10, fontWeight: '600', textAlign: 'center' },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  listTitle: { fontSize: 12, fontWeight: '700', color: C.slate500, textTransform: 'uppercase' },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  chipText: { fontSize: 11, fontWeight: '600' },
  empty: { fontSize: 12, color: C.slate400, textAlign: 'center', paddingVertical: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: C.slate100, backgroundColor: C.slate50, marginBottom: 10 },
  rowAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.white, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  rowName: { fontSize: 14, fontWeight: '700', color: C.slate900 },
  rowSub: { fontSize: 11, color: C.slate500, marginTop: 1 },
  tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 99 },
  tagText: { fontSize: 10, fontWeight: '700', color: C.white },
});
