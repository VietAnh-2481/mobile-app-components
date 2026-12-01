const express = require('express');
const os = require('os');
const db = require('./db');
const { hashPassword, verifyPassword, signToken, verifyToken, randomCode, ticketCode } = require('./security');

const PORT = Number(process.env.PORT) || 4000;
const SERVICE_FEE = 0.03;
const TICKET_TYPES = {
  standard: { id: 'standard', label: 'Standard', multiplier: 1 },
  vip: { id: 'vip', label: 'VIP', multiplier: 1.8 },
};

const app = express();
app.use(express.json({ limit: '100kb' }));

// CORS cho Expo web / công cụ test
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Log ngắn gọn mỗi request
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - start}ms)`));
  next();
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fail = (res, status, message) => res.status(status).json({ error: message });
const isEmail = (v) => /^\S+@\S+\.\S+$/.test(String(v || ''));
const normEmail = (v) => String(v || '').trim().toLowerCase();
const parsePrice = (price) => (!price || /free/i.test(price) ? 0 : Number(String(price).replace(/[^0-9]/g, '')) || 0);
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt });

const issueSession = (user) => ({ token: signToken({ sub: user.id, email: user.email }), user: publicUser(user) });

const createCode = (email, purpose) => {
  const data = db.load();
  data.codes = data.codes.filter((c) => !(c.email === email && c.purpose === purpose));
  const code = randomCode();
  data.codes.push({ email, purpose, code, expiresAt: Date.now() + 10 * 60 * 1000 });
  db.save();
  console.log(`[OTP] ${purpose} code for ${email}: ${code}`);
  return code;
};

const pushNotification = (userId, { title, body, eventId = null }) => {
  const data = db.load();
  const n = { id: db.newId('nt'), userId, title, body, eventId, read: false, createdAt: new Date().toISOString() };
  data.notifications.unshift(n);
  return n;
};

// Middleware bắt buộc đăng nhập
const requireAuth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const payload = verifyToken(token);
  if (!payload) return fail(res, 401, 'Please log in again.');
  const user = db.load().users.find((u) => u.id === payload.sub);
  if (!user) return fail(res, 401, 'Account not found.');
  req.user = user;
  next();
};

// ─── Health ──────────────────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  const data = db.load();
  res.json({ ok: true, name: 'evently-api', events: data.events.length, users: data.users.length, time: new Date().toISOString() });
});

// ─── Auth ────────────────────────────────────────────────────────────────────

app.post('/api/auth/register', (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = normEmail(req.body.email);
  const password = String(req.body.password || '');
  if (name.length < 2) return fail(res, 400, 'Please enter your full name.');
  if (!isEmail(email)) return fail(res, 400, 'Please enter a valid email.');
  if (password.length < 6) return fail(res, 400, 'Password must be at least 6 characters.');

  const data = db.load();
  if (data.users.some((u) => u.email === email)) return fail(res, 409, 'This email is already registered.');

  const user = { id: db.newId('usr'), name, email, passwordHash: hashPassword(password), verified: false, createdAt: new Date().toISOString() };
  data.users.push(user);
  data.notifications.unshift(...db.welcomeNotificationsFor(user.id));
  db.save();

  const devCode = createCode(email, 'verify');
  res.status(201).json({ ...issueSession(user), verificationRequired: true, devCode });
});

app.post('/api/auth/login', (req, res) => {
  const email = normEmail(req.body.email);
  const password = String(req.body.password || '');
  if (!email || !password) return fail(res, 400, 'Email and password are required.');
  const user = db.load().users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) return fail(res, 401, 'Wrong email or password.');
  res.json(issueSession(user));
});

app.post('/api/auth/forgot', (req, res) => {
  const email = normEmail(req.body.email);
  if (!isEmail(email)) return fail(res, 400, 'Please enter a valid email.');
  const user = db.load().users.find((u) => u.email === email);
  if (!user) return fail(res, 404, 'No account uses this email.');
  const devCode = createCode(email, 'reset');
  // Chưa tích hợp gửi email thật: trả mã về để demo (devCode)
  res.json({ ok: true, devCode });
});

app.post('/api/auth/resend', (req, res) => {
  const email = normEmail(req.body.email);
  const purpose = req.body.purpose === 'reset' ? 'reset' : 'verify';
  if (!db.load().users.some((u) => u.email === email)) return fail(res, 404, 'No account uses this email.');
  res.json({ ok: true, devCode: createCode(email, purpose) });
});

app.post('/api/auth/verify', (req, res) => {
  const email = normEmail(req.body.email);
  const code = String(req.body.code || '');
  const purpose = req.body.purpose === 'reset' ? 'reset' : 'verify';
  const data = db.load();
  const entry = data.codes.find((c) => c.email === email && c.purpose === purpose);
  if (!entry) return fail(res, 400, 'Please request a new code.');
  if (entry.expiresAt < Date.now()) return fail(res, 400, 'This code has expired.');
  if (entry.code !== code) return fail(res, 400, 'Incorrect code. Try again.');

  data.codes = data.codes.filter((c) => c !== entry);
  const user = data.users.find((u) => u.email === email);
  if (!user) return fail(res, 404, 'Account not found.');

  if (purpose === 'verify') {
    user.verified = true;
    db.save();
    return res.json({ ok: true, ...issueSession(user) });
  }

  // Đặt lại mật khẩu (nếu app gửi kèm mật khẩu mới)
  if (req.body.newPassword) {
    if (String(req.body.newPassword).length < 6) return fail(res, 400, 'Password must be at least 6 characters.');
    user.passwordHash = hashPassword(String(req.body.newPassword));
  }
  db.save();
  res.json({ ok: true, ...issueSession(user) });
});

app.get('/api/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

// ─── Events ──────────────────────────────────────────────────────────────────

app.get('/api/events', (req, res) => {
  const { category, q, section } = req.query;
  let list = db.load().events;
  if (category && category !== 'all') list = list.filter((e) => e.categoryId === category);
  if (section) list = list.filter((e) => e.section === section);
  if (q) {
    const term = String(q).toLowerCase();
    list = list.filter((e) => `${e.title} ${e.location} ${e.tag}`.toLowerCase().includes(term));
  }
  res.json({ events: list });
});

app.get('/api/events/:id', (req, res) => {
  const event = db.load().events.find((e) => e.id === req.params.id);
  if (!event) return fail(res, 404, 'Event not found.');
  res.json({ event });
});

// ─── Saved events ────────────────────────────────────────────────────────────

app.get('/api/saved', requireAuth, (req, res) => {
  const ids = db.load().saved.filter((s) => s.userId === req.user.id).map((s) => s.eventId);
  res.json({ eventIds: ids });
});

app.post('/api/saved/:eventId', requireAuth, (req, res) => {
  const data = db.load();
  const { eventId } = req.params;
  if (!data.events.some((e) => e.id === eventId)) return fail(res, 404, 'Event not found.');
  const exists = data.saved.find((s) => s.userId === req.user.id && s.eventId === eventId);
  if (exists) data.saved = data.saved.filter((s) => s !== exists);
  else data.saved.unshift({ userId: req.user.id, eventId, createdAt: new Date().toISOString() });
  db.save();
  res.json({ saved: !exists, eventIds: data.saved.filter((s) => s.userId === req.user.id).map((s) => s.eventId) });
});

// ─── Bookings ────────────────────────────────────────────────────────────────

app.get('/api/bookings', requireAuth, (req, res) => {
  const data = db.load();
  const bookings = data.bookings
    .filter((b) => b.userId === req.user.id)
    .map((b) => ({ ...b, event: data.events.find((e) => e.id === b.eventId) }));
  res.json({ bookings });
});

app.post('/api/bookings', requireAuth, (req, res) => {
  const data = db.load();
  const event = data.events.find((e) => e.id === req.body.eventId);
  if (!event) return fail(res, 404, 'Event not found.');
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return fail(res, 400, 'Quantity must be between 1 and 10.');
  const type = TICKET_TYPES[req.body.typeId] || TICKET_TYPES.standard;

  // Giá luôn được tính lại ở server, không tin giá client gửi lên
  const unitPrice = parsePrice(event.price) * type.multiplier;
  const subtotal = unitPrice * quantity;
  const fee = Math.round(subtotal * SERVICE_FEE);
  const booking = {
    id: db.newId('bk'),
    userId: req.user.id,
    eventId: event.id,
    code: ticketCode(),
    quantity,
    type,
    unitPrice,
    fee,
    total: subtotal + fee,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };
  data.bookings.unshift(booking);
  event.joinedCount += quantity;
  pushNotification(req.user.id, {
    title: 'Booking confirmed',
    body: `${quantity} × ${type.label} for ${event.title}. Code ${booking.code}.`,
    eventId: event.id,
  });
  db.save();
  res.status(201).json({ booking: { ...booking, event } });
});

// ─── Notifications ───────────────────────────────────────────────────────────

app.get('/api/notifications', requireAuth, (req, res) => {
  const list = db.load().notifications.filter((n) => n.userId === req.user.id);
  res.json({ notifications: list, unread: list.filter((n) => !n.read).length });
});

app.post('/api/notifications/read', requireAuth, (req, res) => {
  const data = db.load();
  const { id } = req.body || {};
  data.notifications.forEach((n) => {
    if (n.userId === req.user.id && (!id || n.id === id)) n.read = true;
  });
  db.save();
  res.json({ ok: true });
});

// ─── 404 & lỗi ───────────────────────────────────────────────────────────────

app.use('/api', (req, res) => fail(res, 404, `No route ${req.method} ${req.originalUrl}`));
app.use((err, req, res, next) => {
  console.error(err);
  fail(res, 500, 'Something went wrong on the server.');
});

const lanAddresses = () =>
  Object.values(os.networkInterfaces())
    .flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);

// Cổng bị chiếm: kiểm tra xem có phải Evently API đang chạy sẵn không, rồi báo rõ ràng
const handlePortInUse = async () => {
  let ours = false;
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/api/health`, { signal: AbortSignal.timeout(1500) });
    const data = await res.json();
    ours = data && data.name === 'evently-api';
  } catch {
    ours = false;
  }

  if (ours) {
    console.log(`\nEvently API is already running on port ${PORT} (started in another terminal).`);
    console.log('Nothing to do — the app can use it. Close the other terminal first if you want to restart it.\n');
    process.exit(0);
  }

  console.error(`\nPort ${PORT} is used by another program.`);
  console.error('Fix it with one of these:');
  console.error(`  1. Find and stop it (PowerShell):  Get-NetTCPConnection -LocalPort ${PORT} | Select OwningProcess`);
  console.error('                                     Stop-Process -Id <OwningProcess>');
  console.error('  2. Or use another port:            $env:PORT=4001; npm run server');
  console.error('     and start the app with:         $env:EXPO_PUBLIC_API_URL="http://<your-PC-IP>:4001"; npx expo start\n');
  process.exit(1);
};

if (require.main === module) {
  db.load();
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`\nEvently API running on port ${PORT}`);
    console.log(`  Local:   http://localhost:${PORT}/api/health`);
    lanAddresses().forEach((ip) => console.log(`  Network: http://${ip}:${PORT}/api/health`));
    console.log(`  Data:    ${db.DB_PATH}`);
    console.log('  Demo login: vietanh2481@gmail.com / 123456\n');
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') return handlePortInUse();
    throw err;
  });
}

module.exports = app;
