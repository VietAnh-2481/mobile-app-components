import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { appColors, radius } from '../constants/appColors';
import { CITY_REGION } from '../data/events';
import { openDirections, distanceKm, formatDistance } from '../utils/maps';
import {
  Text,
  TabBar,
  BackButton,
  SearchIcon,
  FilterIcon,
  PlusIcon,
  BookmarkIcon,
  ArrowIcon,
} from '../components';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 64;
const CARD_GAP = 12;

const CATEGORIES = [
  { id: null, title: 'All' },
  { id: '1', title: 'Sports' },
  { id: '2', title: 'Music' },
  { id: '3', title: 'Food' },
  { id: '4', title: 'Art' },
];

// Ghim tuỳ biến: tròn đen, đang chọn thì cam + hiện giá
const EventPin = ({ event, selected }) => (
  <View style={styles.pinWrap}>
    <View style={[styles.pin, selected && styles.pinSelected]}>
      <Text
        text={selected ? event.price : event.tag?.charAt(0) || '•'}
        size={selected ? 11 : 12}
        weight="800"
        color={appColors.white}
      />
    </View>
    <View style={[styles.pinTail, { borderTopColor: selected ? appColors.accent : appColors.primary }]} />
  </View>
);

export const MapViewScreen = ({ onNavigateBack, onNavigateHome, onOpenProfile, onOpenMyEvents, onEventPress }) => {
  const insets = useSafeAreaInsets();
  const { events, isSaved, toggleSaved } = useApp();
  const mapRef = useRef(null);
  const listRef = useRef(null);
  const regionRef = useRef(CITY_REGION);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locationDenied, setLocationDenied] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .filter((e) => typeof e.latitude === 'number')
      .filter((e) => !category || e.categoryId === category)
      .filter((e) => !q || `${e.title} ${e.location}`.toLowerCase().includes(q))
      .map((e) => ({ ...e, distance: distanceKm(userLocation, e) }))
      .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  }, [events, category, query, userLocation]);

  const selected = filtered.find((e) => e.id === selectedId) || filtered[0];

  // Xin quyền vị trí 1 lần khi mở màn
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (!cancelled) setLocationDenied(true);
          return;
        }
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (!cancelled) setUserLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      } catch {
        if (!cancelled) setLocationDenied(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const focusEvent = (event, { scrollList = true } = {}) => {
    if (!event) return;
    setSelectedId(event.id);
    mapRef.current?.animateToRegion(
      {
        latitude: event.latitude - 0.006, // lệch nhẹ để ghim không bị thẻ che
        longitude: event.longitude,
        latitudeDelta: Math.min(regionRef.current.latitudeDelta, 0.05),
        longitudeDelta: Math.min(regionRef.current.longitudeDelta, 0.05),
      },
      350
    );
    if (scrollList) {
      const index = filtered.findIndex((e) => e.id === event.id);
      if (index >= 0) listRef.current?.scrollToOffset({ offset: index * (CARD_WIDTH + CARD_GAP), animated: true });
    }
  };

  const zoom = (factor) => {
    const r = regionRef.current;
    mapRef.current?.animateToRegion(
      {
        ...r,
        latitudeDelta: Math.min(Math.max(r.latitudeDelta * factor, 0.004), 1.5),
        longitudeDelta: Math.min(Math.max(r.longitudeDelta * factor, 0.004), 1.5),
      },
      250
    );
  };

  const goToMe = () => {
    const target = userLocation ? { ...userLocation, latitudeDelta: 0.04, longitudeDelta: 0.04 } : CITY_REGION;
    mapRef.current?.animateToRegion(target, 350);
  };

  const showAll = () => {
    setCategory(null);
    setQuery('');
    const coords = events.filter((e) => typeof e.latitude === 'number').map((e) => ({ latitude: e.latitude, longitude: e.longitude }));
    if (userLocation) coords.push(userLocation);
    mapRef.current?.fitToCoordinates(coords, {
      edgePadding: { top: 200, right: 60, bottom: 320, left: 60 },
      animated: true,
    });
  };

  const handleTab = (key) => {
    if (key === 'explore') onNavigateHome?.();
    if (key === 'events') onOpenMyEvents?.();
    if (key === 'profile') onOpenProfile?.();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={CITY_REGION}
        onRegionChangeComplete={(r) => {
          regionRef.current = r;
        }}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass={false}
        toolbarEnabled={false}
      >
        {filtered.map((event) => {
          const isSel = selected?.id === event.id;
          return (
            <Marker
              key={`${event.id}-${isSel ? 'on' : 'off'}`}
              coordinate={{ latitude: event.latitude, longitude: event.longitude }}
              onPress={() => focusEvent(event)}
              anchor={{ x: 0.5, y: 1 }}
              zIndex={isSel ? 10 : 1}
              tracksViewChanges={false}
            >
              <EventPin event={event} selected={isSel} />
            </Marker>
          );
        })}
      </MapView>

      {/* Header nổi */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
        <View style={styles.searchRow}>
          <BackButton onPress={onNavigateBack || onNavigateHome} />
          <View style={styles.searchBox}>
            <SearchIcon size={16} color={appColors.textSecondary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search events on the map"
              placeholderTextColor={appColors.textLight}
              style={styles.searchInput}
              returnKeyType="search"
              cursorColor={appColors.primary}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text text="✕" size={12} color={appColors.textLight} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={styles.filterBtn} activeOpacity={0.85} onPress={showAll}>
            <FilterIcon size={17} color={appColors.white} />
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <TouchableOpacity
                key={cat.title}
                onPress={() => setCategory(cat.id)}
                activeOpacity={0.8}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text text={cat.title} size={13} weight="600" color={active ? appColors.white : appColors.text} />
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Zoom & vị trí */}
      <View style={[styles.controls, { top: insets.top + 150 }]}>
        <TouchableOpacity style={styles.control} onPress={() => zoom(0.5)} activeOpacity={0.7}>
          <PlusIcon size={14} color={appColors.text} />
        </TouchableOpacity>
        <View style={styles.controlDivider} />
        <TouchableOpacity style={styles.control} onPress={() => zoom(2)} activeOpacity={0.7}>
          <View style={styles.minus} />
        </TouchableOpacity>
        <View style={styles.controlDivider} />
        <TouchableOpacity style={styles.control} onPress={goToMe} activeOpacity={0.7}>
          <Image source={require('../../img/Navigation.png')} style={styles.navIcon} resizeMode="contain" />
        </TouchableOpacity>
      </View>

      {/* Bộ đếm / trạng thái vị trí */}
      <View style={[styles.counter, { bottom: insets.bottom + 236 }]}>
        <Text
          text={
            locationDenied
              ? `${filtered.length} events · location off`
              : userLocation
              ? `${filtered.length} events · sorted by distance`
              : `${filtered.length} events`
          }
          size={12}
          weight="700"
          color={appColors.white}
        />
      </View>

      {/* Carousel thẻ sự kiện */}
      <View style={[styles.cardsWrap, { bottom: insets.bottom + 82 }]}>
        <FlatList
          ref={listRef}
          data={filtered}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={CARD_WIDTH + CARD_GAP}
          decelerationRate="fast"
          contentContainerStyle={styles.cardList}
          ListEmptyComponent={
            <View style={[styles.card, styles.emptyCard]}>
              <Text text="No events match this filter." size={14} color={appColors.textSecondary} />
            </View>
          }
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / (CARD_WIDTH + CARD_GAP));
            if (filtered[index]) focusEvent(filtered[index], { scrollList: false });
          }}
          renderItem={({ item }) => {
            const active = selected?.id === item.id;
            const saved = isSaved(item.id);
            return (
              <TouchableOpacity
                activeOpacity={0.92}
                onPress={() => onEventPress?.(item)}
                style={[styles.card, active && styles.cardActive]}
              >
                <Image source={item.image} style={styles.cardImage} resizeMode="cover" />
                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <Text text={item.dateLabel} size={11} weight="600" color={appColors.textSecondary} style={{ flex: 1 }} numberOfLines={1} />
                    <TouchableOpacity onPress={() => toggleSaved(item.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                      <BookmarkIcon size={14} filled={saved} color={saved ? appColors.accent : appColors.textLight} />
                    </TouchableOpacity>
                  </View>
                  <Text text={item.title} size={14} weight="700" color={appColors.text} numberOfLines={2} style={styles.cardTitle} />
                  <View style={styles.cardBottom}>
                    <View style={{ flex: 1 }}>
                      <Text text={item.price} size={13} weight="800" color={appColors.text} />
                      {item.distance != null && (
                        <Text text={`${formatDistance(item.distance)} away`} size={11} color={appColors.textSecondary} />
                      )}
                    </View>
                    <TouchableOpacity
                      style={styles.directionsBtn}
                      onPress={() => openDirections(item)}
                      activeOpacity={0.85}
                    >
                      <ArrowIcon size={12} color={appColors.white} />
                      <Text text="Directions" size={11} weight="700" color={appColors.white} />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <TabBar active="map" onTabPress={handleTab} />
    </View>
  );
};

const shadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.1,
  shadowRadius: 14,
  elevation: 6,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: appColors.surface },
  header: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 999, elevation: 25 },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 18, gap: 10 },
  searchBox: {
    flex: 1,
    height: 48,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    backgroundColor: appColors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...shadow,
  },
  searchInput: { flex: 1, color: appColors.text, fontSize: 14, height: '100%' },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: appColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  chips: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 6, gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: radius.pill, backgroundColor: appColors.white, ...shadow },
  chipActive: { backgroundColor: appColors.primary },
  controls: {
    position: 'absolute',
    right: 18,
    width: 44,
    borderRadius: 22,
    backgroundColor: appColors.white,
    paddingVertical: 4,
    zIndex: 1000,
    ...shadow,
    elevation: 26,
  },
  control: { height: 42, alignItems: 'center', justifyContent: 'center' },
  controlDivider: { height: 1, marginHorizontal: 12, backgroundColor: appColors.border },
  minus: { width: 14, height: 2, borderRadius: 1, backgroundColor: appColors.text },
  navIcon: { width: 16, height: 16, tintColor: appColors.text },
  counter: {
    position: 'absolute',
    left: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: appColors.primary,
    zIndex: 900,
    elevation: 12,
  },
  cardsWrap: { position: 'absolute', left: 0, right: 0, zIndex: 900, elevation: 10 },
  cardList: { paddingHorizontal: 32, gap: CARD_GAP },
  card: {
    width: CARD_WIDTH,
    height: 132,
    borderRadius: radius.lg,
    backgroundColor: appColors.white,
    padding: 10,
    flexDirection: 'row',
    borderWidth: 1.5,
    borderColor: appColors.white,
    ...shadow,
  },
  emptyCard: { alignItems: 'center', justifyContent: 'center' },
  cardActive: { borderColor: appColors.primary },
  cardImage: { width: 100, height: '100%', borderRadius: radius.md, backgroundColor: appColors.surface },
  cardBody: { flex: 1, marginLeft: 12, justifyContent: 'space-between' },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { lineHeight: 19 },
  cardBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 },
  directionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 16,
    backgroundColor: appColors.primary,
  },
  // Ghim
  pinWrap: { alignItems: 'center' },
  pin: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: appColors.primary,
    borderWidth: 2.5,
    borderColor: appColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinSelected: { backgroundColor: appColors.accent, height: 34 },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
});

export default MapViewScreen;
