import { Linking } from 'react-native';

// Định dạng URL chính thức của Google Maps (Maps URLs):
// https://developers.google.com/maps/documentation/urls/get-started
// - Máy có app Google Maps → mở thẳng trong app
// - Chưa cài → mở Google Maps trên trình duyệt

const open = async (url) => {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
};

/** Chỉ đường từ vị trí hiện tại tới sự kiện */
export const openDirections = ({ latitude, longitude }) => {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return Promise.resolve(false);
  return open(
    `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`
  );
};

/** Xem vị trí sự kiện trên Google Maps */
export const openInGoogleMaps = ({ latitude, longitude }) => {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return Promise.resolve(false);
  return open(`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`);
};

/** Khoảng cách (km) giữa 2 toạ độ — công thức haversine */
export const distanceKm = (a, b) => {
  if (!a || !b) return null;
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

export const formatDistance = (km) => {
  if (km == null) return '';
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
};
