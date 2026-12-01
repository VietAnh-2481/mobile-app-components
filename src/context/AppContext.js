import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setAuthToken, API_URL } from '../api/client';
import { LOCAL_EVENTS, withImage, parsePrice } from '../data/events';

const AppContext = createContext(null);

export const TICKET_TYPES = [
  { id: 'standard', label: 'Standard', note: 'General admission', multiplier: 1 },
  { id: 'vip', label: 'VIP', note: 'Front area + welcome drink', multiplier: 1.8 },
];
export const SERVICE_FEE = 0.03;

const OFFLINE_USER = { id: 'offline', name: 'Việt Anh', email: 'vietanh2481@gmail.com', offline: true };

// Thời gian tương đối + nhóm Today / Earlier cho thông báo từ server
const decorateNotification = (n) => {
  const created = new Date(n.createdAt || Date.now());
  const mins = Math.max(0, Math.round((Date.now() - created.getTime()) / 60000));
  const time =
    mins < 1 ? 'Just now' : mins < 60 ? `${mins}m ago` : mins < 1440 ? `${Math.round(mins / 60)}h ago` : `${Math.round(mins / 1440)}d ago`;
  const group = created.toDateString() === new Date().toDateString() ? 'Today' : 'Earlier';
  return { ...n, time, group };
};

const localCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `EV-${pick(4)}-${pick(2)}`;
};

export const AppProvider = ({ children }) => {
  const [serverOnline, setServerOnline] = useState(null); // null = đang kiểm tra
  const [events, setEvents] = useState(LOCAL_EVENTS);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [savedIds, setSavedIds] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const isOffline = !token;

  // ─── Kết nối server & tải sự kiện ──────────────────────────────────────────
  const refreshEvents = useCallback(async () => {
    try {
      const { events: list } = await api.events();
      setEvents(list.map(withImage));
      setServerOnline(true);
      return true;
    } catch {
      setServerOnline(false);
      return false;
    }
  }, []);

  useEffect(() => {
    refreshEvents();
  }, [refreshEvents]);

  const loadUserData = useCallback(async () => {
    const [s, b, n] = await Promise.all([api.saved(), api.bookings(), api.notifications()]);
    setSavedIds(s.eventIds);
    setTickets(b.bookings.map((bk) => ({ ...bk, event: withImage(bk.event) })));
    setNotifications(n.notifications.map(decorateNotification));
  }, []);

  const startSession = useCallback(
    async (session) => {
      setAuthToken(session.token);
      setToken(session.token);
      setUser(session.user);
      setServerOnline(true);
      await Promise.all([loadUserData().catch(() => {}), refreshEvents()]);
      return session.user;
    },
    [loadUserData, refreshEvents]
  );

  // ─── Auth ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => startSession(await api.login(email.trim(), password)), [startSession]);

  // Đăng ký: chưa đăng nhập ngay, cần xác thực OTP trước
  const register = useCallback(async (name, email, password) => {
    const res = await api.register(name.trim(), email.trim(), password);
    setServerOnline(true);
    return { devCode: res.devCode };
  }, []);

  const requestReset = useCallback(async (email) => {
    const res = await api.forgot(email.trim());
    return { devCode: res.devCode };
  }, []);

  const resendCode = useCallback(async (email, purpose) => {
    const res = await api.resend(email.trim(), purpose);
    return { devCode: res.devCode };
  }, []);

  const verifyCode = useCallback(
    async (email, code, purpose, newPassword) => startSession(await api.verify(email.trim(), code, purpose, newPassword)),
    [startSession]
  );

  // Chạy demo không cần server (dữ liệu chỉ lưu trong máy)
  const continueOffline = useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setUser(OFFLINE_USER);
    setSavedIds(['e2']);
    setTickets([]);
    setNotifications(
      [
        { id: 'off1', title: 'Offline mode', body: 'Start the backend (npm run server) to sync bookings and saved events.', eventId: null, read: false },
        { id: 'off2', title: 'Starts soon', body: 'Saigon Summer Music Night opens doors at 6:30 PM.', eventId: 'e1', read: true },
      ].map((n) => decorateNotification({ ...n, createdAt: new Date().toISOString() }))
    );
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setSavedIds([]);
    setTickets([]);
    setNotifications([]);
  }, []);

  // ─── Saved ─────────────────────────────────────────────────────────────────
  const isSaved = useCallback((id) => savedIds.includes(id), [savedIds]);

  const toggleSaved = useCallback(
    async (id) => {
      if (!id) return;
      const prev = savedIds;
      setSavedIds(prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]); // cập nhật ngay cho mượt
      if (isOffline) return;
      try {
        const res = await api.toggleSaved(id);
        setSavedIds(res.eventIds);
      } catch {
        setSavedIds(prev); // lỗi mạng → hoàn tác
      }
    },
    [savedIds, isOffline]
  );

  // ─── Booking ───────────────────────────────────────────────────────────────
  const bookTicket = useCallback(
    async (event, { quantity = 1, typeId = 'standard' } = {}) => {
      if (!isOffline) {
        const { booking } = await api.book(event.id, quantity, typeId);
        const ticket = { ...booking, event: withImage(booking.event) };
        setTickets((list) => [ticket, ...list]);
        api.notifications().then((n) => setNotifications(n.notifications.map(decorateNotification))).catch(() => {});
        return ticket;
      }
      // Offline: tính giá giống server
      const type = TICKET_TYPES.find((t) => t.id === typeId) || TICKET_TYPES[0];
      const unitPrice = parsePrice(event.price) * type.multiplier;
      const subtotal = unitPrice * quantity;
      const fee = Math.round(subtotal * SERVICE_FEE);
      const ticket = {
        id: `local_${Date.now()}`,
        code: localCode(),
        event,
        quantity,
        type,
        unitPrice,
        fee,
        total: subtotal + fee,
        createdAt: new Date().toISOString(),
      };
      setTickets((list) => [ticket, ...list]);
      setNotifications((list) => [
        decorateNotification({
          id: `nt_${ticket.id}`,
          title: 'Booking confirmed',
          body: `${quantity} × ${type.label} for ${event.title}. Code ${ticket.code}.`,
          eventId: event.id,
          read: false,
          createdAt: ticket.createdAt,
        }),
        ...list,
      ]);
      return ticket;
    },
    [isOffline]
  );

  // ─── Notifications ─────────────────────────────────────────────────────────
  const markRead = useCallback(
    (id) => {
      setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
      if (!isOffline) api.markRead(id).catch(() => {});
    },
    [isOffline]
  );

  const markAllRead = useCallback(() => {
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));
    if (!isOffline) api.markRead().catch(() => {});
  }, [isOffline]);

  const getEventById = useCallback((id) => events.find((e) => e.id === id), [events]);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const value = useMemo(
    () => ({
      apiUrl: API_URL,
      serverOnline,
      isOffline,
      refreshEvents,
      events,
      getEventById,
      user,
      login,
      register,
      requestReset,
      resendCode,
      verifyCode,
      continueOffline,
      logout,
      savedIds,
      isSaved,
      toggleSaved,
      tickets,
      bookTicket,
      notifications,
      unreadCount,
      markRead,
      markAllRead,
    }),
    [
      serverOnline, isOffline, refreshEvents, events, getEventById, user, login, register, requestReset,
      resendCode, verifyCode, continueOffline, logout, savedIds, isSaved, toggleSaved, tickets, bookTicket,
      notifications, unreadCount, markRead, markAllRead,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
};
