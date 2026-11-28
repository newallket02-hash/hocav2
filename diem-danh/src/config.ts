// Tâm điểm danh (Thảo Điền, TP.HCM) và các hằng số của app.
export const CENTER = { latitude: 10.804665, longitude: 106.74592 };
export const HCM_POINTS = [
  { latitude: 10.35, longitude: 106.35 },
  { latitude: 11.2, longitude: 107.05 },
];

export const COLLECTION = 'staff';
export const STALE_MS = 150_000; // quá 150s không cập nhật => "mất tín hiệu"
export const WRITE_MS = 20_000; // tối thiểu 20s giữa 2 lần ghi vị trí
export const DEFAULT_RADIUS = 300;

export const AVATARS = ['🧑‍💼', '👩‍💼', '🛵', '👷', '🐧'];

// Cấu hình Firebase web (là cấu hình công khai, bảo mật nằm ở Firestore Rules).
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAbxNmZbtteMgWne7ABQ6NiBCvEHzDmskg',
  authDomain: 'vi-tri-nhan-vien.firebaseapp.com',
  projectId: 'vi-tri-nhan-vien',
  storageBucket: 'vi-tri-nhan-vien.firebasestorage.app',
  messagingSenderId: '934265799863',
  appId: '1:934265799863:web:7c9734ad26e5552deb7932',
};

// CẢNH BÁO: biến EXPO_PUBLIC_* vẫn nằm trong gói app, ai giải nén đều đọc được.
// Đây chỉ là rào chắn tạm giống bản web; trước khi phát hành hãy chuyển sang
// xác thực thật (Firebase Auth + custom claims / Cloud Function).
export const MANAGER_PASSWORD = process.env.EXPO_PUBLIC_MANAGER_PASSWORD ?? '123@';
