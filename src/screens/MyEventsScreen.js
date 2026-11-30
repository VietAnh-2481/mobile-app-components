import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appColors, radius } from '../constants/appColors';
import { Text, Button, TabBar, BookmarkIcon, ChevronIcon } from '../components';
import { useApp } from '../context/AppContext';
import { getEventById, formatPrice } from '../data/events';

const EmptyState = ({ title, body, cta, onPress }) => (
  <View style={styles.empty}>
    <View style={styles.emptyIcon}>
      <BookmarkIcon size={18} color={appColors.textLight} />
    </View>
    <Text text={title} size={17} weight="700" color={appColors.text} style={{ marginTop: 16 }} />
    <Text text={body} size={14} color={appColors.textSecondary} style={styles.emptyBody} />
    {cta ? <Button text={cta} onPress={onPress} style={{ marginTop: 20, paddingHorizontal: 28 }} /> : null}
  </View>
);

export const MyEventsScreen = ({
  initialTab = 'tickets',
  onOpenEvent,
  onOpenTicket,
  onExplore,
  onTabPress,
}) => {
  const insets = useSafeAreaInsets();
  const { tickets, savedIds, toggleSaved } = useApp();
  const [tab, setTab] = useState(initialTab);
  const savedEvents = savedIds.map(getEventById).filter(Boolean);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Text text="My events" size={28} weight="800" color={appColors.text} style={{ letterSpacing: -0.8 }} />
        <Text
          text={`${tickets.length} tickets · ${savedEvents.length} saved`}
          size={14}
          color={appColors.textSecondary}
          style={{ marginTop: 4 }}
        />

        {/* Segmented control */}
        <View style={styles.segment}>
          {[
            ['tickets', 'Tickets'],
            ['saved', 'Saved'],
          ].map(([key, label]) => (
            <TouchableOpacity
              key={key}
              style={[styles.segmentItem, tab === key && styles.segmentActive]}
              onPress={() => setTab(key)}
              activeOpacity={0.8}
            >
              <Text text={label} size={14} weight="700" color={tab === key ? appColors.text : appColors.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {tab === 'tickets' &&
          (tickets.length === 0 ? (
            <EmptyState
              title="No tickets yet"
              body="Reserve a spot at an event and your tickets will show up here."
              cta="Find something to do"
              onPress={onExplore}
            />
          ) : (
            tickets.map((t) => (
              <TouchableOpacity key={t.id} style={styles.ticketRow} activeOpacity={0.85} onPress={() => onOpenTicket?.(t)}>
                <View style={styles.dateBox}>
                  <Text text={t.event.date.split(' ')[0]} size={20} weight="800" color={appColors.white} />
                  <Text text={(t.event.date.split(' ')[1] || '').slice(0, 3)} size={10} weight="700" color="#8E8E93" />
                </View>
                <View style={{ flex: 1, marginHorizontal: 14 }}>
                  <Text text={t.event.title} size={15} weight="700" color={appColors.text} numberOfLines={1} />
                  <Text
                    text={`${t.quantity} × ${t.type.label} · ${formatPrice(t.total)}`}
                    size={12}
                    color={appColors.textSecondary}
                    style={{ marginTop: 3 }}
                  />
                  <Text text={t.code} size={11} weight="700" color={appColors.accent} style={{ marginTop: 6, letterSpacing: 1 }} />
                </View>
                <ChevronIcon size={13} color={appColors.textLight} />
              </TouchableOpacity>
            ))
          ))}

        {tab === 'saved' &&
          (savedEvents.length === 0 ? (
            <EmptyState
              title="Nothing saved"
              body="Tap the bookmark on any event to keep it here for later."
              cta="Browse events"
              onPress={onExplore}
            />
          ) : (
            savedEvents.map((ev) => (
              <TouchableOpacity key={ev.id} style={styles.savedRow} activeOpacity={0.85} onPress={() => onOpenEvent?.(ev)}>
                <Image source={ev.image} style={styles.thumb} resizeMode="cover" />
                <View style={{ flex: 1, marginHorizontal: 14 }}>
                  <Text text={ev.date} size={12} weight="600" color={appColors.textSecondary} />
                  <Text text={ev.title} size={15} weight="700" color={appColors.text} numberOfLines={2} style={{ marginVertical: 3 }} />
                  <Text text={ev.price} size={13} weight="700" color={appColors.text} />
                </View>
                <TouchableOpacity
                  onPress={() => toggleSaved(ev.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.unsave}
                >
                  <BookmarkIcon size={14} filled color={appColors.accent} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          ))}
      </ScrollView>

      <TabBar active="events" onTabPress={onTabPress} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: appColors.bg },
  header: { paddingHorizontal: 24 },
  segment: {
    flexDirection: 'row',
    marginTop: 20,
    padding: 4,
    borderRadius: radius.md,
    backgroundColor: appColors.surface,
  },
  segmentItem: { flex: 1, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  segmentActive: {
    backgroundColor: appColors.white,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  list: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 140, gap: 12 },
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
  },
  dateBox: {
    width: 58,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: appColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: radius.lg,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
  },
  thumb: { width: 76, height: 76, borderRadius: radius.md, backgroundColor: appColors.surface },
  unsave: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: appColors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 20 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: appColors.gray2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBody: { textAlign: 'center', marginTop: 6, lineHeight: 21 },
});

export default MyEventsScreen;
