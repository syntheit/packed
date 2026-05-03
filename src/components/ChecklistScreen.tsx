import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useChecklist } from '../store/useChecklist';
import type { ChecklistItem as ChecklistItemType, ListType } from '../types';
import ChecklistItem from './ChecklistItem';
import ChecklistGroup from './ChecklistGroup';
import FloatingActionButton from './FloatingActionButton';
import AddItemSheet from './AddItemSheet';
import DraggableChecklist from './DraggableChecklist';

interface Props {
  listType: ListType;
  title: string;
}

export default function ChecklistScreen({ listType, title }: Props) {
  const { toPack, toDo, toggleItem, uncheckAll, updateItem, deleteItem, reorderItems } =
    useChecklist();
  const items = listType === 'toPack' ? toPack : toDo;

  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ChecklistItemType | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    new Set(),
  );

  const toggleGroup = useCallback((group: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) {
        next.delete(group);
      } else {
        next.add(group);
      }
      return next;
    });
  }, []);

  const { ungrouped, groups } = useMemo(() => {
    const ungrouped: ChecklistItemType[] = [];
    const groupMap = new Map<string, ChecklistItemType[]>();

    for (const item of items) {
      if (item.group) {
        const list = groupMap.get(item.group) ?? [];
        list.push(item);
        groupMap.set(item.group, list);
      } else {
        ungrouped.push(item);
      }
    }

    ungrouped.sort((a, b) => a.sortOrder - b.sortOrder);

    const groups = Array.from(groupMap.entries()).map(
      ([name, groupItems]) => ({
        name,
        items: groupItems.sort((a, b) => a.sortOrder - b.sortOrder),
      }),
    );

    return { ungrouped, groups };
  }, [items]);

  const sortedFlatItems = useMemo(
    () => [...items].sort((a, b) => a.sortOrder - b.sortOrder),
    [items],
  );

  const hasChecked = items.some((i) => i.checked);

  const handleUncheckAll = useCallback(() => {
    Alert.alert(
      'Uncheck all items?',
      'This will uncheck every item in the list.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Uncheck All',
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            uncheckAll(listType);
          },
        },
      ],
    );
  }, [listType, uncheckAll]);

  const handleEdit = useCallback((item: ChecklistItemType) => {
    setEditingItem(item);
    setIsAddSheetOpen(true);
  }, []);

  const handleSave = useCallback(
    (updates: { text: string; emoji: string; group?: string }) => {
      if (editingItem) {
        updateItem(listType, editingItem.id, updates);
        setEditingItem(null);
      }
    },
    [editingItem, listType, updateItem],
  );

  const handleSheetClose = useCallback(() => {
    setIsAddSheetOpen(false);
    setEditingItem(null);
  }, []);

  const handleReorder = useCallback(
    (reorderedItems: ChecklistItemType[]) => {
      reorderItems(listType, reorderedItems);
    },
    [listType, reorderItems],
  );

  const header = (
    <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
      <Text className="text-gray-900 dark:text-white text-3xl font-bold">{title}</Text>
      {items.length > 0 && (
        <Pressable onPress={() => setIsEditMode((v) => !v)}>
          <Text
            className={`text-base ${isEditMode ? 'text-accent font-semibold' : 'text-muted'}`}
          >
            {isEditMode ? 'Done' : 'Edit'}
          </Text>
        </Pressable>
      )}
    </View>
  );

  if (items.length === 0) {
    return (
      <View className="flex-1">
        {header}
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-6xl mb-4">
            {listType === 'toPack' ? '🎒' : '✅'}
          </Text>
          <Text className="text-gray-900 dark:text-white text-xl font-semibold mb-2">
            No items yet
          </Text>
          <Text className="text-muted text-base text-center">
            Tap + to add your first item
          </Text>
        </View>
        <FloatingActionButton onPress={() => setIsAddSheetOpen(true)} />
        <AddItemSheet
          listType={listType}
          isOpen={isAddSheetOpen}
          onClose={handleSheetClose}
          editingItem={editingItem ?? undefined}
          onSave={handleSave}
        />
      </View>
    );
  }

  if (isEditMode) {
    return (
      <View className="flex-1">
        {header}
        <DraggableChecklist
          items={sortedFlatItems}
          onReorder={handleReorder}
          listType={listType}
        />
      </View>
    );
  }

  return (
    <View className="flex-1">
      {header}
      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        {ungrouped.map((item) => (
          <ChecklistItem
            key={item.id}
            item={item}
            onToggle={() => toggleItem(listType, item.id)}
            onEdit={() => handleEdit(item)}
            onDelete={() => deleteItem(listType, item.id)}
          />
        ))}

        {groups.map((group) => {
          const isExpanded = !collapsedGroups.has(group.name);
          const checkedCount = group.items.filter((i) => i.checked).length;
          return (
            <View key={group.name}>
              <ChecklistGroup
                groupName={group.name}
                itemCount={group.items.length}
                checkedCount={checkedCount}
                isExpanded={isExpanded}
                onToggleExpand={() => toggleGroup(group.name)}
              />
              {isExpanded &&
                group.items.map((item) => (
                  <ChecklistItem
                    key={item.id}
                    item={item}
                    onToggle={() => toggleItem(listType, item.id)}
                    onEdit={() => handleEdit(item)}
                    onDelete={() => deleteItem(listType, item.id)}
                  />
                ))}
            </View>
          );
        })}

        {hasChecked && (
          <Pressable onPress={handleUncheckAll} className="items-center py-6">
            <Text className="text-muted text-base">Uncheck All</Text>
          </Pressable>
        )}
      </ScrollView>
      <FloatingActionButton onPress={() => setIsAddSheetOpen(true)} />
      <AddItemSheet
        listType={listType}
        isOpen={isAddSheetOpen}
        onClose={handleSheetClose}
        editingItem={editingItem ?? undefined}
        onSave={handleSave}
      />
    </View>
  );
}
