import { useCallback, useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AVATARS, DEFAULT_RADIUS } from './src/config';
import { useShift } from './src/hooks/useShift';
import { useStaff } from './src/hooks/useStaff';
import LoginScreen from './src/screens/LoginScreen';
import ManagerScreen from './src/screens/ManagerScreen';
import PasswordGate from './src/screens/PasswordGate';
import WorkScreen from './src/screens/WorkScreen';
import { loadMyId, loadRadius, loadSession, saveRadius, saveSession } from './src/storage';

type Screen = 'login' | 'work' | 'manager';

export default function App() {
  const { recs, conn, patch, clearAll } = useStaff();
  const [screen, setScreen] = useState<Screen>('login');
  const [gate, setGate] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [booted, setBooted] = useState(false);

  const [myId, setMyId] = useState('');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [radius, setRadius] = useState(DEFAULT_RADIUS);

  const shift = useShift({ myId, name, avatar, patch });

  // Khởi động: nạp id, bán kính, phiên làm việc đang dở (nếu có)
  useEffect(() => {
    (async () => {
      const [id, r, sess] = await Promise.all([loadMyId(), loadRadius(DEFAULT_RADIUS), loadSession()]);
      setMyId(id);
      setRadius(r);
      if (sess?.name) {
        setName(sess.name);
        setAvatar(sess.avatar || AVATARS[0]);
        if (sess.working) {
          setScreen('work');
          const err = await shift.resume(sess.start ?? Date.now());
          if (err) Alert.alert('Vị trí', err);
        } else {
          setGate(true); // giống bản web: chưa có ca thì hỏi mật khẩu quản lý trước
        }
      } else {
        setGate(true);
      }
      setBooted(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lưu phiên mỗi khi trạng thái ca thay đổi
  useEffect(() => {
    if (!booted || !name) return;
    saveSession({ name, avatar, working: shift.working, start: shift.startTs });
  }, [booted, name, avatar, shift.working, shift.startTs]);

  const openManager = useCallback(() => {
    if (unlocked) setScreen('manager');
    else setGate(true);
  }, [unlocked]);

  const enterWork = async () => {
    const n = name.trim();
    if (!n) return Alert.alert('Vui lòng nhập họ tên');
    setName(n);
    setScreen('work');
    // nếu máy chủ còn ca đang chạy của chính mình (cùng tên) thì tiếp tục
    const me = recs[myId];
    if (!shift.working && me?.status === 'working' && me.name === n && me.start) {
      const err = await shift.resume(me.start);
      if (err) Alert.alert('Vị trí', err);
    }
  };

  const changeRadius = (v: number) => {
    setRadius(v);
    saveRadius(v);
  };

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />
      {screen === 'login' && (
        <LoginScreen
          conn={conn}
          name={name}
          onName={setName}
          avatar={avatar}
          onAvatar={setAvatar}
          onContinue={enterWork}
          onManager={openManager}
        />
      )}
      {screen === 'work' && (
        <WorkScreen
          name={name}
          avatar={avatar}
          radius={radius}
          shift={shift}
          onBack={() => setScreen('login')}
          onManager={openManager}
        />
      )}
      {screen === 'manager' && (
        <ManagerScreen
          recs={recs}
          conn={conn}
          radius={radius}
          onRadius={changeRadius}
          patch={patch}
          clearAll={clearAll}
          onClose={() => setScreen(shift.working ? 'work' : 'login')}
        />
      )}
      <PasswordGate
        visible={gate}
        onUnlock={() => {
          setUnlocked(true);
          setGate(false);
          setScreen('manager');
        }}
        onCancel={() => {
          setGate(false);
          setScreen((s) => (s === 'manager' ? 'manager' : s));
        }}
      />
    </View>
  );
}
