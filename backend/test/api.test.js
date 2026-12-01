// Chạy: npm test (trong thư mục backend). Dùng database tạm, không ảnh hưởng data/db.json
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'evently-test-'));
process.env.DB_PATH = path.join(tmpDir, 'db.json');

const app = require('../src/server');

let server;
let base;

const api = async (method, url, { body, token } = {}) => {
  const res = await fetch(base + url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
};

before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('health and events', async () => {
  const h = await api('GET', '/api/health');
  assert.equal(h.status, 200);
  assert.equal(h.data.ok, true);

  const all = await api('GET', '/api/events');
  assert.equal(all.data.events.length, 9);
  assert.ok(all.data.events.every((e) => typeof e.latitude === 'number' && typeof e.longitude === 'number'));

  const music = await api('GET', '/api/events?category=2');
  assert.ok(music.data.events.length > 0);
  assert.ok(music.data.events.every((e) => e.categoryId === '2'));

  const missing = await api('GET', '/api/events/nope');
  assert.equal(missing.status, 404);
});

test('demo login works and wrong password is rejected', async () => {
  const ok = await api('POST', '/api/auth/login', { body: { email: 'VietAnh2481@gmail.com', password: '123456' } });
  assert.equal(ok.status, 200);
  assert.ok(ok.data.token);
  assert.equal(ok.data.user.name, 'Việt Anh');
  assert.equal(ok.data.user.passwordHash, undefined);

  const bad = await api('POST', '/api/auth/login', { body: { email: 'vietanh2481@gmail.com', password: 'wrong' } });
  assert.equal(bad.status, 401);
});

test('protected routes require a valid token', async () => {
  assert.equal((await api('GET', '/api/me')).status, 401);
  assert.equal((await api('GET', '/api/me', { token: 'a.b.c' })).status, 401);
});

test('register → verify → book → saved → notifications', async () => {
  const reg = await api('POST', '/api/auth/register', {
    body: { name: 'Test User', email: 'test@example.com', password: 'secret1' },
  });
  assert.equal(reg.status, 201);
  assert.match(reg.data.devCode, /^\d{4}$/);

  const dup = await api('POST', '/api/auth/register', {
    body: { name: 'Test User', email: 'test@example.com', password: 'secret1' },
  });
  assert.equal(dup.status, 409);

  const wrong = await api('POST', '/api/auth/verify', { body: { email: 'test@example.com', code: 'xxxx' } });
  assert.equal(wrong.status, 400);

  const ver = await api('POST', '/api/auth/verify', { body: { email: 'test@example.com', code: reg.data.devCode } });
  assert.equal(ver.status, 200);
  const token = ver.data.token;

  // Giá do server tính: 180.000đ × 1.8 (VIP) × 2 + 3% phí
  const bk = await api('POST', '/api/bookings', { token, body: { eventId: 'e1', quantity: 2, typeId: 'vip', total: 1 } });
  assert.equal(bk.status, 201);
  assert.equal(bk.data.booking.unitPrice, 324000);
  assert.equal(bk.data.booking.total, 648000 + Math.round(648000 * 0.03));
  assert.match(bk.data.booking.code, /^EV-[A-Z0-9]{4}-[A-Z0-9]{2}$/);

  const badQty = await api('POST', '/api/bookings', { token, body: { eventId: 'e1', quantity: 0 } });
  assert.equal(badQty.status, 400);

  const list = await api('GET', '/api/bookings', { token });
  assert.equal(list.data.bookings.length, 1);
  assert.equal(list.data.bookings[0].event.id, 'e1');

  const s1 = await api('POST', '/api/saved/e3', { token });
  assert.equal(s1.data.saved, true);
  const s2 = await api('POST', '/api/saved/e3', { token });
  assert.equal(s2.data.saved, false);

  const nt = await api('GET', '/api/notifications', { token });
  assert.ok(nt.data.notifications.some((n) => n.title === 'Booking confirmed'));
  assert.ok(nt.data.unread > 0);
  await api('POST', '/api/notifications/read', { token, body: {} });
  const nt2 = await api('GET', '/api/notifications', { token });
  assert.equal(nt2.data.unread, 0);
});

test('forgot password → verify with new password → login', async () => {
  const f = await api('POST', '/api/auth/forgot', { body: { email: 'test@example.com' } });
  assert.equal(f.status, 200);
  const v = await api('POST', '/api/auth/verify', {
    body: { email: 'test@example.com', code: f.data.devCode, purpose: 'reset', newPassword: 'newpass1' },
  });
  assert.equal(v.status, 200);
  const login = await api('POST', '/api/auth/login', { body: { email: 'test@example.com', password: 'newpass1' } });
  assert.equal(login.status, 200);

  const unknown = await api('POST', '/api/auth/forgot', { body: { email: 'nobody@example.com' } });
  assert.equal(unknown.status, 404);
});
