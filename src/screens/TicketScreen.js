import React from 'react';
import { View, StyleSheet, ScrollView, Image, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appColors, radius } from '../constants/appColors';
import { Text, Button, ScreenHeader } from '../components';
import { formatPrice } from '../data/events';

const QR_SIZE = 21;

// Sinh lưới ô vuông "giống QR" ổn định theo mã vé (chỉ để minh hoạ, không phải QR thật)
const buildPattern = (code) => {
  let seed = 0;
  for (let i = 0; i < code.length; i += 1) seed = (seed * 31 + code.charCodeAt(i)) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const isFinder = (r, c) => {
    const inBox = (r0, c0) => r >= r0 && r < r0 + 7 && c >= c0 && c < c0 + 7;
    return inBox(0, 0) || inBox(0, QR_SIZE - 7) || inBox(QR_SIZE - 7, 0);
  };
  // 3 ô định vị ở góc: viền ngoài 7x7 + lõi 3x3
  const finderCell = (r, c) => {
    const lr = r < 7 ? r : r - (QR_SIZE - 7);
    const lc = c < 7 ? c : c - (QR_SIZE - 7);
    const edge = lr === 0 || lr === 6 || lc === 0 || lc === 6;
    const core = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
    return edge || core;
  };
  return Array.from({ length: QR_SIZE }, (_, r) =>
    Array.from({ length: QR_SIZE }, (__, c) => (isFinder(r, c) ? finderCell(r, c) : rand() > 0.52))
  );
};

const QRCode = ({ code, size = 168 }) => {
  const cell = size / QR_SIZE;
  const grid = buildPattern(code);
  return (
    <View style={{ width: size, height: size }}>
      {grid.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {row.map((on, c) => (
            <View
              key={c}
              style={{ width: cell, height: cell, backgroundColor: on ? appColors.primary : 'transparent' }}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const Field = ({ label, value, align = 'left' }) => (
  <View style={{ flex: 1, alignItems: align === 'right' ? 'flex-end' : 'flex-start' }}>
    <Text text={label} size={10} weight="700" color={appColors.textLight} style={{ letterSpacing: 1.5 }} />
    <Text text={value} size={14} weight="700" color={appColors.text} style={{ marginTop: 4 }} numberOfLines={1} />
  </View>
);

export const TicketScreen = ({ ticket, onNavigateBack, onDone, onViewAll }) => {
  const insets = useSafeAreaInsets();
  if (!ticket) return null;
  const { event } = ticket;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Your ticket" onBack={onNavigateBack} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.success}>
          <View style={styles.check}>
            <Text text="✓" size={16} weight="800" color={appColors.white} />
          </View>
          <Text text="You're in! Show this at the door." size={14} weight="600" color={appColors.text} />
        </View>

        <View style={styles.ticket}>
          <Image source={event.image} style={styles.cover} resizeMode="cover" />
          <View style={styles.body}>
            <Text text={event.tag?.toUpperCase()} size={10} weight="700" color={appColors.accent} style={{ letterSpacing: 1.5 }} />
            <Text text={event.title} size={20} weight="800" color={appColors.text} style={styles.title} />
            <View style={styles.row}>
              <Field label="DATE" value={event.date} />
              <Field label="TIME" value={(event.time || '').split(' - ')[0]} align="right" />
            </View>
            <View style={styles.row}>
              <Field label="PLACE" value={event.location} />
            </View>
            <View style={styles.row}>
              <Field label="TICKET" value={`${ticket.quantity} × ${ticket.type.label}`} />
              <Field label="PAID" value={formatPrice(ticket.total)} align="right" />
            </View>
          </View>

          {/* Đường xé vé */}
          <View style={styles.perforation}>
            <View style={[styles.notch, styles.notchLeft]} />
            <View style={styles.dashes}>
              {Array.from({ length: 22 }).map((_, i) => (
                <View key={i} style={styles.dash} />
              ))}
            </View>
            <View style={[styles.notch, styles.notchRight]} />
          </View>

          <View style={styles.stub}>
            <QRCode code={ticket.code} />
            <Text text={ticket.code} size={15} weight="800" color={appColors.text} style={styles.code} />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <Button type="outline" text="My tickets" onPress={onViewAll} style={{ flex: 1 }} />
        <Button text="Done" onPress={onDone} style={{ flex: 1 }} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: appColors.bg },
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  success: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: '#EAF6F0',
    marginBottom: 16,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: appColors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticket: {
    borderRadius: radius.xl - 4,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
    overflow: 'hidden',
  },
  cover: { width: '100%', height: 140, backgroundColor: appColors.surface },
  body: { padding: 20, gap: 14 },
  title: { lineHeight: 26, marginTop: -6 },
  row: { flexDirection: 'row', gap: 16 },
  perforation: { flexDirection: 'row', alignItems: 'center', height: 24 },
  notch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: appColors.bg,
    borderWidth: 1,
    borderColor: appColors.border,
  },
  notchLeft: { marginLeft: -13 },
  notchRight: { marginRight: -13 },
  dashes: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8 },
  dash: { width: 6, height: 1.5, backgroundColor: appColors.gray2 },
  stub: { alignItems: 'center', paddingVertical: 24 },
  code: { marginTop: 14, letterSpacing: 2 },
  bottom: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: appColors.border,
    backgroundColor: appColors.bg,
  },
});

export default TicketScreen;
