import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { WRITE_MS } from '../config';
import type { StaffRecord } from '../types';

interface Opts {
  myId: string;
  name: string;
  avatar: string;
  patch: (id: string, obj: Partial<StaffRecord>) => Promise<boolean>;
}

export interface Pos {
  lat: number;
  lng: number;
}

const KEEP_AWAKE_TAG = 'shift';

/** Quản lý ca làm việc: xin quyền vị trí, theo dõi GPS, ghi lên Firestore. */
export function useShift(opts: Opts) {
  const [working, setWorking] = useState(false);
  const [startTs, setStartTs] = useState<number | null>(null);
  const [pos, setPos] = useState<Pos | null>(null);
  const [firstFix, setFirstFix] = useState(0); // tăng mỗi khi có fix đầu tiên của ca
  const sub = useRef<Location.LocationSubscription | null>(null);
  const lastWrite = useRef(0);
  const startRef = useRef<number | null>(null);
  const hadFix = useRef(false);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  const onPos = useCallback((p: Location.LocationObject) => {
    const lat = p.coords.latitude;
    const lng = p.coords.longitude;
    setPos({ lat, lng });
    if (!hadFix.current) {
      hadFix.current = true;
      setFirstFix((n) => n + 1);
    }
    const now = Date.now();
    if (now - lastWrite.current >= WRITE_MS) {
      lastWrite.current = now;
      const o = optsRef.current;
      o.patch(o.myId, {
        name: o.name,
        avatar: o.avatar,
        lat,
        lng,
        status: 'working',
        start: startRef.current ?? undefined,
      });
    }
  }, []);

  const beginWatch = useCallback(async (): Promise<string | null> => {
    if (sub.current) return null;
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) return 'Bạn đã từ chối quyền vị trí. Hãy bật lại trong Cài đặt.';
    try {
      sub.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 0 },
        onPos,
      );
      activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
      return null;
    } catch {
      return 'Không lấy được vị trí GPS.';
    }
  }, [onPos]);

  const stopWatch = useCallback(() => {
    sub.current?.remove();
    sub.current = null;
    deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
  }, []);

  useEffect(() => stopWatch, [stopWatch]);

  /** Bắt đầu ca mới. Trả về thông báo lỗi nếu có. */
  const start = useCallback(async (): Promise<string | null> => {
    const err = await beginWatch();
    if (err) return err;
    const ts = Date.now();
    startRef.current = ts;
    hadFix.current = false;
    lastWrite.current = 0;
    setStartTs(ts);
    setWorking(true);
    const o = optsRef.current;
    o.patch(o.myId, { name: o.name, avatar: o.avatar, status: 'working', start: ts });
    return null;
  }, [beginWatch]);

  /** Tiếp tục ca đã có (khôi phục từ phiên cũ hoặc từ máy chủ). */
  const resume = useCallback(
    async (ts: number): Promise<string | null> => {
      startRef.current = ts;
      hadFix.current = false;
      setStartTs(ts);
      setWorking(true);
      return beginWatch();
    },
    [beginWatch],
  );

  const end = useCallback(() => {
    stopWatch();
    setWorking(false);
    const o = optsRef.current;
    o.patch(o.myId, { status: 'off', end: Date.now() });
  }, [stopWatch]);

  /** Lấy vị trí ngay và ghi lên máy chủ. */
  const refresh = useCallback(async (): Promise<boolean> => {
    try {
      const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      lastWrite.current = 0;
      onPos(p);
      return true;
    } catch {
      return false;
    }
  }, [onPos]);

  return { working, startTs, pos, firstFix, start, resume, end, refresh };
}

export type Shift = ReturnType<typeof useShift>;
