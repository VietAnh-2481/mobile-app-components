// Xoá dữ liệu và tạo lại database từ seed: npm run reset
const db = require('./db');

db.reset();
console.log(`Database reset: ${db.DB_PATH}`);
