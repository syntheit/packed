import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

interface Props {
  groupName: string;
  itemCount: number;
  checkedCount: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export default function ChecklistGroup({
  groupName,
  itemCount,
  checkedCount,
  isExpanded,
  onToggleExpand,
}: Props) {
  const rotation = useSharedValue(isExpanded ? 180 : 0);

  useEffect(() => {
    rotation.value = withTiming(isExpanded ? 180 : 0, { duration: 200 });
  }, [isExpanded, rotation]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Pressable
      onPress={onToggleExpand}
      className="flex-row items-center justify-between py-3 px-1 mt-4 border-t border-black/5 dark:border-white/5"
    >
      <View className="flex-row items-center">
        <Text className="text-muted text-sm font-semibold uppercase tracking-wider">
          {groupName}
        </Text>
        <Text className="text-muted text-sm ml-2">
          {checkedCount}/{itemCount}
        </Text>
      </View>
      <Animated.View style={chevronStyle}>
        <Text className="text-muted text-sm">▼</Text>
      </Animated.View>
    </Pressable>
  );
}
