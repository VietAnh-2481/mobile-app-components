import React, { useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { appColors, radius } from '../constants/appColors';
import { Text, BackButton, HeartIcon, ArrowIcon } from '../components';
import MapView, { Marker } from 'react-native-maps';
import { LOCAL_EVENTS } from '../data/events';
import { openDirections, openInGoogleMaps } from '../utils/maps';

// Mặc định: sự kiện đầu tiên trong dữ liệu (khi mở màn mà chưa chọn sự kiện)
const DEFAULT_EVENT = LOCAL_EVENTS[0];

const capitalize = (s = '') => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

export const EventDetailScreen = ({ event, onNavigateBack, onBookTicket }) => {
  const insets = useSafeAreaInsets();
  const { isSaved: isSavedFn, toggleSaved } = useApp();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  const data = { ...DEFAULT_EVENT, ...(event || {}) };
  const about = data.description || 'Details for this event will be announced soon.';
  const hasCoords = typeof data.latitude === 'number' && typeof data.longitude === 'number';
  const [day, month = 'JUNE'] = data.date.split(' ');
  const [startTime, endTime] = (data.time || '').split(' - ');
  const isSaved = isSavedFn(data.id);
  const heroImage = data.image || require('../../img/events/concert.jpg');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Hero */}
        <View style={styles.hero}>
          <Image source={heroImage} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroShade} />
          <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
            <BackButton dark onPress={() => onNavigateBack?.()} />
            <View style={styles.topActions}>
              <TouchableOpacity style={styles.glassBtn} activeOpacity={0.8}>
                <ArrowIcon size={16} color={appColors.white} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.glassBtn} onPress={() => toggleSaved(data.id)} activeOpacity={0.8}>
                <HeartIcon size={20} filled={isSaved} color={isSaved ? appColors.accent : appColors.white} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Body */}
        <View style={styles.body}>
          <View style={styles.tagRow}>
            <View style={styles.tag}>
              <Text text={data.tag || 'Event'} size={12} weight="700" color={appColors.text} />
            </View>
            <Text text={`${data.joinedCount || 20} going`} size={13} color={appColors.textSecondary} />
          </View>

          <Text text={data.title} size={26} weight="800" color={appColors.text} style={styles.title} />

          {/* Info grid */}
          <View style={styles.grid}>
            <View style={styles.gridCard}>
              <Text text="DATE" size={10} weight="700" color={appColors.textLight} style={styles.gridLabel} />
              <Text text={`${day} ${capitalize(month)}`} size={17} weight="700" color={appColors.text} />
              <Text text={`${startTime || '4:00 PM'} – ${endTime || '9:00 PM'}`} size={12} color={appColors.textSecondary} />
            </View>
            <TouchableOpacity style={styles.gridCard} activeOpacity={0.8} onPress={() => openDirections(data)}>
              <Text text="WHERE" size={10} weight="700" color={appColors.textLight} style={styles.gridLabel} />
              <Text text={data.location} size={14} weight="700" color={appColors.text} numberOfLines={2} />
              <Text text="Get directions ›" size={12} weight="600" color={appColors.accent} />
            </TouchableOpacity>
          </View>

          {/* Organizer */}
          <View style={styles.organizer}>
            <View style={styles.orgAvatar}>
              <Text text="E" size={18} weight="800" color={appColors.white} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text text={data.organizer || 'Evently Host'} size={15} weight="700" color={appColors.text} />
              <Text text="Organizer · verified host" size={12} color={appColors.textSecondary} />
            </View>
            <TouchableOpacity
              style={[styles.followBtn, isFollowing && styles.followBtnOn]}
              onPress={() => setIsFollowing(!isFollowing)}
              activeOpacity={0.8}
            >
              <Text
                text={isFollowing ? 'Following' : 'Follow'}
                size={13}
                weight="700"
                color={isFollowing ? appColors.text : appColors.white}
              />
            </TouchableOpacity>
          </View>

          {/* Attendees */}
          <View style={styles.goingRow}>
            <View style={styles.avatarStack}>
              {['#111111', '#52525B', '#A1A1AA', '#FF5A1F'].map((c, i) => (
                <View key={c} style={[styles.guest, { backgroundColor: c, marginLeft: i ? -10 : 0 }]}>
                  <Image source={require('../../img/Profile.png')} style={styles.guestIcon} />
                </View>
              ))}
            </View>
            <Text text="3 friends are going" size={13} color={appColors.textSecondary} style={{ flex: 1, marginLeft: 12 }} />
            <TouchableOpacity activeOpacity={0.7}>
              <Text text="Invite" size={13} weight="700" color={appColors.text} style={styles.underline} />
            </TouchableOpacity>
          </View>

          {/* About */}
          <Text text="About" size={18} weight="700" color={appColors.text} style={styles.aboutTitle} />
          <Text text={about} numberOfLines={isExpanded ? undefined : 3} size={15} color={appColors.textSecondary} style={styles.about} />
          <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)} activeOpacity={0.7}>
            <Text text={isExpanded ? 'Show less' : 'Read more'} size={14} weight="700" color={appColors.text} style={styles.underline} />
          </TouchableOpacity>

          {/* Vị trí trên bản đồ — bấm để mở Google Maps */}
          {hasCoords && (
            <>
              <Text text="Location" size={18} weight="700" color={appColors.text} style={styles.aboutTitle} />
              <TouchableOpacity activeOpacity={0.9} onPress={() => openInGoogleMaps(data)} style={styles.mapCard}>
                <View pointerEvents="none">
                  <MapView
                    style={styles.miniMap}
                    initialRegion={{ latitude: data.latitude, longitude: data.longitude, latitudeDelta: 0.012, longitudeDelta: 0.012 }}
                    scrollEnabled={false}
                    zoomEnabled={false}
                    rotateEnabled={false}
                    pitchEnabled={false}
                    toolbarEnabled={false}
                    liteMode
                  >
                    <Marker coordinate={{ latitude: data.latitude, longitude: data.longitude }} pinColor={appColors.accent} />
                  </MapView>
                </View>
                <View style={styles.mapInfo}>
                  <Text text={data.location} size={14} weight="700" color={appColors.text} numberOfLines={1} />
                  {data.address ? (
                    <Text text={data.address} size={12} color={appColors.textSecondary} numberOfLines={2} style={{ marginTop: 2 }} />
                  ) : null}
                </View>
              </TouchableOpacity>
              <View style={styles.mapActions}>
                <TouchableOpacity style={styles.mapBtnLight} onPress={() => openInGoogleMaps(data)} activeOpacity={0.8}>
                  <Text text="Open in Google Maps" size={13} weight="700" color={appColors.text} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.mapBtnDark} onPress={() => openDirections(data)} activeOpacity={0.85}>
                  <ArrowIcon size={13} color={appColors.white} />
                  <Text text="Directions" size={13} weight="700" color={appColors.white} />
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity style={styles.cta} onPress={() => onBookTicket?.(data)} activeOpacity={0.88}>
          <View>
            <Text text="Reserve a spot" size={16} weight="700" color={appColors.white} />
            <Text text="Free cancellation up to 24h" size={11} color="#8E8E93" />
          </View>
          <View style={styles.ctaPrice}>
            <Text text={data.price || '180.000đ'} size={15} weight="800" color={appColors.text} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.bg,
  },
  content: {
    paddingBottom: 120,
  },
  hero: {
    height: 360,
    backgroundColor: appColors.primary,
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  topActions: {
    flexDirection: 'row',
    gap: 10,
  },
  glassBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(17,17,17,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    marginTop: -28,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    backgroundColor: appColors.bg,
    paddingHorizontal: 24,
    paddingTop: 26,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: appColors.gray,
    backgroundColor: appColors.white,
  },
  title: {
    marginTop: 14,
    lineHeight: 32,
    letterSpacing: -0.6,
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
  },
  gridCard: {
    flex: 1,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
    gap: 4,
  },
  gridLabel: {
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  organizer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    paddingVertical: 18,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: appColors.border,
  },
  orgAvatar: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: appColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: appColors.primary,
    borderWidth: 1,
    borderColor: appColors.primary,
  },
  followBtnOn: {
    backgroundColor: appColors.white,
    borderColor: appColors.gray,
  },
  goingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },
  avatarStack: {
    flexDirection: 'row',
  },
  guest: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: appColors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestIcon: {
    width: 13,
    height: 13,
    tintColor: appColors.white,
  },
  aboutTitle: {
    marginTop: 28,
  },
  about: {
    marginTop: 10,
    marginBottom: 8,
    lineHeight: 23,
  },
  underline: {
    textDecorationLine: 'underline',
  },
  mapCard: {
    marginTop: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: appColors.border,
    backgroundColor: appColors.white,
    overflow: 'hidden',
  },
  miniMap: {
    width: '100%',
    height: 160,
  },
  mapInfo: {
    padding: 14,
  },
  mapActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  mapBtnLight: {
    flex: 1,
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: appColors.gray,
    backgroundColor: appColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapBtnDark: {
    flex: 1,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: appColors.primary,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: appColors.bg,
    borderTopWidth: 1,
    borderTopColor: appColors.border,
  },
  cta: {
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: appColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 22,
    paddingRight: 8,
  },
  ctaPrice: {
    height: 48,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    backgroundColor: appColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default EventDetailScreen;
