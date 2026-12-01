// Metro chỉ bundle code app; bỏ qua node_modules và dữ liệu runtime của back end
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Khớp mọi file bên trong `dir`, chấp nhận cả "/" lẫn "\" làm dấu phân cách
const insideDir = (dir) => {
  const parts = path.resolve(dir).split(/[\\/]+/).map(escapeRegex);
  return new RegExp(`^${parts.join('[\\\\/]')}[\\\\/].*$`, 'i');
};

config.resolver.blockList = [
  insideDir(path.join(__dirname, 'backend', 'node_modules')),
  insideDir(path.join(__dirname, 'backend', 'data')),
];

module.exports = config;
