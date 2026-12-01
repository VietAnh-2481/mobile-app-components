import Constants from 'expo-constants';

const API_PORT = 4000;

/**
 * Địa chỉ back end:
 * 1. EXPO_PUBLIC_API_URL nếu có đặt (vd: http://192.168.1.10:4000)
 * 2. Tự suy ra từ máy đang chạy Expo (cùng IP với Metro, cổng 4000)
 *    → điện thoại cùng Wi-Fi gọi được server mà không cần cấu hình
 * 3. localhost (simulator / web)
 */
const resolveBaseUrl = () => {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');

  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.expoGoConfig?.debuggerHost ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost;
  const host = hostUri ? hostUri.split(':')[0] : null;
  // Chế độ tunnel (*.exp.direct) không tới được máy tính → dùng localhost
  if (host && !host.includes('exp.direct')) return `http://${host}:${API_PORT}`;
  return `http://localhost:${API_PORT}`;
};

export const API_URL = resolveBaseUrl();

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
    this.isNetwork = status === 0;
  }
}

let authToken = null;
export const setAuthToken = (token) => {
  authToken = token;
};

const request = async (method, path, body, { timeout = 8000 } = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
    return data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(`Cannot reach the server at ${API_URL}. Is the backend running?`, 0);
  } finally {
    clearTimeout(timer);
  }
};

export const api = {
  health: () => request('GET', '/health', null, { timeout: 3000 }),

  login: (email, password) => request('POST', '/auth/login', { email, password }),
  register: (name, email, password) => request('POST', '/auth/register', { name, email, password }),
  forgot: (email) => request('POST', '/auth/forgot', { email }),
  resend: (email, purpose) => request('POST', '/auth/resend', { email, purpose }),
  verify: (email, code, purpose, newPassword) =>
    request('POST', '/auth/verify', { email, code, purpose, newPassword }),

  events: () => request('GET', '/events'),

  saved: () => request('GET', '/saved'),
  toggleSaved: (eventId) => request('POST', `/saved/${eventId}`),

  bookings: () => request('GET', '/bookings'),
  book: (eventId, quantity, typeId) => request('POST', '/bookings', { eventId, quantity, typeId }),

  notifications: () => request('GET', '/notifications'),
  markRead: (id) => request('POST', '/notifications/read', id ? { id } : {}),
};
