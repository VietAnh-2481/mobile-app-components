import React, { useState, useRef } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { appColors, radius } from '../constants/appColors';
import { MAP_EVENTS } from '../data/events';
import {
  Text,
  RealMap,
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



export const MapViewScreen = ({ onNavigateBack, onNavigateHome, onOpenProfile, onOpenMyEvents, onEventPress }) => {
  const { isSaved, toggleSaved } = useApp();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(MAP_EVENTS[0]);
  const mapRef = useRef(null);
  const cardListRef = useRef(null);

  const filteredEvents = MAP_EVENTS.filter((ev) => {
    const matchesCategory = selectedCategory ? ev.categoryId === selectedCategory : true;
    const q = query.trim().toLowerCase();
    const matchesQuery = q
      ? ev.title.toLowerCase().includes(q) || ev.location.toLowerCase().includes(q)
      : true;
    return matchesCategory && matchesQuery;
  });

  const handleSelectEvent = (event, list = filteredEvents) => {
    setSelectedEvent(event);
    mapRef.current?.animateToEvent(event);
    const index = list.findIndex((e) => e.id === event.id);
    if (index >= 0) {
      cardListRef.current?.scrollToOffset({ offset: index * (CARD_WIDTH + CARD_GAP), animated: true });
    }
  };

  const handleCategoryPress = (catId) => {
    setSelectedCategory(catId);
    const matching = catId ? MAP_EVENTS.filter((e) => e.categoryId === catId) : MAP_EVENTS;
    if (matching.length > 0) handleSelectEvent(matching[0], matching);
  };


  const handleTab = (key) => {
    if (key === 'explore') onNavigateHome?.();
    if (key === 'events') onOpenMyEvents?.();
    if (key === 'profile') onOpenProfile?.();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <Image
        source={require('../../img/map_background.jpg')}
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
      />

      <RealMap
        ref={mapRef}
        events={filteredEvents}
        selectedEvent={selectedEvent}
        onSelectEvent={(ev) => handleSelectEvent(ev)}
      />

      {/* Header nổi */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
        <View style={styles.searchRow}>
          <BackButton onPress={onNavigateBack || onNavigateHome} />
          <View style={styles.searchBox}>
            <SearchIcon size={16} color={appColors.textSecondary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search around District 1"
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
          <TouchableOpacity
            style={styles.filterBtn}
            activeOpacity={0.85}
            onPress={() => {
              handleCategoryPress(null);
              mapRef.current?.recenter();
            }}
          >
            <FilterIcon size={17} color={appColors.white} />
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.title}
                onPress={() => handleCategoryPress(cat.id)}
                activeOpacity={0.8}
                style={[styles.chip, isSelected && styles.chipActive]}
              >
                <Text text={cat.title} size={13} weight="600" color={isSelected ? appColors.white : appColors.text} />
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Zoom controls */}
      <View style={[styles.controls, { top: insets.top + 150 }]}>
        <TouchableOpacity style={styles.control} onPress={() => mapRef.current?.zoomIn()} activeOpacity={0.7}>
          <PlusIcon size={14} color={appColors.text} />
        </TouchableOpacity>
        <View style={styles.controlDivider} />
        <TouchableOpacity style={styles.control} onPress={() => mapRef.current?.zoomOut()} activeOpacity={0.7}>
          <View style={styles.minus} />
        </TouchableOpacity>
        <View style={styles.controlDivider} />
        <TouchableOpacity style={styles.control} onPress={() => mapRef.current?.recenter()} activeOpacity={0.7}>
          <Image source={require('../../img/Navigation.png')} style={styles.navIcon} resizeMode="contain" />
        </TouchableOpacity>
      </View>

      {/* Result counter */}
      <View style={[styles.counter, { bottom: insets.bottom + 230 }]}>
        <Text text={`${filteredEvents.length} happening near you`} size={12} weight="700" color={appColors.white} />
      </View>

      {/* Carousel */}
      <View style={[styles.cardsWrap, { bottom: insets.bottom + 82 }]}>
        <FlatList
          ref={cardListRef}
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={CARD_WIDTH + CARD_GAP}
          decelerationRate="fast"
          contentContainerStyle={styles.cardList}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / (CARD_WIDTH + CARD_GAP));
            const ev = filteredEvents[index];
            if (ev) {
              setSelectedEvent(ev);
              mapRef.current?.animateToEvent(ev);
            }
          }}
          renderItem={({ item }) => {
            const isBookmarked = isSaved(item.id);
            const isActive = selectedEvent?.id === item.id;
            return (
              <TouchableOpacity
                activeOpacity={0.92}
                onPress={() => onEventPress?.(item)}
                style={[styles.card, isActive && styles.cardActive]}
              >
                <Image source={item.image} style={styles.cardImage} resizeMode="cover" />
                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <Text text={item.dateLabel} size={11} weight="600" color={appColors.textSecondary} style={{ flex: 1 }} />
                    <TouchableOpacity
                      onPress={() => toggleSaved(item.id)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <BookmarkIcon
                        size={14}
                        filled={isBookmarked}
                        color={isBookmarked ? appColors.accent : appColors.textLight}
                      />
                    </TouchableOpacity>
                  </View>
                  <Text text={item.title} size={14} weight="700" color={appColors.text} numberOfLines={2} style={styles.cardTitle} />
                  <View style={styles.cardBottom}>
                    <Text text={item.price} size={13} weight="800" color={appColors.text} />
                    <View style={styles.goBtn}>
                      <ArrowIcon size={13} color={appColors.white} />
                    </View>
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
  shadowOpacity: 0.08,
  shadowRadius: 14,
  elevation: 6,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.surface,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    zIndex: 999,
    elevation: 25,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 18,
    gap: 10,
  },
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
  searchInput: {
    flex: 1,
    color: appColors.text,
    fontSize: 14,
    height: '100%',
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: appColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  chips: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 6,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: appColors.white,
    ...shadow,
  },
  chipActive: {
    backgroundColor: appColors.primary,
  },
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
  control: {
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlDivider: {
    height: 1,
    marginHorizontal: 12,
    backgroundColor: appColors.border,
  },
  minus: {
    width: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: appColors.text,
  },
  navIcon: {
    width: 16,
    height: 16,
    tintColor: appColors.text,
  },
  counter: {
    position: 'absolute',
    left: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: appColors.primary,
    zIndex: 900,
  },
  cardsWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 900,
    elevation: 10,
  },
  cardList: {
    paddingHorizontal: 32,
    gap: CARD_GAP,
  },
  card: {
    width: CARD_WIDTH,
    height: 128,
    borderRadius: radius.lg,
    backgroundColor: appColors.white,
    padding: 10,
    flexDirection: 'row',
    borderWidth: 1.5,
    borderColor: appColors.white,
    ...shadow,
  },
  cardActive: {
    borderColor: appColors.primary,
  },
  cardImage: {
    width: 104,
    height: '100%',
    borderRadius: radius.md,
    backgroundColor: appColors.surface,
  },
  cardBody: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    lineHeight: 19,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  goBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: appColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default MapViewScreen;
