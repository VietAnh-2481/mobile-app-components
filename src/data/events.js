// Ảnh sự kiện nằm trong app; back end chỉ trả về imageKey
// Dữ liệu dự phòng (offline) dùng chung file seed với back end → chỉ 1 nguồn dữ liệu
import { EVENTS as SEED_EVENTS } from '../../backend/src/seed';

const IMAGES = {
  concert: require('../../img/events/concert.jpg'),
  festival: require('../../img/events/festival.jpg'),
  watercolor: require('../../img/events/watercolor.jpg'),
  talk: require('../../img/events/talk.jpg'),
  streetfood: require('../../img/events/streetfood.jpg'),
  run: require('../../img/events/run.jpg'),
  brushes: require('../../img/events/brushes.jpg'),
  dance: require('../../img/events/dance.jpg'),
  cycling: require('../../img/events/cycling.jpg'),
  party: require('../../img/events/party.jpg'),
};

/** Gắn ảnh local vào event lấy từ API */
export const withImage = (event) =>
  event ? { ...event, image: IMAGES[event.imageKey] || IMAGES.party } : event;

export const LOCAL_EVENTS = SEED_EVENTS.map(withImage);

// Trung tâm TP.HCM — vùng hiển thị mặc định của bản đồ
export const CITY_REGION = {
  latitude: 10.7769,
  longitude: 106.7009,
  latitudeDelta: 0.12,
  longitudeDelta: 0.12,
};

// '180.000đ' -> 180000, 'Free' -> 0
export const parsePrice = (price) => {
  if (!price || /free/i.test(price)) return 0;
  return Number(String(price).replace(/[^0-9]/g, '')) || 0;
};

// 180000 -> '180.000đ', 0 -> 'Free'
export const formatPrice = (value) => {
  if (!value) return 'Free';
  return `${String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;
};
