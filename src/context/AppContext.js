import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { parsePrice } from '../data/events';

const AppContext = createContext(null);

export const TICKET_TYPES = [
  { id: 'standard', label: 'Standard', note: 'General admission', multiplier: 1 },
  { id: 'vip', label: 'VIP', note: 'Front area + welcome drink', multiplier: 1.8 },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 'nt1',
    title: 'Starts in 2 hours',
    body: 'Saigon Summer Music Night opens doors at 6:30 PM.',
    time: '2h ago',
    group: 'Today',
    eventId: 'e1',
    read: false,
  },
  {
    id: 'nt2',
    title: 'Price drop',
    body: 'Neon Waves EDM Festival tickets are 15% off this weekend.',
    time: '5h ago',
    group: 'Today',
    eventId: 'e2',
    read: false,
  },
  {
    id: 'nt3',
    title: 'New near you',
    body: 'Ben Thanh Street Food Night was just added in District 1.',
    time: 'Yesterday',
    group: 'Earlier',
    eventId: 'n2',
    read: true,
  },
  {
    id: 'nt4',
    title: 'Welcome to Evently',
    body: 'Save events you like and we will remind you before they start.',
    time: '3 days ago',
    group: 'Earlier',
    eventId: null,
    read: true,
  },
];

// Mã vé ngắn, dễ đọc: EV-7KQ2-91
const makeCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `EV-${pick(4)}-${pick(2)}`;
};

export const AppProvider = ({ children }) => {
  const [savedIds, setSavedIds] = useState(['e2']);
  const [tickets, setTickets] = useState([]);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const isSaved = useCallback((id) => savedIds.includes(id), [savedIds]);

  const toggleSaved = useCallback((id) => {
    if (!id) return;
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }, []);

  const bookTicket = useCallback((event, { quantity = 1, typeId = 'standard' } = {}) => {
    const type = TICKET_TYPES.find((t) => t.id === typeId) || TICKET_TYPES[0];
    const unitPrice = parsePrice(event?.price) * type.multiplier;
    const ticket = {
      id: `tk_${Date.now()}`,
      code: makeCode(),
      event,
      quantity,
      type,
      unitPrice,
      total: unitPrice * quantity,
      createdAt: new Date().toISOString(),
    };
    setTickets((prev) => [ticket, ...prev]);
    setNotifications((prev) => [
      {
        id: `nt_${ticket.id}`,
        title: 'Booking confirmed',
        body: `${quantity} × ${type.label} for ${event?.title}. Code ${ticket.code}.`,
        time: 'Just now',
        group: 'Today',
        eventId: event?.id || null,
        read: false,
      },
      ...prev,
    ]);
    return ticket;
  }, []);

  const markRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const value = useMemo(
    () => ({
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
    [savedIds, isSaved, toggleSaved, tickets, bookTicket, notifications, unreadCount, markRead, markAllRead]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
};
