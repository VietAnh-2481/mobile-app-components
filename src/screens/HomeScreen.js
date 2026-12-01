import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  TextInput,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { appColors, radius } from '../constants/appColors';
import {
  Text,
  Space,
  FormMessage,
  TabBar,
  SearchIcon,
  FilterIcon,
  ChevronIcon,
  BookmarkIcon,
} from '../components';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.72;

const CATEGORIES = [
  { id: 'all', title: 'All' },
  { id: '1', title: 'Sports' },
  { id: '2', title: 'Music' },
  { id: '3', title: 'Food' },
  { id: '4', title: 'Art' },
];

const byCategory = (cat) => (ev) => cat === 'all' || ev.categoryId === cat;

export const HomeScreen = ({ onOpenDrawer, onNotificationPress, onEventPress, onNavigateToMap, onOpenMyEvents }) => {
  const insets = useSafeAreaInsets();
  const { isSaved, toggleSaved, unreadCount, events, user, isOffline, serverOnline } = useApp();
  const firstName = (user?.name || 'there').split(' ').slice(-2).join(' ');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const matchesQuery = (ev) =>
    !searchQuery.trim() || ev.title.toLowerCase().includes(searchQuery.trim().toLowerCase());

  const featured = events.filter((e) => e.section === 'featured').filter(byCategory(selectedCategory)).filter(matchesQuery);
  const nearby = events.filter((e) => e.section !== 'featured').filter(byCategory(selectedCategory)).filter(matchesQuery);


  const handleTab = (key) => {
    if (key === 'map') onNavigateToMap?.();
    if (key === 'events') onOpenMyEvents?.();
    if (key === 'profile') onOpenDrawer?.();
  };

  const SectionHeader = ({ title, count }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <Text text={title} size={18} weight="700" color={appColors.text} />
        <Text text={`  ${count}`} size={14} weight="600" color={appColors.textLight} />
      </View>
      <TouchableOpacity activeOpacity={0.6} style={styles.seeAll}>
        <Text text="See all" size={13} weight="600" color={appColors.textSecondary} />
        <ChevronIcon size={12} color={appColors.textSecondary} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 14 }]}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onOpenDrawer} activeOpacity={0.8} style={styles.avatar}>
            <Text text={(user?.name || 'E').trim().split(' ').pop().charAt(0).toUpperCase()} size={16} weight="700" color={appColors.white} />
          </TouchableOpacity>

          <View style={styles.locationBlock}>
            <Text text="Location" size={12} color={appColors.textLight} />
            <View style={styles.locationRow}>
              <Text text="Ho Chi Minh City" size={14} weight="700" color={appColors.text} />
              <ChevronIcon direction="down" size={12} color={appColors.text} />
            </View>
          </View>

          <TouchableOpacity onPress={onNotificationPress} activeOpacity={0.8} style={styles.iconBtn}>
            <Image
              source={require('../../img/ring_icon.png')}
              style={styles.bellIcon}
              resizeMode="contain"
            />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text text={String(unreadCount)} size={9} weight="800" color={appColors.white} />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Heading */}
        <View style={styles.headingBlock}>
          <Text text={`Hi ${firstName},`} size={16} color={appColors.textSecondary} />
          <Text text={'Find your next\ngreat night out.'} size={28} weight="800" color={appColors.text} style={styles.heading} />
        </View>

        {isOffline && (
          <FormMessage
            tone="warning"
            text={serverOnline === false ? 'Offline mode: showing demo data. Start the backend to sync.' : 'Offline mode: bookings are stored on this phone only.'}
            style={{ marginHorizontal: 24, marginTop: 16 }}
          />
        )}

        {/* Search */}
        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <SearchIcon size={17} color={appColors.textSecondary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Concerts, markets, workshops..."
              placeholderTextColor={appColors.textLight}
              style={styles.searchInput}
              cursorColor={appColors.primary}
            />
          </View>
          <TouchableOpacity style={styles.filterBtn} activeOpacity={0.85}>
            <FilterIcon size={18} color={appColors.white} />
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                activeOpacity={0.8}
                style={[styles.chip, isSelected && styles.chipActive]}
              >
                <Text
                  text={cat.title}
                  size={14}
                  weight="600"
                  color={isSelected ? appColors.white : appColors.text}
                />
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Space height={28} />

        {/* Featured */}
        <SectionHeader title="Trending this week" count={featured.length} />
        <Space height={14} />

        {featured.length === 0 ? (
          <View style={styles.empty}>
            <Text text="Nothing trending here yet. Try another category." size={14} color={appColors.textSecondary} />
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={CARD_WIDTH + 14}
            decelerationRate="fast"
            contentContainerStyle={styles.featuredScroll}
          >
            {featured.map((event) => {
              const [day, month] = event.date.split(' ');
              const saved = isSaved(event.id);
              return (
                <TouchableOpacity
                  key={event.id}
                  activeOpacity={0.92}
                  onPress={() => onEventPress?.(event)}
                  style={styles.featuredCard}
                >
                  <Image source={event.image} style={styles.featuredImage} resizeMode="cover" />

                  <View style={styles.featuredTop}>
                    <View style={styles.dateChip}>
                      <Text text={day} size={16} weight="800" color={appColors.text} />
                      <Text text={month.slice(0, 3)} size={10} weight="700" color={appColors.textSecondary} />
                    </View>
                    <TouchableOpacity
                      onPress={() => toggleSaved(event.id)}
                      style={styles.saveBtn}
                      activeOpacity={0.8}
                    >
                      <BookmarkIcon size={14} color={appColors.text} filled={saved} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.featuredInfo}>
                    <Text text={event.tag.toUpperCase()} size={10} weight="700" color={appColors.accent} style={styles.tagText} />
                    <Text text={event.title} size={16} weight="700" color={appColors.text} numberOfLines={1} />
                    <View style={styles.metaRow}>
                      <Image source={require('../../img/Location.png')} style={styles.metaIcon} resizeMode="contain" />
                      <Text text={event.location} size={12} color={appColors.textSecondary} numberOfLines={1} style={{ flex: 1 }} />
                      <Text text={`${event.joinedCount}+ going`} size={12} weight="600" color={appColors.text} />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <Space height={28} />

        {/* Invite banner */}
        <View style={styles.invite}>
          <View style={{ flex: 1 }}>
            <Text text="Bring a friend," size={18} weight="700" color={appColors.white} />
            <Text text="you both get 20% off." size={18} weight="700" color="#8E8E93" />
            <Space height={16} />
            <TouchableOpacity style={styles.inviteBtn} activeOpacity={0.85}>
              <Text text="Share link" size={13} weight="700" color={appColors.text} />
            </TouchableOpacity>
          </View>
          <View style={styles.inviteBadge}>
            <Text text="-20%" size={18} weight="800" color={appColors.white} />
          </View>
        </View>

        <Space height={28} />

        {/* Nearby */}
        <SectionHeader title="Around you" count={nearby.length} />
        <Space height={6} />

        {nearby.map((event, idx) => (
          <TouchableOpacity
            key={event.id}
            activeOpacity={0.85}
            onPress={() => onEventPress?.(event)}
            style={[styles.nearbyRow, idx === nearby.length - 1 && { borderBottomWidth: 0 }]}
          >
            <Image source={event.image} style={styles.nearbyThumb} resizeMode="cover" />
            <View style={styles.nearbyInfo}>
              <Text text={`${event.date} · ${event.time.split(' - ')[0]}`} size={12} weight="600" color={appColors.textSecondary} />
              <Text text={event.title} size={15} weight="700" color={appColors.text} numberOfLines={1} style={styles.nearbyTitle} />
              <Text text={event.location} size={12} color={appColors.textLight} numberOfLines={1} />
            </View>
            <View style={[styles.pricePill, event.price === 'Free' && styles.pricePillFree]}>
              <Text
                text={event.price}
                size={12}
                weight="700"
                color={event.price === 'Free' ? appColors.success : appColors.text}
              />
            </View>
          </TouchableOpacity>
        ))}

        <Space height={120} />
      </ScrollView>

      <TabBar active="explore" onTabPress={handleTab} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.bg,
  },
  scrollContent: {
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: appColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationBlock: {
    flex: 1,
    marginLeft: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellIcon: {
    width: 18,
    height: 18,
    tintColor: appColors.text,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: appColors.accent,
    borderWidth: 1,
    borderColor: appColors.white,
  },
  headingBlock: {
    paddingHorizontal: 24,
    marginTop: 28,
  },
  heading: {
    marginTop: 4,
    lineHeight: 34,
    letterSpacing: -0.8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 22,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: appColors.text,
    height: '100%',
  },
  filterBtn: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: appColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipScroll: {
    paddingHorizontal: 24,
    paddingTop: 18,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: appColors.gray,
    backgroundColor: appColors.white,
  },
  chipActive: {
    backgroundColor: appColors.primary,
    borderColor: appColors.primary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  empty: {
    marginHorizontal: 24,
    paddingVertical: 28,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: appColors.gray2,
    alignItems: 'center',
  },
  featuredScroll: {
    paddingHorizontal: 24,
    gap: 14,
  },
  featuredCard: {
    width: CARD_WIDTH,
    borderRadius: radius.lg + 2,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
    overflow: 'hidden',
  },
  featuredImage: {
    width: '100%',
    height: 180,
    backgroundColor: appColors.surface,
  },
  featuredTop: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  dateChip: {
    width: 46,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: appColors.white,
    alignItems: 'center',
  },
  saveBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: appColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredInfo: {
    padding: 16,
    gap: 4,
  },
  tagText: {
    letterSpacing: 1.5,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  metaIcon: {
    width: 12,
    height: 12,
    tintColor: appColors.textLight,
  },
  invite: {
    marginHorizontal: 24,
    padding: 22,
    borderRadius: radius.lg + 2,
    backgroundColor: appColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inviteBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: appColors.white,
  },
  inviteBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: appColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    transform: [{ rotate: '-12deg' }],
  },
  nearbyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 24,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: appColors.border,
  },
  nearbyThumb: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: appColors.surface,
  },
  nearbyInfo: {
    flex: 1,
    marginHorizontal: 14,
  },
  nearbyTitle: {
    marginVertical: 3,
  },
  pricePill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: appColors.surface,
  },
  pricePillFree: {
    backgroundColor: '#EAF6F0',
  },
});

export default HomeScreen;
