import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image, StatusBar } from 'react-native';
import { appColors, radius } from '../constants/appColors';
import { Text, ScreenHeader } from '../components';
import { useApp } from '../context/AppContext';
import { getEventById } from '../data/events';

const GROUPS = ['Today', 'Earlier'];

export const NotificationsScreen = ({ onNavigateBack, onOpenEvent }) => {
  const { notifications, unreadCount, markRead, markAllRead } = useApp();

  const handlePress = (n) => {
    markRead(n.id);
    const ev = n.eventId ? getEventById(n.eventId) : null;
    if (ev) onOpenEvent?.(ev);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader
        title="Notifications"
        onBack={onNavigateBack}
        right={
          unreadCount > 0 ? (
            <TouchableOpacity onPress={markAllRead} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Text text="Read all" size={13} weight="700" color={appColors.text} style={styles.underline} />
            </TouchableOpacity>
          ) : null
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {notifications.length === 0 && (
          <Text text="You're all caught up." size={14} color={appColors.textSecondary} style={styles.empty} />
        )}

        {GROUPS.map((group) => {
          const items = notifications.filter((n) => n.group === group);
          if (items.length === 0) return null;
          return (
            <View key={group} style={{ marginBottom: 18 }}>
              <Text text={group.toUpperCase()} size={11} weight="700" color={appColors.textLight} style={styles.groupTitle} />
              <View style={styles.group}>
                {items.map((n, i) => {
                  const ev = n.eventId ? getEventById(n.eventId) : null;
                  return (
                    <TouchableOpacity
                      key={n.id}
                      activeOpacity={0.7}
                      onPress={() => handlePress(n)}
                      style={[styles.item, i < items.length - 1 && styles.itemDivider]}
                    >
                      {ev ? (
                        <Image source={ev.image} style={styles.thumb} resizeMode="cover" />
                      ) : (
                        <View style={[styles.thumb, styles.thumbBrand]}>
                          <Text text="ev" size={13} weight="800" color={appColors.white} />
                        </View>
                      )}
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <View style={styles.titleRow}>
                          <Text
                            text={n.title}
                            size={14}
                            weight={n.read ? '600' : '800'}
                            color={appColors.text}
                            style={{ flex: 1 }}
                          />
                          <Text text={n.time} size={11} color={appColors.textLight} />
                        </View>
                        <Text text={n.body} size={13} color={appColors.textSecondary} style={styles.body} />
                      </View>
                      {!n.read && <View style={styles.unreadDot} />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: appColors.bg },
  content: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 40 },
  underline: { textDecorationLine: 'underline' },
  empty: { textAlign: 'center', marginTop: 60 },
  groupTitle: { letterSpacing: 1.5, marginBottom: 10, marginLeft: 4 },
  group: {
    borderRadius: radius.lg,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
    paddingHorizontal: 14,
  },
  item: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 14 },
  itemDivider: { borderBottomWidth: 1, borderBottomColor: appColors.border },
  thumb: { width: 44, height: 44, borderRadius: 12, backgroundColor: appColors.surface },
  thumbBrand: { backgroundColor: appColors.primary, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  body: { marginTop: 3, lineHeight: 19 },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: appColors.accent,
    marginLeft: 10,
    marginTop: 6,
  },
});

export default NotificationsScreen;
