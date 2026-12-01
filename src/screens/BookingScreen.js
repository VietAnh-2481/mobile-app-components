import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appColors, radius } from '../constants/appColors';
import { Text, Space, Button, ScreenHeader, PlusIcon, FormMessage } from '../components';
import { useApp, TICKET_TYPES, SERVICE_FEE } from '../context/AppContext';
import { parsePrice, formatPrice } from '../data/events';

const MAX_QTY = 10;

export const BookingScreen = ({ event, onNavigateBack, onConfirm }) => {
  const insets = useSafeAreaInsets();
  const { bookTicket, isOffline } = useApp();
  const [error, setError] = useState('');
  const [typeId, setTypeId] = useState('standard');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  if (!event) return null;

  const base = parsePrice(event.price);
  const isFree = base === 0;
  const type = TICKET_TYPES.find((t) => t.id === typeId);
  const unit = base * type.multiplier;
  const subtotal = unit * quantity;
  const fee = isFree ? 0 : Math.round(subtotal * SERVICE_FEE);
  const total = subtotal + fee;

  const handleConfirm = async () => {
    setError('');
    setLoading(true);
    try {
      // Server tính lại giá và tạo vé (offline: tạo vé trong máy)
      const ticket = await bookTicket(event, { quantity, typeId });
      onConfirm?.(ticket);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Reserve" onBack={onNavigateBack} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Tóm tắt sự kiện */}
        <View style={styles.summary}>
          <Image source={event.image} style={styles.thumb} resizeMode="cover" />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text text={event.date} size={12} weight="700" color={appColors.accent} />
            <Text text={event.title} size={15} weight="700" color={appColors.text} numberOfLines={2} style={{ marginVertical: 3 }} />
            <Text text={event.location} size={12} color={appColors.textSecondary} numberOfLines={1} />
          </View>
        </View>

        <Text text="TICKET TYPE" size={11} weight="700" color={appColors.textLight} style={styles.label} />
        {TICKET_TYPES.map((t) => {
          const active = t.id === typeId;
          return (
            <TouchableOpacity
              key={t.id}
              activeOpacity={0.8}
              onPress={() => setTypeId(t.id)}
              style={[styles.option, active && styles.optionActive]}
            >
              <View style={[styles.radio, active && styles.radioActive]}>
                {active && <View style={styles.radioDot} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text text={t.label} size={15} weight="700" color={appColors.text} />
                <Text text={t.note} size={12} color={appColors.textSecondary} />
              </View>
              <Text text={formatPrice(base * t.multiplier)} size={14} weight="700" color={appColors.text} />
            </TouchableOpacity>
          );
        })}

        <Text text="QUANTITY" size={11} weight="700" color={appColors.textLight} style={styles.label} />
        <View style={styles.qtyRow}>
          <Text text="Number of tickets" size={15} color={appColors.text} style={{ flex: 1 }} />
          <TouchableOpacity
            style={[styles.qtyBtn, quantity <= 1 && styles.qtyBtnDisabled]}
            disabled={quantity <= 1}
            onPress={() => setQuantity((q) => q - 1)}
          >
            <View style={styles.minus} />
          </TouchableOpacity>
          <Text text={String(quantity)} size={18} weight="800" color={appColors.text} style={styles.qtyValue} />
          <TouchableOpacity
            style={[styles.qtyBtn, styles.qtyBtnDark, quantity >= MAX_QTY && styles.qtyBtnDisabled]}
            disabled={quantity >= MAX_QTY}
            onPress={() => setQuantity((q) => q + 1)}
          >
            <PlusIcon size={12} color={appColors.white} />
          </TouchableOpacity>
        </View>

        {/* Chi tiết giá */}
        <View style={styles.breakdown}>
          <View style={styles.line}>
            <Text text={`${type.label} × ${quantity}`} size={14} color={appColors.textSecondary} />
            <Text text={formatPrice(subtotal)} size={14} color={appColors.text} />
          </View>
          <View style={styles.line}>
            <Text text="Service fee (3%)" size={14} color={appColors.textSecondary} />
            <Text text={formatPrice(fee)} size={14} color={appColors.text} />
          </View>
          <View style={styles.divider} />
          <View style={styles.line}>
            <Text text="Total" size={16} weight="700" color={appColors.text} />
            <Text text={formatPrice(total)} size={20} weight="800" color={appColors.text} />
          </View>
        </View>

        <Space height={12} />
        <Text
          text="Free cancellation up to 24 hours before the event starts."
          size={12}
          color={appColors.textLight}
          style={{ textAlign: 'center' }}
        />
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <FormMessage text={error} style={{ marginBottom: 10 }} />
        {isOffline && (
          <Text text="Offline mode: this ticket is saved on this phone only." size={12} color={appColors.textLight} style={{ textAlign: 'center', marginBottom: 8 }} />
        )}
        <Button
          text={isFree ? 'Get free ticket' : `Pay ${formatPrice(total)}`}
          onPress={handleConfirm}
          loading={loading}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: appColors.bg },
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
  },
  thumb: { width: 72, height: 72, borderRadius: radius.md, backgroundColor: appColors.surface },
  label: { letterSpacing: 1.5, marginTop: 26, marginBottom: 10, marginLeft: 4 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    marginBottom: 10,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: appColors.border,
    backgroundColor: appColors.white,
  },
  optionActive: { borderColor: appColors.primary },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: appColors.gray2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { borderColor: appColors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: appColors.primary },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: appColors.white,
    borderWidth: 1,
    borderColor: appColors.border,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: appColors.gray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnDark: { backgroundColor: appColors.primary, borderColor: appColors.primary },
  qtyBtnDisabled: { opacity: 0.3 },
  qtyValue: { minWidth: 40, textAlign: 'center' },
  minus: { width: 12, height: 2, borderRadius: 1, backgroundColor: appColors.text },
  breakdown: {
    marginTop: 26,
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: appColors.surface,
    gap: 10,
  },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  divider: { height: 1, backgroundColor: appColors.gray, marginVertical: 4 },
  bottom: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: appColors.bg,
    borderTopWidth: 1,
    borderTopColor: appColors.border,
  },
});

export default BookingScreen;
