// "Database" dạng file JSON: đọc 1 lần khi khởi động, ghi lại sau mỗi thay đổi
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { EVENTS, DEMO_USER, WELCOME_NOTIFICATIONS } = require('./seed');
const { hashPassword } = require('./security');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'db.json');

const newId = (prefix) => `${prefix}_${crypto.randomBytes(6).toString('hex')}`;

const welcomeNotificationsFor = (userId) =>
  WELCOME_NOTIFICATIONS.map((n, i) => ({
    id: newId('nt'),
    userId,
    ...n,
    read: i === WELCOME_NOTIFICATIONS.length - 1,
    createdAt: new Date(Date.now() - i * 3600 * 1000).toISOString(),
  }));

const createSeed = () => {
  const demoId = newId('usr');
  return {
    users: [
      {
        id: demoId,
        name: DEMO_USER.name,
        email: DEMO_USER.email,
        passwordHash: hashPassword(DEMO_USER.password),
        verified: true,
        createdAt: new Date().toISOString(),
      },
    ],
    events: EVENTS,
    saved: [{ userId: demoId, eventId: 'e2', createdAt: new Date().toISOString() }],
    bookings: [],
    notifications: welcomeNotificationsFor(demoId),
    codes: [], // mã OTP: { email, code, purpose, expiresAt }
  };
};

let state = null;

const load = () => {
  if (state) return state;
  if (fs.existsSync(DB_PATH)) {
    state = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } else {
    state = createSeed();
    save();
  }
  return state;
};

const save = () => {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, DB_PATH);
};

const reset = () => {
  state = createSeed();
  save();
  return state;
};

module.exports = { load, save, reset, newId, welcomeNotificationsFor, DB_PATH };
