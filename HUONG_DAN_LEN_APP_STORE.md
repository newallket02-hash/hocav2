# Hướng dẫn đưa app "Điểm Danh & Giám Sát Khu Vực – Thảo Điền" lên App Store

Quy trình 6 bước (theo video) áp dụng cho app hiện tại:
https://diem-danh-thao-dien-tructl-8865.vercel.app/

## 0. App hiện tại là gì (để chuyển sang di động cho đúng)

Bản web hiện có (1 file HTML ~32 KB, Tailwind + Leaflet + Firebase, không có bước build):

| Thành phần | Hiện tại (web) | Khi chuyển sang React Native/Expo |
|---|---|---|
| Màn hình | 4 màn: cổng mật khẩu quản lý, đăng nhập nhân viên (tên + biểu tượng), màn làm việc, bản đồ quản lý | Giữ nguyên 4 màn, viết lại bằng React Native |
| Bản đồ | Leaflet + OpenStreetMap | `react-native-maps` (native) – web cần thay thế riêng (xem mục 3) |
| Vị trí | `navigator.geolocation.watchPosition` | `expo-location` |
| Dữ liệu | Firebase | Giữ Firebase, dùng `firebase` JS SDK |
| Lưu cục bộ | `localStorage` | `@react-native-async-storage/async-storage` |
| Giao diện | Tailwind | `nativewind` hoặc `StyleSheet` |

Hai điểm cần xử lý **trước** khi nộp Apple (xem mục 5):
1. App theo dõi vị trí nhân viên → bị soi kỹ về quyền riêng tư (Guideline 5.1).
2. Mật khẩu quản lý đang kiểm tra ngay trong mã phía client → ai mở nguồn cũng thấy. Nên chuyển sang xác thực thật (Firebase Auth hoặc Cloud Function) trước khi phát hành.

---

## Bước 1 – Cài môi trường

Cần: Node.js 20+, Git, tài khoản [expo.dev](https://expo.dev) (miễn phí), iPhone cài **Expo Go**.

```bash
node -v                      # >= 20
npx create-expo-app@latest diem-danh --template blank-typescript
cd diem-danh
npx expo install expo-location react-native-maps @react-native-async-storage/async-storage
npx expo install react-native-web react-dom @expo/metro-runtime   # để chạy trên Chrome
npm install firebase
```

Có thể ra lệnh cho Claude: *"Cài React Native + Expo và các thư viện vị trí, bản đồ, Firebase vào thư mục diem-danh."*

## Bước 2 – Dựng bản MVP rồi thêm dần

**MVP (làm trước, chỉ chừng này):**
- Nhập tên nhân viên + chọn biểu tượng → nút "Vào ca".
- Xin quyền vị trí, lấy tọa độ hiện tại, ghi lên Firebase.
- Màn quản lý: bản đồ + danh sách nhân viên đang trong ca.

**Thêm sau (từng cái một, test từng cái):**
- Mật khẩu/đăng nhập quản lý đúng nghĩa.
- Theo dõi vị trí liên tục (`watchPositionAsync`), tiết kiệm pin.
- Kiểm tra có đang ở trong khu vực Thảo Điền (geofence đơn giản bằng khoảng cách).
- Trạng thái online/offline, giờ vào – giờ ra, lịch sử ca.
- Chi tiết giữ chân người dùng: rung nhẹ khi điểm danh thành công, thông báo nhắc vào ca, chế độ tối.

Prompt mẫu cho Claude: *"Chuyển file index.html này sang Expo, chỉ làm màn đăng nhập nhân viên + điểm danh gửi vị trí lên Firebase trước."*

## Bước 3 – Kiểm thử

```bash
npx expo start
```
- Nhấn `w` → chạy trên Chrome (kiểm tra giao diện, luồng màn hình, Firebase).
  Lưu ý: `react-native-maps` **không chạy trên web** → làm một component bản đồ riêng cho web (ví dụ Leaflet) hoặc chỉ test bản đồ trên điện thoại.
- Quét mã QR bằng Expo Go (iPhone: app Camera; Android: trong Expo Go) → test GPS, quyền vị trí, bản đồ thật.
- Điện thoại và máy tính phải cùng Wi-Fi; nếu không được: `npx expo start --tunnel`.

Checklist test trên máy thật:
- [ ] Từ chối quyền vị trí → app không crash, có thông báo dễ hiểu.
- [ ] Tắt mạng → hiển thị trạng thái offline.
- [ ] Xoay màn hình, tai thỏ, bàn phím che ô nhập.
- [ ] Hai điện thoại: một nhân viên, một quản lý → thấy nhau cập nhật.

> Giới hạn của Expo Go: bị giới hạn module native. Theo dõi vị trí **khi app ở nền** cần *development build* (`eas build --profile development`), không chạy được trong Expo Go.

## Bước 4 – Hồ sơ App Store (Claude soạn giúp)

### 4.1 Điều kiện bắt buộc
- Tài khoản **Apple Developer Program** (99 USD/năm): developer.apple.com/programs
- Mã định danh app, ví dụ `com.tencongty.diemdanh` (đặt trong `app.json`).

### 4.2 Cấu hình `app.json`
```json
{
  "expo": {
    "name": "Điểm Danh Thảo Điền",
    "slug": "diem-danh",
    "version": "1.0.0",
    "icon": "./assets/icon.png",
    "ios": {
      "bundleIdentifier": "com.tencongty.diemdanh",
      "buildNumber": "1",
      "supportsTablet": false,
      "infoPlist": {
        "NSLocationWhenInUseUsageDescription": "Ứng dụng dùng vị trí của bạn để xác nhận bạn đang có mặt tại khu vực làm việc Thảo Điền trong ca làm."
      }
    }
  }
}
```
Nếu thật sự cần định vị khi app ở nền, phải thêm `UIBackgroundModes: ["location"]` và `NSLocationAlwaysAndWhenInUseUsageDescription` – Apple sẽ yêu cầu giải trình, nên **khuyến nghị chỉ dùng "khi đang dùng app"** cho phiên bản đầu.

### 4.3 Chứng chỉ (certificates)
Không cần tự tạo bằng Xcode/Keychain: EAS tự sinh và quản lý Distribution Certificate + Provisioning Profile.
```bash
npm install -g eas-cli
eas login
eas build:configure
eas credentials        # xem/quản lý chứng chỉ
```
Khi chạy `eas build` lần đầu, đăng nhập Apple ID của tài khoản Developer và để EAS tự tạo.

### 4.4 Nội dung điền trên App Store Connect (mẫu để Claude viết lại theo ý bạn)
- **Tên (≤ 30 ký tự):** Điểm Danh Thảo Điền
- **Phụ đề (≤ 30 ký tự):** Chấm công & vị trí ca làm
- **Mô tả:** nêu rõ app dành cho ai (nhân viên/quản lý khu vực Thảo Điền), làm được gì (điểm danh, chia sẻ vị trí trong ca, quản lý xem bản đồ), và **nói rõ vị trí chỉ được chia sẻ trong ca làm việc**.
- **Từ khóa (≤ 100 ký tự):** điểm danh,chấm công,nhân viên,vị trí,ca làm,quản lý
- **Danh mục:** Business (hoặc Productivity)
- **URL chính sách quyền riêng tư:** **bắt buộc** (xem mục 5)
- **URL hỗ trợ:** một trang liên hệ/email
- **Ghi chú cho người duyệt (App Review Notes):** cung cấp mật khẩu quản lý/tài khoản demo, giải thích vì sao cần vị trí, hướng dẫn cách test.
- **Độ tuổi, App Privacy (nhãn quyền riêng tư):** khai báo thu thập *Precise Location* và *Name*, liên kết với danh tính người dùng.

## Bước 5 – Ảnh chụp màn hình App Store

- Cần ảnh iPhone cỡ **6.9"** (hiện là 1320 × 2868 px; xác nhận lại kích thước đang yêu cầu trong App Store Connect vì Apple thỉnh thoảng đổi), 3–10 ảnh. iPad chỉ cần nếu bật `supportsTablet`.
- Cách làm: chụp 4 màn hình chính trên simulator/máy thật (đăng nhập, điểm danh, bản đồ quản lý, danh sách nhân viên), rồi nhờ Claude (hoặc skill tạo screenshot trong video) ghép khung điện thoại + tiêu đề lớn, ví dụ:
  1. "Điểm danh trong 1 chạm"
  2. "Chia sẻ vị trí trong ca"
  3. "Quản lý nắm ngay ai đang ở đâu"
  4. "Cập nhật theo thời gian thực"
- Không dùng ảnh/biểu tượng có logo Apple, giá, hoặc cam kết không có thật.

## Bước 6 – Build, nộp duyệt, phát hành

```bash
eas build --platform ios --profile production    # ~15–30 phút trên cloud
eas submit --platform ios                        # đẩy lên App Store Connect / TestFlight
```
1. Tạo app mới trong App Store Connect (cùng bundle ID).
2. Build xuất hiện trong **TestFlight** → cho vài người dùng thử trước (rất nên làm).
3. Điền metadata, ảnh, Privacy, chọn build → **Submit for Review**.
4. Thời gian duyệt thường 1–3 ngày. Nếu bị từ chối, đọc lý do trong Resolution Center, sửa, nộp lại.
5. Được duyệt → chọn phát hành thủ công hoặc tự động → app lên sóng.

---

## Rủi ro bị Apple từ chối – cần xử lý trước khi nộp

| Mục | Vấn đề | Cách xử lý |
|---|---|---|
| 5.1.1 / 5.1.2 Quyền riêng tư | App thu thập vị trí chính xác của nhân viên | Có chính sách quyền riêng tư công khai, nói rõ thu thập gì/để làm gì/giữ bao lâu; màn hình đồng ý rõ ràng trước khi chia sẻ vị trí; có nút dừng chia sẻ |
| 5.1.1(v) Xóa tài khoản | Nếu cho tạo tài khoản | Phải có chức năng xóa tài khoản/dữ liệu trong app |
| 2.1 Hoàn chỉnh | Người duyệt không vào được màn quản lý | Đưa mật khẩu demo vào App Review Notes |
| 4.2 Chức năng tối thiểu | App chỉ bọc lại website sẽ bị từ chối | Viết app native thật bằng React Native (không dùng WebView bọc trang Vercel) |
| 2.5.4 Vị trí nền | Dùng background location mà không cần thiết | Chỉ dùng "khi đang dùng app" ở bản 1.0 |
| Bảo mật | Mật khẩu quản lý nằm ở client | Chuyển sang Firebase Auth / xác thực phía máy chủ; siết Firebase Security Rules |

## Checklist tổng

- [ ] Có tài khoản Apple Developer (99 USD/năm) và tài khoản Expo
- [ ] Cài Node, Expo, tạo dự án, chạy được trên Chrome và Expo Go
- [ ] MVP chạy ổn trên iPhone thật
- [ ] Đã thêm mô tả quyền vị trí tiếng Việt trong `infoPlist`
- [ ] Chuyển mật khẩu quản lý sang xác thực thật; kiểm tra Firebase Rules
- [ ] Có icon 1024×1024 (không trong suốt, không bo góc)
- [ ] Có trang chính sách quyền riêng tư + trang hỗ trợ (URL công khai)
- [ ] Soạn xong tên, phụ đề, mô tả, từ khóa
- [ ] Có 3–10 ảnh chụp màn hình đúng cỡ
- [ ] `eas build` + `eas submit` thành công, test qua TestFlight
- [ ] Điền App Privacy, App Review Notes (kèm tài khoản demo)
- [ ] Submit for Review → theo dõi kết quả → phát hành
