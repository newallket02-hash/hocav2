import { useCallback, useEffect, useRef, useState } from 'react';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { COLLECTION } from '../config';
import type { StaffRecord } from '../types';

export interface Conn {
  ok: boolean;
  msg: string;
}

/** Đăng nhập ẩn danh + lắng nghe danh sách nhân viên theo thời gian thực. */
export function useStaff() {
  const [recs, setRecs] = useState<Record<string, StaffRecord>>({});
  const [conn, setConn] = useState<Conn>({ ok: false, msg: 'Đang kết nối máy chủ...' });
  const ready = useRef(false);
  const recsRef = useRef(recs);
  recsRef.current = recs;

  useEffect(() => {
    let unsub: (() => void) | undefined;
    signInAnonymously(auth).catch((e) =>
      setConn({
        ok: false,
        msg: `Lỗi đăng nhập Firebase: ${e.code || e.message} (hãy bật Anonymous Auth)`,
      }),
    );
    const offAuth = onAuthStateChanged(auth, (user) => {
      if (!user) return;
      ready.current = true;
      setConn({ ok: true, msg: 'Đã kết nối máy chủ (thời gian thực)' });
      unsub?.();
      unsub = onSnapshot(
        collection(db, COLLECTION),
        (snap) => {
          const next: Record<string, StaffRecord> = {};
          snap.forEach((d) => (next[d.id] = { ...(d.data() as StaffRecord), id: d.id }));
          setRecs(next);
        },
        (e) =>
          setConn({
            ok: false,
            msg: `Lỗi đọc dữ liệu: ${e.code || e.message} (kiểm tra Firestore rules)`,
          }),
      );
    });
    return () => {
      offAuth();
      unsub?.();
    };
  }, []);

  /** Ghi (merge) một bản ghi nhân viên. Trả về false nếu chưa kết nối/ghi lỗi. */
  const patch = useCallback(async (id: string, obj: Partial<StaffRecord>): Promise<boolean> => {
    if (!ready.current) return false;
    const data: Record<string, unknown> = { id, updated: Date.now() };
    Object.entries(obj).forEach(([k, v]) => {
      if (v !== undefined) data[k] = v;
    });
    setRecs((r) => ({ ...r, [id]: { ...r[id], ...(data as unknown as StaffRecord) } }));
    try {
      await setDoc(doc(db, COLLECTION, id), data, { merge: true });
      return true;
    } catch {
      return false;
    }
  }, []);

  const clearAll = useCallback(async () => {
    await Promise.all(
      Object.keys(recsRef.current).map((id) => deleteDoc(doc(db, COLLECTION, id)).catch(() => {})),
    );
    setRecs({});
  }, []);

  return { recs, conn, patch, clearAll };
}
