import React, { useCallback } from 'react';
import { Text, View } from 'react-native';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { ChecklistItem, ListType } from '../types';

interface Props {
  items: ChecklistItem[];
  onReorder: (reorderedItems: ChecklistItem[]) => void;
  listType: ListType;
}

function DraggableRow({
  item,
  drag,
  isActive,
}: RenderItemParams<ChecklistItem>) {
  const handleDrag = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    drag();
  }, [drag]);

  return (
    <ScaleDecorator activeScale={1.03}>
      <View
        className={`bg-white dark:bg-[#1a1a1a] rounded-xl p-4 mb-2 border border-black/10 dark:border-white/10 flex-row items-center ${
          isActive ? 'opacity-90' : ''
        }`}
      >
        <Text className="text-xl w-8 text-center">{item.emoji}</Text>
        <Text className="text-base flex-1 ml-2 text-gray-900 dark:text-white">{item.text}</Text>
        <View onTouchStart={handleDrag} className="pl-4 pr-1">
          <Ionicons name="reorder-three" size={24} color="#6b7280" />
        </View>
      </View>
    </ScaleDecorator>
  );
}

export default function DraggableChecklist({
  items,
  onReorder,
}: Props) {
  const renderItem = useCallback(
    (params: RenderItemParams<ChecklistItem>) => <DraggableRow {...params} />,
    [],
  );

  const keyExtractor = useCallback((item: ChecklistItem) => item.id, []);

  const handleDragEnd = useCallback(
    ({ data }: { data: ChecklistItem[] }) => {
      const updated = data.map((item, index) => ({
        ...item,
        sortOrder: index,
      }));
      onReorder(updated);
    },
    [onReorder],
  );

  return (
    <DraggableFlatList
      data={items}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      onDragEnd={handleDragEnd}
      containerStyle={{ flex: 1 }}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 140 }}
    />
  );
}
