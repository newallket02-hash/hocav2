# Điểm Danh Thảo Điền (React Native + Expo)

Bản app di động của https://diem-danh-thao-dien-tructl-8865.vercel.app/ — cùng Firebase project, cùng dữ liệu `staff`, nên app mới và bản web dùng chung danh sách nhân viên.

## Chức năng
- **Nhân viên:** nhập tên + chọn biểu tượng → bắt đầu ca → chia sẻ GPS (mỗi ≥20s) → kết thúc ca. Khôi phục ca đang dở khi mở lại app.
- **Quản lý** (có mật khẩu): bản đồ + danh sách theo thời gian thực, đếm trong/ngoài vùng, mất tín hiệu (>150s), hết ca; chỉnh bán kính 50–1500 m; thêm NV mẫu; xóa dữ liệu.

## Chạy thử
```bash
cd diem-danh
npm install
cp .env.example .env     # đặt mật khẩu quản lý
npx expo start
```
- Nhấn `w`: chạy trên Chrome (bản đồ web dùng Leaflet trong iframe).
- Quét mã QR bằng **Expo Go** trên iPhone/Android để test GPS và bản đồ thật (`--tunnel` nếu khác mạng Wi-Fi).

## Cấu trúc
```
App.tsx                  điều hướng 3 màn + cổng mật khẩu, lưu phiên
src/config.ts            tâm điểm, hằng số, cấu hình Firebase, mật khẩu quản lý
src/firebase.ts          Auth ẩn danh + Firestore
src/hooks/useStaff.ts    đọc/ghi danh sách nhân viên (realtime)
src/hooks/useShift.ts    quyền vị trí, watchPosition, giữ sáng màn hình, ghi vị trí
src/screens/*            Login, Work, Manager, PasswordGate
src/components/AppMap*   react-native-maps (native) / Leaflet (web)
```

## Phát hành iOS
```bash
npm i -g eas-cli && eas login
eas build --platform ios --profile production
eas submit --platform ios
```
Trước khi chạy, đổi `ios.bundleIdentifier` / `android.package` trong `app.json` thành mã của bạn. Xem `../HUONG_DAN_LEN_APP_STORE.md`.

## Giới hạn hiện tại (cần biết)
- Chỉ lấy vị trí khi **đang mở app** (foreground). Ở nền/khóa máy sẽ ngừng cập nhật — khác bản Capacitor cũ có GPS nền. GPS nền cần development build + giải trình với Apple.
- **Mật khẩu quản lý nằm trong gói app** (như bản web). Hãy chuyển sang xác thực thật + siết Firestore Rules trước khi phát hành công khai.
- Firestore Rules hiện cho phép mọi người dùng ẩn danh đọc/ghi `staff`; nên giới hạn.
- Chưa có chính sách quyền riêng tư và icon/splash riêng (đang dùng mẫu của Expo) — cần cho App Store.
