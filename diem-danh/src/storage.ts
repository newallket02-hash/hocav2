import AsyncStorage from '@react-native-async-storage/async-storage';

const K = {
  radius: 'td_radius_v2',
  id: 'td_my_id_v2',
  session: 'td_session_v1',
};

export interface Session {
  name: string;
  avatar: string;
  working: boolean;
  start: number | null;
}

async function safeGet(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}
async function safeSet(key: string, value: string) {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {}
}

export async function loadRadius(fallback: number): Promise<number> {
  const v = Number(await safeGet(K.radius));
  return v > 0 ? v : fallback;
}
export const saveRadius = (v: number) => safeSet(K.radius, String(v));

export async function loadMyId(): Promise<string> {
  const existing = await safeGet(K.id);
  if (existing) return existing;
  const id = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await safeSet(K.id, id);
  return id;
}

export async function loadSession(): Promise<Session | null> {
  try {
    return JSON.parse((await safeGet(K.session)) ?? 'null');
  } catch {
    return null;
  }
}
export const saveSession = (s: Session) => safeSet(K.session, JSON.stringify(s));
