import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AVATARS } from '../config';
import { C } from '../theme';
import type { Conn } from '../hooks/useStaff';

interface Props {
  conn: Conn;
  name: string;
  onName: (v: string) => void;
  avatar: string;
  onAvatar: (v: string) => void;
  onContinue: () => void;
  onManager: () => void;
}

export default function LoginScreen(p: Props) {
  return (
    <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
      <View>
        <View style={s.logo}>
          <Text style={{ fontSize: 26 }}>📍</Text>
        </View>
        <Text style={s.h1}>Điểm Danh Nhân Viên</Text>
        <Text style={s.sub}>
          Kiểm tra có mặt & chia sẻ vị trí trong ca làm việc tại{' '}
          <Text style={{ fontWeight: '700', color: C.slate700 }}>Thảo Điền, TP.HCM</Text>.
        </Text>
        <Text style={[s.conn, { color: p.conn.ok ? C.greenDark : C.rose }]}>
          ● {p.conn.msg}
        </Text>
      </View>

      <View style={s.card}>
        <Text style={s.label}>Họ và tên nhân viên</Text>
        <TextInput
          style={s.input}
          value={p.name}
          onChangeText={p.onName}
          placeholder="Ví dụ: Nguyễn Văn A"
          placeholderTextColor={C.slate400}
          onSubmitEditing={p.onContinue}
          returnKeyType="go"
        />
        <Text style={s.label}>Chọn biểu tượng hiển thị</Text>
        <View style={s.avatars}>
          {AVATARS.map((a) => (
            <Pressable
              key={a}
              onPress={() => p.onAvatar(a)}
              style={[s.avatar, a === p.avatar && s.avatarOn]}
            >
              <Text style={{ fontSize: 22 }}>{a}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={s.primary} onPress={p.onContinue}>
          <Text style={s.primaryText}>Tiếp tục vào ca làm việc →</Text>
        </Pressable>
      </View>

      <View style={{ alignItems: 'center' }}>
        <Pressable style={s.mgr} onPress={p.onManager}>
          <Text style={s.mgrText}>🔒 Xem bản đồ Quản Lý</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: 'space-between', padding: 24, paddingTop: 64, gap: 24, backgroundColor: '#eef2ff' },
  logo: { width: 56, height: 56, borderRadius: 16, backgroundColor: C.purple, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  h1: { fontSize: 26, fontWeight: '800', color: C.slate900 },
  sub: { fontSize: 14, color: C.slate500, marginTop: 6, lineHeight: 20 },
  conn: { fontSize: 11, marginTop: 8 },
  card: { backgroundColor: C.white, padding: 22, borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, elevation: 4 },
  label: { fontSize: 11, fontWeight: '700', color: C.slate500, textTransform: 'uppercase', marginBottom: 8 },
  input: { backgroundColor: C.slate50, borderWidth: 1, borderColor: C.slate200, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, fontWeight: '600', marginBottom: 20, color: C.slate900 },
  avatars: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  avatar: { flex: 1, height: 46, borderRadius: 12, backgroundColor: C.slate50, borderWidth: 1, borderColor: C.slate200, alignItems: 'center', justifyContent: 'center' },
  avatarOn: { backgroundColor: '#ede9fe', borderColor: C.purple, borderWidth: 2 },
  primary: { backgroundColor: C.purple, paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  primaryText: { color: C.white, fontWeight: '700', fontSize: 14 },
  mgr: { backgroundColor: C.slate900, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 16 },
  mgrText: { color: C.white, fontSize: 12, fontWeight: '600' },
});
