import React, { useCallback } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import ContextMenu from 'react-native-context-menu-view';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import type { ChecklistItem as ChecklistItemType } from '../types';

interface Props {
  item: ChecklistItemType;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function ChecklistItem({ item, onToggle, onEdit, onDelete }: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withTiming(0.98, { duration: 75 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withTiming(1, { duration: 75 });
  }, [scale]);

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  }, [onToggle]);

  const handleDeleteConfirm = useCallback(() => {
    Alert.alert(
      'Delete item?',
      `Remove "${item.text}" from your list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            onDelete();
          },
        },
      ],
    );
  }, [item.text, onDelete]);

  return (
    <Animated.View style={animatedStyle}>
      <ContextMenu
        actions={[
          { title: 'Edit', systemIcon: 'pencil' },
          { title: 'Delete', systemIcon: 'trash', destructive: true },
        ]}
        onPress={(e) => {
          if (e.nativeEvent.name === 'Edit') {
            onEdit();
          } else if (e.nativeEvent.name === 'Delete') {
            handleDeleteConfirm();
          }
        }}
        borderRadius={12}
      >
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          className="bg-white dark:bg-[#1a1a1a] rounded-xl p-4 mb-2 border border-black/10 dark:border-white/10 flex-row items-center"
        >
          {/* Checkbox */}
          <View
            className={`w-6 h-6 rounded-full items-center justify-center ${
              item.checked ? 'bg-accent' : 'border-2 border-gray-300 dark:border-muted'
            }`}
          >
            {item.checked && (
              <Text className="text-white text-xs font-bold">✓</Text>
            )}
          </View>

          {/* Emoji */}
          <Text className="text-xl w-8 text-center ml-3">{item.emoji}</Text>

          {/* Item text */}
          <Text
            className={`text-base flex-1 ml-2 ${
              item.checked
                ? 'text-gray-400 dark:text-white/50 line-through'
                : 'text-gray-900 dark:text-white'
            }`}
          >
            {item.text}
          </Text>
        </Pressable>
      </ContextMenu>
    </Animated.View>
  );
}
