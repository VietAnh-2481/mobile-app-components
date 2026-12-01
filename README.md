# Evently - React Native App 📱

Ứng dụng di động **Evently** xây dựng bằng **React Native** & **Expo**: khám phá sự kiện quanh bạn (TP.HCM), xem chi tiết, lưu sự kiện và tìm theo bản đồ. Giao diện theo phong cách tối giản (monochrome + một màu nhấn).

---

## 📌 Tính năng chính

- **Splash & Onboarding**: màn chào và 3 slide giới thiệu có thanh tiến trình.
- **Back end Node.js + Express**: REST API, đăng ký / đăng nhập bằng JWT, mật khẩu băm scrypt, OTP xác thực, lưu sự kiện, đặt vé (giá tính ở server), thông báo. Dữ liệu lưu file JSON.
- **Xác thực thật**: Đăng nhập, Đăng ký (đo độ mạnh mật khẩu), Quên mật khẩu → OTP 4 số → đặt mật khẩu mới.
- **Home**: tìm kiếm, lọc theo danh mục, sự kiện nổi bật, sự kiện quanh bạn.
- **Event Detail**: thông tin sự kiện, người tổ chức, đặt chỗ.
- **Bản đồ thật** (react-native-maps): ghim theo toạ độ TP.HCM, vị trí của bạn (expo-location), sắp xếp theo khoảng cách, zoom, lọc danh mục; nút **Directions** / **Open in Google Maps** mở app Google Maps (hoặc trình duyệt).
- **Chế độ offline**: không có server vẫn chạy được bằng dữ liệu demo.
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
- **react-native-safe-area-context**, **react-native-maps**, **expo-location**, **expo-constants**
- **Node.js + Express** (back end)
- **JavaScript**

---

## 📂 Cấu trúc thư mục

```text
RNComponent/
├── backend/                # Back end Node.js + Express
│   ├── src/server.js       # REST API
│   ├── src/db.js           # Lưu dữ liệu vào backend/data/db.json
│   ├── src/security.js     # Băm mật khẩu (scrypt) + JWT (HS256)
│   ├── src/seed.js         # Dữ liệu khởi tạo (dùng chung với app khi offline)
│   └── test/api.test.js    # Test API (node:test)
├── img/events/             # Ảnh sự kiện (Unsplash, giấy phép miễn phí)
├── src/
│   ├── api/client.js       # Gọi API, tự dò IP máy chạy Expo
│   ├── components/         # Button, Input, Text, TabBar, BackButton, ScreenHeader, FormMessage, SwipeBack, Icons
│   ├── constants/          # appColors.js
│   ├── context/            # AppContext: đăng nhập, sự kiện, vé, đã lưu, thông báo
│   ├── data/events.js      # Ảnh sự kiện, dữ liệu offline, định dạng giá
│   ├── utils/maps.js       # Mở Google Maps, tính khoảng cách
│   └── screens/            # 14 màn hình
├── App.js                  # Điều hướng dạng stack + xử lý nút Back
├── metro.config.js
└── package.json
```

---

## ⚡ Chạy nhanh (chấm bài)

```bash
git clone https://github.com/VietAnh-2481/mobile-app-components.git
cd mobile-app-components
npm install            # cài cả app và back end
```

Mở **2 terminal**:

```bash
# Terminal 1 — back end (cổng 4000)
npm run server

# Terminal 2 — app
npx expo start --clear
```

Quét mã QR bằng **Expo Go** (SDK 58). Điện thoại và máy tính phải **cùng Wi-Fi**: app tự gọi back end theo IP của máy đang chạy Expo, không cần cấu hình. Nếu cần chỉ định thủ công: `EXPO_PUBLIC_API_URL=http://<IP-máy-tính>:4000 npx expo start`.

- **Tài khoản demo:** `vietanh2481@gmail.com` / `123456`
- **Mã OTP:** chưa tích hợp gửi email thật nên mã hiện ngay trên màn xác thực (và in ra terminal của server).
- **Không chạy server?** Màn đăng nhập có nút *Continue offline* để xem app bằng dữ liệu demo.
- Windows: nếu điện thoại không gọi được server, cho phép Node.js qua **Windows Firewall** (mạng Private).

**Luồng demo gợi ý:** Splash → Onboarding → Log in → Home → mở sự kiện → *Open in Google Maps* → Reserve a spot → xem vé (QR) → tab **Map** → *Directions* → tab Events → chuông thông báo → Profile → Log out.

### API

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/api/health` | Kiểm tra server |
| POST | `/api/auth/register` | Đăng ký (trả mã OTP demo) |
| POST | `/api/auth/login` | Đăng nhập → JWT |
| POST | `/api/auth/forgot` | Gửi mã đặt lại mật khẩu |
| POST | `/api/auth/verify` | Xác thực OTP (đăng ký / đặt mật khẩu mới) |
| POST | `/api/auth/resend` | Gửi lại mã |
| GET | `/api/me` 🔒 | Thông tin tài khoản |
| GET | `/api/events?category=&q=` | Danh sách sự kiện |
| GET | `/api/events/:id` | Chi tiết sự kiện |
| GET / POST | `/api/saved`, `/api/saved/:eventId` 🔒 | Danh sách / bật-tắt lưu sự kiện |
| GET / POST | `/api/bookings` 🔒 | Vé đã đặt / đặt vé |
| GET / POST | `/api/notifications`, `/api/notifications/read` 🔒 | Thông báo / đánh dấu đã đọc |

🔒 = cần header `Authorization: Bearer <token>`. Lệnh khác: `npm run server:test` (chạy test API), `npm run server:reset` (xoá dữ liệu, tạo lại từ seed).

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
