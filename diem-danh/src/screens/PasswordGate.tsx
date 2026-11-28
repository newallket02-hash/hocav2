import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MANAGER_PASSWORD } from '../config';
import { C } from '../theme';

interface Props {
  visible: boolean;
  onUnlock: () => void;
  onCancel: () => void;
}

export default function PasswordGate({ visible, onUnlock, onCancel }: Props) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState(false);

  const check = () => {
    if (pw === MANAGER_PASSWORD) {
      setPw('');
      setErr(false);
      onUnlock();
    } else {
      setErr(true);
      setPw('');
    }
  };
  const cancel = () => {
    setPw('');
    setErr(false);
    onCancel();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={cancel}>
      <View style={s.backdrop}>
        <View style={s.card}>
          <View style={s.lock}>
            <Text style={{ fontSize: 24 }}>🔒</Text>
          </View>
          <Text style={s.h1}>Khu vực Quản Lý</Text>
          <Text style={s.sub}>Nhập mật khẩu để xem bản đồ giám sát nhân viên.</Text>
          <TextInput
            style={s.input}
            value={pw}
            onChangeText={setPw}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Mật khẩu"
            placeholderTextColor={C.slate400}
            onSubmitEditing={check}
          />
          {err && <Text style={s.err}>Sai mật khẩu, vui lòng thử lại.</Text>}
          <Pressable style={s.primary} onPress={check}>
            <Text style={s.primaryText}>Mở khóa</Text>
          </Pressable>
          <Pressable style={s.secondary} onPress={cancel}>
            <Text style={s.secondaryText}>✓ Tôi là nhân viên, vào điểm danh</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,.92)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: C.white, borderRadius: 24, padding: 24, width: '100%', maxWidth: 380, alignSelf: 'center' },
  lock: { width: 56, height: 56, borderRadius: 16, backgroundColor: C.slate900, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  h1: { fontSize: 20, fontWeight: '800', color: C.slate900 },
  sub: { fontSize: 12, color: C.slate500, marginTop: 4, marginBottom: 16 },
  input: { backgroundColor: C.slate50, borderWidth: 1, borderColor: C.slate200, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, fontWeight: '600', color: C.slate900 },
  err: { fontSize: 12, fontWeight: '600', color: C.roseDark, marginTop: 8 },
  primary: { backgroundColor: C.purple, paddingVertical: 14, borderRadius: 16, alignItems: 'center', marginTop: 16 },
  primaryText: { color: C.white, fontWeight: '700', fontSize: 14 },
  secondary: { backgroundColor: C.slate100, paddingVertical: 12, borderRadius: 16, alignItems: 'center', marginTop: 10 },
  secondaryText: { color: C.slate700, fontWeight: '600', fontSize: 13 },
});
