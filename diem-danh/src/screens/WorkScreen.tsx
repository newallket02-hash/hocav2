import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppMap from '../components/AppMap';
import type { MapFocus } from '../components/mapTypes';
import { CENTER, HCM_POINTS } from '../config';
import { distance, fmtTime } from '../geo';
import { C } from '../theme';
import type { Shift } from '../hooks/useShift';
import type { MapMarker } from '../types';

interface Props {
  name: string;
  avatar: string;
  radius: number;
  shift: Shift;
  onBack: () => void;
  onManager: () => void;
}

export default function WorkScreen({ name, avatar, radius, shift, onBack, onManager }: Props) {
  const { working, startTs, pos } = shift;
  const [focus, setFocus] = useState<MapFocus>();
  const [busy, setBusy] = useState(false);

  const d = pos ? distance(pos.lat, pos.lng, CENTER.latitude, CENTER.longitude) : null;
  const inside = d !== null && d <= radius;

  const markers = useMemo<MapMarker[]>(() => {
    const list: MapMarker[] = [
      { id: 'center', latitude: CENTER.latitude, longitude: CENTER.longitude, emoji: '📍', color: C.purple },
    ];
    if (pos) {
      list.push({
        id: 'me',
        latitude: pos.lat,
        longitude: pos.lng,
        emoji: avatar,
        color: inside ? C.green : C.amber,
        title: name,
      });
    }
    return list;
  }, [pos, inside, avatar, name]);

  // lần có fix đầu tiên trong ca: zoom vừa khít vị trí của bạn + tâm điểm danh
  useEffect(() => {
    if (!pos || shift.firstFix === 0) return;
    setFocus({ key: Date.now(), points: [{ latitude: pos.lat, longitude: pos.lng }, CENTER] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shift.firstFix]);

  const onStart = async () => {
    setBusy(true);
    const err = await shift.start();
    setBusy(false);
    if (err) Alert.alert('Không thể bắt đầu ca', err);
  };

  const onEnd = () =>
    Alert.alert('Kết thúc ca', 'Bạn muốn kết thúc ca làm việc và ngừng chia sẻ vị trí?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Kết thúc', style: 'destructive', onPress: shift.end },
    ]);

  const onRefresh = async () => {
    const ok = await shift.refresh();
    if (!ok) Alert.alert('Không lấy được vị trí GPS');
  };

  const focusMe = () =>
    setFocus({
      key: Date.now(),
      points: pos ? [{ latitude: pos.lat, longitude: pos.lng }] : [CENTER],
    });

  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <View style={s.top}>
        <Pressable style={s.back} onPress={onBack}>
          <Text style={{ fontSize: 16, color: C.slate700 }}>‹</Text>
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={s.small}>Cổng Nhân Viên</Text>
          <Text style={s.nameTop}>{name}</Text>
        </View>
        <Pressable style={s.mgrBtn} onPress={onManager}>
          <Text style={s.mgrText}>🔒 Quản lý</Text>
        </Pressable>
      </View>

      <View style={s.mapBox}>
        <AppMap radius={radius} markers={markers} focus={focus} />
        <Pressable style={[s.mapBtn, { top: 8, right: 8 }]} onPress={() => setFocus({ key: Date.now(), points: HCM_POINTS })}>
          <Text style={s.mapBtnText}>TP.HCM</Text>
        </Pressable>
        <Pressable style={[s.mapBtn, { bottom: 8, right: 8 }]} onPress={focusMe}>
          <Text style={s.mapBtnText}>◎</Text>
        </Pressable>
      </View>

      <View style={s.card}>
        <View style={[s.bar, { backgroundColor: working ? C.green : C.slate200 }]} />
        <View style={[s.avatarCircle, { borderColor: working ? '#a7f3d0' : C.slate200 }]}>
          <Text style={{ fontSize: 30 }}>{avatar}</Text>
        </View>
        <View style={s.badge}>
          <View style={[s.dot, { backgroundColor: working ? C.green : C.slate400 }]} />
          <Text style={s.badgeText}>{working ? 'Đang làm việc' : 'Chưa bắt đầu ca'}</Text>
        </View>
        <Text style={s.headline}>{working ? 'Đang chia sẻ vị trí' : 'Sẵn sàng làm việc?'}</Text>
        <Text style={s.subtext}>
          {working
            ? 'Vị trí của bạn đang được gửi tới quản lý theo thời gian thực.'
            : 'Bấm nút bên dưới để cho phép chia sẻ vị trí GPS và xác nhận có mặt quanh khu vực điểm danh.'}
        </Text>

        {working && (
          <>
            <View style={s.note}>
              <Text style={s.noteText}>
                <Text style={{ fontWeight: '800' }}>Hãy giữ app ở màn hình chính. </Text>
                Thoát app hoặc khóa máy có thể làm gián đoạn cập nhật vị trí. Màn hình được giữ sáng
                trong ca.
              </Text>
            </View>
            <View style={s.grid}>
              <View style={s.cell}>
                <Text style={s.cellLabel}>Khoảng cách tới điểm</Text>
                <Text style={s.cellVal}>{d !== null ? `${Math.round(d)} m` : '-- m'}</Text>
              </View>
              <View style={s.cell}>
                <Text style={s.cellLabel}>Tình trạng khu vực</Text>
                <Text style={[s.cellVal, { color: d === null ? C.slate500 : inside ? C.greenDark : C.amber }]}>
                  {d === null ? 'Đang kiểm tra...' : inside ? 'Trong vùng' : 'Ngoài vùng'}
                </Text>
              </View>
              <View style={[s.cell, { width: '100%', flexDirection: 'row', justifyContent: 'space-between' }]}>
                <View>
                  <Text style={s.cellLabel}>Bắt đầu ca</Text>
                  <Text style={s.cellValSm}>{startTs ? fmtTime(startTs) : '--:--'}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={s.cellLabel}>Tọa độ GPS</Text>
                  <Text style={s.mono}>
                    {pos ? `${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}` : 'Đang định vị...'}
                  </Text>
                </View>
              </View>
            </View>
          </>
        )}
      </View>

      <View style={{ gap: 12 }}>
        {!working && (
          <Pressable style={[s.btn, { backgroundColor: C.greenDark }, busy && { opacity: 0.6 }]} disabled={busy} onPress={onStart}>
            <Text style={s.btnText}>▶ Bắt đầu làm việc (Mở vị trí)</Text>
          </Pressable>
        )}
        {working && (
          <>
            <Pressable style={[s.btn, s.btnLight]} onPress={onRefresh}>
              <Text style={[s.btnText, { color: C.indigo }]}>◎ Cập nhật vị trí ngay</Text>
            </Pressable>
            <Pressable style={[s.btn, { backgroundColor: C.roseDark }]} onPress={onEnd}>
              <Text style={s.btnText}>■ Kết thúc làm việc (Hết ca)</Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, paddingTop: 56, gap: 14, backgroundColor: C.slate50 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.white, borderWidth: 1, borderColor: C.slate200, alignItems: 'center', justifyContent: 'center' },
  small: { fontSize: 11, fontWeight: '700', color: C.slate400, textTransform: 'uppercase' },
  nameTop: { fontSize: 14, fontWeight: '700', color: C.slate900 },
  mgrBtn: { backgroundColor: C.slate900, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12 },
  mgrText: { color: C.white, fontSize: 12, fontWeight: '600' },
  mapBox: { height: 190, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: C.slate200 },
  mapBtn: { position: 'absolute', backgroundColor: 'rgba(255,255,255,.95)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  mapBtnText: { fontSize: 11, fontWeight: '700', color: C.slate700 },
  card: { backgroundColor: C.white, borderRadius: 24, padding: 20, paddingTop: 24, alignItems: 'center', overflow: 'hidden', borderWidth: 1, borderColor: C.slate100 },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, height: 6 },
  avatarCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: C.slate100, borderWidth: 4, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.slate100, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 99, marginBottom: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  badgeText: { fontSize: 12, fontWeight: '700', color: C.slate500 },
  headline: { fontSize: 18, fontWeight: '800', color: C.slate900 },
  subtext: { fontSize: 12, color: C.slate500, marginTop: 4, textAlign: 'center', maxWidth: 280, lineHeight: 17 },
  note: { marginTop: 14, backgroundColor: '#fffbeb', borderWidth: 1, borderColor: '#fde68a', borderRadius: 16, padding: 12, alignSelf: 'stretch' },
  noteText: { fontSize: 11, color: '#78350f', lineHeight: 16 },
  grid: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: C.slate100, flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignSelf: 'stretch' },
  cell: { flexGrow: 1, flexBasis: '45%', backgroundColor: C.slate50, borderWidth: 1, borderColor: C.slate100, borderRadius: 16, padding: 12 },
  cellLabel: { fontSize: 10, fontWeight: '600', color: C.slate400, textTransform: 'uppercase' },
  cellVal: { fontSize: 14, fontWeight: '800', color: C.slate900, marginTop: 2 },
  cellValSm: { fontSize: 12, fontWeight: '700', color: C.slate900, marginTop: 2 },
  mono: { fontSize: 11, color: C.slate700, marginTop: 2, fontVariant: ['tabular-nums'] },
  btn: { paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  btnLight: { backgroundColor: '#eef2ff', borderWidth: 1, borderColor: '#c7d2fe', paddingVertical: 14 },
  btnText: { color: C.white, fontWeight: '700', fontSize: 14 },
});
