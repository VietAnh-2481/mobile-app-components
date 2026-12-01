# Evently - React Native App 📱

Ứng dụng di động **Evently** xây dựng bằng **React Native** & **Expo**: khám phá sự kiện quanh bạn (TP.HCM), xem chi tiết, lưu sự kiện và tìm theo bản đồ. Giao diện theo phong cách tối giản (monochrome + một màu nhấn).

---

## 📌 Tính năng chính

- **Splash & Onboarding**: màn chào và 3 slide giới thiệu có thanh tiến trình.
- **Xác thực**: Đăng nhập, Đăng ký (đo độ mạnh mật khẩu), Quên mật khẩu, Xác thực OTP 4 số.
- **Home**: tìm kiếm, lọc theo danh mục, sự kiện nổi bật, sự kiện quanh bạn.
- **Event Detail**: thông tin sự kiện, người tổ chức, đặt chỗ.
- **Map View**: bản đồ kéo/zoom, ghim sự kiện, lọc danh mục, carousel sự kiện.
- **Profile / Menu**: thông tin người dùng, thống kê vé và sự kiện đã lưu, cài đặt, đăng xuất.
- **Đặt vé**: chọn loại vé (Standard / VIP), số lượng, tính tổng tiền và phí, nhận vé điện tử có mã QR minh hoạ.
- **My Events**: danh sách vé đã đặt và sự kiện đã lưu.
- **Thông báo**: số thông báo chưa đọc trên Home, đánh dấu đã đọc.
- **Lưu sự kiện dùng chung**: lưu ở Home, Map hay Detail đều đồng bộ (React Context).
- **Điều hướng có lịch sử**: nút quay lại, nút Back Android và vuốt mép trái (iOS) đều quay về màn trước.

---

## 🛠️ Công nghệ sử dụng

- **React Native** (v0.88.1)
- **Expo SDK** (v58)
- **React** (v19.3.0)
- **react-native-safe-area-context**
- **JavaScript**

---

## 📂 Cấu trúc thư mục

```text
RNComponent/
├── assets/                 # Icon, splash mặc định của Expo
├── img/
│   ├── events/             # Ảnh sự kiện (Unsplash, giấy phép miễn phí)
│   └── *.png               # Icon giao diện (mail, password, location, calendar,...)
├── src/
│   ├── components/         # Button, Input, Text, Space, TabBar, BackButton, ScreenHeader, SwipeBack, Icons, RealMap
│   ├── constants/          # appColors.js (bảng màu, bo góc)
│   ├── context/            # AppContext: sự kiện đã lưu, vé, thông báo
│   ├── data/               # events.js: dữ liệu sự kiện + hàm định dạng giá
│   └── screens/            # 14 màn hình
├── App.js                  # Điều hướng dạng stack + xử lý nút Back
├── index.js
└── package.json
```

---

## ⚡ Chạy nhanh (chấm bài)

```bash
git clone https://github.com/VietAnh-2481/mobile-app-components.git
cd mobile-app-components
npm install
npx expo start --clear
```

Mở **Expo Go** (tương thích SDK 58) trên điện thoại và quét mã QR hiện trong terminal. Nếu điện thoại không cùng mạng với máy tính, chạy `npx expo start --tunnel`.

**Luồng demo gợi ý:** Splash → Onboarding → Log in → Home → mở một sự kiện → Reserve a spot → chọn vé → xem vé (QR) → tab Events (My Events) → chuông thông báo → Profile → Log out.

---

## 🚀 Cài đặt & Khởi chạy

### 1. Yêu cầu môi trường
- Đã cài đặt [Node.js](https://nodejs.org/) 22.13+ (nhánh 22), 24.3+ (nhánh 24), hoặc 26+. Expo SDK 58 không hỗ trợ các nhánh Node.js lẻ.
- Đã cài đặt ứng dụng **Expo Go tương thích SDK 58** trên điện thoại (Android / iOS) hoặc máy ảo giả lập.
- Có tài khoản **Expo** để đăng nhập khi Expo Go yêu cầu. Đăng ký miễn phí tại [expo.dev/signup](https://expo.dev/signup).

### 2. Cài đặt dependencies
```bash
npm install
```

Trên PowerShell, nếu gặp lỗi `npm.ps1 cannot be loaded`, dùng `npm.cmd` và `npx.cmd` thay cho `npm` và `npx`:

```powershell
npm.cmd install
npm.cmd start -- --clear
```

### 3. Đăng nhập Expo CLI khi Expo Go yêu cầu
```bash
npx expo login
```
> Khi Expo Go yêu cầu đăng nhập (đặc biệt trên thiết bị iOS thật), đăng nhập Expo CLI và Expo Go bằng cùng một tài khoản.

### 4. Khởi chạy ứng dụng
```bash
npx expo start
```
hoặc
```bash
npm start
```

### 5. Tùy chọn chạy trực tiếp:
- **Android**: Nhấn `a` trong terminal hoặc chạy `npm run android`
- **iOS** *(yêu cầu macOS)*: Nhấn `i` trong terminal hoặc chạy `npm run ios`
- **Web**: Nhấn `w` trong terminal hoặc chạy `npm run web`
- **Thiết bị thật**: Quét mã QR trên terminal bằng ứng dụng **Expo Go** (đã đăng nhập cùng tài khoản).

Máy tính và điện thoại cần kết nối cùng mạng Wi-Fi. Nếu kết nối LAN không hoạt động, thử `npx expo start --tunnel`.

### 6. Kiểm tra sau khi nâng SDK

```bash
npx expo install --check
npx expo-doctor
```

Tham khảo [hướng dẫn nâng cấp Expo SDK](https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/) và [thay đổi của SDK 58](https://expo.dev/changelog/sdk-58).
