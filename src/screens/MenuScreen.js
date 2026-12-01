import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Switch,
  Image,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { appColors, radius } from '../constants/appColors';
import { Text, Space, BackButton, ChevronIcon } from '../components';

// Icon: ưu tiên ảnh có sẵn trong /img, nếu không có thì dùng ký tự
const RowIcon = ({ source, glyph }) => (
  <View style={styles.rowIcon}>
    {source ? (
      <Image source={source} style={styles.rowIconImg} resizeMode="contain" />
    ) : (
      <Text text={glyph} size={15} weight="700" color={appColors.text} />
    )}
  </View>
);

const Row = ({ icon, label, onPress, right, isLast }) => (
  <TouchableOpacity
    style={[styles.row, !isLast && styles.rowDivider]}
    onPress={onPress}
    activeOpacity={onPress ? 0.6 : 1}
    disabled={!onPress}
  >
    {icon}
    <Text text={label} size={15} weight="500" color={appColors.text} style={{ flex: 1 }} />
    {right !== undefined ? right : <ChevronIcon size={13} color={appColors.textLight} />}
  </TouchableOpacity>
);

const Group = ({ title, children }) => (
  <View style={styles.groupWrap}>
    <Text text={title.toUpperCase()} size={11} weight="700" color={appColors.textLight} style={styles.groupTitle} />
    <View style={styles.group}>{children}</View>
  </View>
);

export const MenuScreen = ({ onNavigateBack, onNavigateTo }) => {
  const insets = useSafeAreaInsets();
  const { tickets, savedIds, user, logout, isOffline } = useApp();
  const initials = (user?.name || 'Guest').trim().split(/\s+/).slice(-2).map((w) => w.charAt(0).toUpperCase()).join('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notify, setNotify] = useState(true);
  const go = (key) => () => onNavigateTo?.(key);

  const switchProps = {
    trackColor: { false: appColors.gray, true: appColors.primary },
    thumbColor: appColors.white,
    ios_backgroundColor: appColors.gray,
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <BackButton onPress={onNavigateBack} />
        <Text text="Profile" size={17} weight="700" color={appColors.text} />
        <TouchableOpacity style={styles.editBtn} activeOpacity={0.7} onPress={go('profile')}>
          <Text text="Edit" size={13} weight="700" color={appColors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile card */}
        <View style={styles.card}>
          <View style={styles.cardTop}>
            <View style={styles.avatar}>
              <Text text={initials} size={20} weight="800" color={appColors.text} />
              <View style={styles.online} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text text={user?.name || 'Guest'} size={18} weight="700" color={appColors.white} />
              <Text text={isOffline ? `${user?.email || ''} · offline` : user?.email || ''} size={12} color="#8E8E93" numberOfLines={1} />
            </View>
          </View>

          <View style={styles.stats}>
            {[
              [String(tickets.reduce((n, t) => n + t.quantity, 0)), 'Tickets'],
              [String(tickets.length), 'Bookings'],
              [String(savedIds.length), 'Saved'],
            ].map(([value, label], i) => (
              <View key={label} style={[styles.stat, i > 0 && styles.statDivider]}>
                <Text text={value} size={18} weight="800" color={appColors.white} />
                <Text text={label} size={12} color="#8E8E93" />
              </View>
            ))}
          </View>
        </View>

        <Group title="Account">
          <Row icon={<RowIcon source={require('../../img/Profile.png')} />} label="My Profile" onPress={go('profile')} />
          <Row
            icon={<RowIcon source={require('../../img/Mail_icon.png')} />}
            label="Messages"
            onPress={go('message')}
            right={
              <View style={styles.countBadge}>
                <Text text="3" size={11} weight="800" color={appColors.white} />
              </View>
            }
          />
          <Row icon={<RowIcon source={require('../../img/Vector.png')} />} label="Bookmarks" onPress={go('bookmarks')} />
          <Row icon={<RowIcon source={require('../../img/Calendar.png')} />} label="Calendar" onPress={go('calender')} />
          <Row icon={<RowIcon glyph="@" />} label="Contact Us" onPress={go('contact')} isLast />
        </Group>

        <Group title="Preferences">
          <Row
            icon={<RowIcon source={require('../../img/ring_icon.png')} />}
            label="Notifications"
            right={<Switch value={notify} onValueChange={setNotify} {...switchProps} />}
          />
          <Row
            icon={<RowIcon glyph="◐" />}
            label="Dark Mode"
            right={<Switch value={isDarkMode} onValueChange={setIsDarkMode} {...switchProps} />}
          />
          <Row icon={<RowIcon glyph="⚙" />} label="Settings" onPress={go('settings')} />
          <Row icon={<RowIcon glyph="?" />} label="Help Center" onPress={go('help')} isLast />
        </Group>

        <Space height={8} />

        <TouchableOpacity style={styles.logout} activeOpacity={0.8} onPress={() => {
            logout();
            onNavigateTo?.('logout');
          }}>
          <Text text="Log out" size={15} weight="700" color={appColors.danger} />
        </TouchableOpacity>

        <Text text="Evently · v1.0.0" size={12} color={appColors.textLight} style={styles.version} />
      </ScrollView>
    </View>
  );
};

export default MenuScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  editBtn: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: appColors.border,
    backgroundColor: appColors.white,
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    marginTop: 8,
    borderRadius: radius.xl - 4,
    backgroundColor: appColors.primary,
    padding: 20,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: appColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  online: {
    position: 'absolute',
    right: 1,
    bottom: 1,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: appColors.success,
    borderWidth: 2,
    borderColor: appColors.primary,
  },
  stats: {
    flexDirection: 'row',
    marginTop: 20,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: '#2A2A2D',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    borderLeftWidth: 1,
    borderLeftColor: '#2A2A2D',
  },
  groupWrap: {
    marginTop: 26,
  },
  groupTitle: {
    letterSpacing: 1.5,
    marginBottom: 10,
    marginLeft: 4,
  },
  group: {
    borderRadius: radius.lg,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 14,
    minHeight: 58,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: appColors.border,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: appColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconImg: {
    width: 17,
    height: 17,
    tintColor: appColors.text,
  },
  countBadge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: appColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logout: {
    marginTop: 20,
    height: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#F6D3D4',
    backgroundColor: appColors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  version: {
    textAlign: 'center',
    marginTop: 18,
  },
});
