// Dữ liệu sự kiện dùng chung cho toàn app (Home, Map, Detail, My Events, Notifications)

export const FEATURED_EVENTS = [
  {
    id: 'e1',
    title: 'Saigon Summer Music Night',
    date: '14 JULY',
    time: '7:00 PM - 11:00 PM',
    location: 'Hoa Binh Theater, District 10',
    joinedCount: 86,
    price: '180.000đ',
    tag: 'Live music',
    categoryId: '2',
    image: require('../../img/events/concert.jpg'),
  },
  {
    id: 'e2',
    title: 'Neon Waves EDM Festival',
    date: '20 JULY',
    time: '8:00 PM - 2:00 AM',
    location: 'SECC, District 7',
    joinedCount: 240,
    price: '450.000đ',
    tag: 'Festival',
    categoryId: '2',
    image: require('../../img/events/festival.jpg'),
  },
  {
    id: 'e3',
    title: 'Weekend Watercolor Workshop',
    date: '22 JULY',
    time: '9:00 AM - 12:00 PM',
    location: 'The Factory, Thao Dien',
    joinedCount: 18,
    price: '250.000đ',
    tag: 'Workshop',
    categoryId: '4',
    image: require('../../img/events/watercolor.jpg'),
  },
];

export const NEARBY_EVENTS = [
  {
    id: 'n1',
    title: 'Product Design Talks #08',
    date: '25 JULY',
    time: '6:30 PM - 9:00 PM',
    location: 'Dreamplex, District 1',
    joinedCount: 64,
    price: 'Free',
    tag: 'Talk',
    categoryId: '4',
    image: require('../../img/events/talk.jpg'),
  },
  {
    id: 'n2',
    title: 'Ben Thanh Street Food Night',
    date: '27 JULY',
    time: '6:00 PM - 11:00 PM',
    location: 'Ben Thanh Market, District 1',
    joinedCount: 150,
    price: 'Free',
    tag: 'Food',
    categoryId: '3',
    image: require('../../img/events/streetfood.jpg'),
  },
  {
    id: 'n3',
    title: 'Sunrise 10K City Run',
    date: '28 JULY',
    time: '5:30 AM - 8:00 AM',
    location: 'Thu Thiem, Thu Duc City',
    joinedCount: 320,
    price: '120.000đ',
    tag: 'Running',
    categoryId: '1',
    image: require('../../img/events/run.jpg'),
  },
];

export const MAP_EVENTS = [
  {
    id: 'sketch_club',
    title: 'Indie Sketch & Paint Club',
    date: '26 JULY',
    time: '2:00 PM - 5:00 PM',
    dateLabel: 'Sat, Jul 26 · 2:00 PM',
    location: 'Saigon Outcast, District 2',
    price: '150.000đ',
    tag: 'Art',
    joinedCount: 24,
    categoryId: '4',
    image: require('../../img/events/brushes.jpg'),
    posX: 0.72,
    posY: 0.44,
  },
  {
    id: 'street_food',
    title: 'Ben Thanh Street Food Night',
    date: '27 JULY',
    time: '6:00 PM - 11:00 PM',
    dateLabel: 'Sun, Jul 27 · 6:00 PM',
    location: 'Ben Thanh Market, District 1',
    price: 'Free',
    tag: 'Food',
    joinedCount: 150,
    categoryId: '3',
    image: require('../../img/events/streetfood.jpg'),
    posX: 0.65,
    posY: 0.25,
  },
  {
    id: 'salsa_night',
    title: 'Salsa Social Night',
    date: '24 JULY',
    time: '8:00 PM - 11:30 PM',
    dateLabel: 'Thu, Jul 24 · 8:00 PM',
    location: 'Saigon Dance Hall, District 3',
    price: '100.000đ',
    tag: 'Music',
    joinedCount: 58,
    categoryId: '2',
    image: require('../../img/events/dance.jpg'),
    posX: 0.24,
    posY: 0.35,
  },
  {
    id: 'city_ride',
    title: 'Sunday Morning City Ride',
    date: '29 JULY',
    time: '6:00 AM - 8:30 AM',
    dateLabel: 'Tue, Jul 29 · 6:00 AM',
    location: 'Sala Park, Thu Duc City',
    price: 'Free',
    tag: 'Sports',
    joinedCount: 95,
    categoryId: '1',
    image: require('../../img/events/cycling.jpg'),
    posX: 0.36,
    posY: 0.54,
  },
];

const unique = (list) => {
  const seen = new Set();
  return list.filter((ev) => (seen.has(ev.id) ? false : seen.add(ev.id)));
};

export const ALL_EVENTS = unique([...FEATURED_EVENTS, ...NEARBY_EVENTS, ...MAP_EVENTS]);

export const getEventById = (id) => ALL_EVENTS.find((ev) => ev.id === id);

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
