import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Image,
  StatusBar,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appColors, radius } from '../constants/appColors';
import { Text, ArrowIcon } from '../components';

const { width, height } = Dimensions.get('window');

const onboardingData = [
  {
    id: '1',
    kicker: 'Go out more',
    title: 'Your city has\nplans tonight.',
    description: 'Live gigs, night markets, art classes — handpicked around Saigon and refreshed every day.',
    image: require('../../img/events/party.jpg'),
  },
  {
    id: '2',
    kicker: 'Never miss out',
    title: 'Save it once,\nwe will remind you.',
    description: 'Bookmark what catches your eye and get a quiet nudge an hour before doors open.',
    image: require('../../img/events/dance.jpg'),
  },
  {
    id: '3',
    kicker: 'Close by',
    title: 'Find what is\njust around the corner.',
    description: 'Open the map, pick a pin and get there in minutes.',
    image: require('../../img/events/cycling.jpg'),
  },
];

export const OnboardingScreen = ({ onFinish }) => {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const isLast = currentIndex === onboardingData.length - 1;

  const handleScroll = (event) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  const handleNext = () => {
    if (!isLast) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
      setCurrentIndex(currentIndex + 1);
    } else {
      onFinish?.();
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.slide}>
      <View style={styles.imageCard}>
        <Image source={item.image} style={styles.image} resizeMode="cover" />
      </View>

      <View style={styles.textBlock}>
        <Text text={item.kicker.toUpperCase()} size={12} weight="700" color={appColors.accent} style={styles.kicker} />
        <Text text={item.title} size={30} weight="800" color={appColors.text} style={styles.title} />
        <Text text={item.description} size={15} color={appColors.textSecondary} style={styles.description} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Top bar: step counter + skip */}
      <View style={[styles.topBar, { paddingTop: insets.top + 16 }]}>
        <Text
          text={`0${currentIndex + 1}`}
          size={14}
          weight="700"
          color={appColors.text}
        />
        <Text text={` / 0${onboardingData.length}`} size={14} color={appColors.textLight} style={{ flex: 1 }} />
        {!isLast && (
          <TouchableOpacity onPress={() => onFinish?.()} activeOpacity={0.6}>
            <Text text="Skip" size={14} weight="600" color={appColors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={onboardingData}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        keyExtractor={(item) => item.id}
      />

      {/* Bottom: segmented progress + round next button */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.segments}>
          {onboardingData.map((_, i) => (
            <View
              key={i}
              style={[styles.segment, i <= currentIndex && styles.segmentActive]}
            />
          ))}
        </View>

        <TouchableOpacity
          onPress={handleNext}
          activeOpacity={0.85}
          style={[styles.nextBtn, isLast && styles.nextBtnWide]}
        >
          {isLast ? (
            <Text text="Get started" size={15} weight="600" color={appColors.white} />
          ) : null}
          <ArrowIcon size={18} color={appColors.white} />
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingBottom: 8,
  },
  slide: {
    width,
    paddingHorizontal: 28,
    paddingTop: 12,
  },
  imageCard: {
    height: height * 0.44,
    borderRadius: radius.xl,
    backgroundColor: appColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  textBlock: {
    marginTop: 32,
  },
  kicker: {
    letterSpacing: 2,
    marginBottom: 12,
  },
  title: {
    lineHeight: 38,
    letterSpacing: -0.8,
  },
  description: {
    marginTop: 14,
    lineHeight: 23,
    maxWidth: 320,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 12,
  },
  segments: {
    flexDirection: 'row',
    gap: 6,
  },
  segment: {
    width: 22,
    height: 3,
    borderRadius: 2,
    backgroundColor: appColors.gray,
  },
  segmentActive: {
    backgroundColor: appColors.primary,
  },
  nextBtn: {
    height: 58,
    minWidth: 58,
    borderRadius: 29,
    backgroundColor: appColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  nextBtnWide: {
    paddingHorizontal: 24,
  },
});

export default OnboardingScreen;
