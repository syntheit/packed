import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetTextInput,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import * as Haptics from 'expo-haptics';
import { useChecklist } from '../store/useChecklist';
import { useTheme } from '../hooks/useTheme';
import { getEmojiForText } from '../constants/emoji-map';
import type { ChecklistItem, ListType } from '../types';

interface Props {
  listType: ListType;
  isOpen: boolean;
  onClose: () => void;
  editingItem?: ChecklistItem;
  onSave?: (updates: { text: string; emoji: string; group?: string }) => void;
}

export default function AddItemSheet({
  listType,
  isOpen,
  onClose,
  editingItem,
  onSave,
}: Props) {
  const { addItem, toPack, toDo } = useChecklist();
  const { isDark } = useTheme();
  const items = listType === 'toPack' ? toPack : toDo;

  const [text, setText] = useState('');
  const [group, setGroup] = useState('');
  const [emoji, setEmoji] = useState('📦');

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['55%'], []);

  const isEditMode = editingItem != null;

  const existingGroups = useMemo(() => {
    const groups = new Set(items.filter((i) => i.group).map((i) => i.group!));
    return Array.from(groups);
  }, [items]);

  // Pre-fill fields when entering edit mode
  useEffect(() => {
    if (editingItem) {
      setText(editingItem.text);
      setEmoji(editingItem.emoji);
      setGroup(editingItem.group ?? '');
    }
  }, [editingItem]);

  // Present/dismiss based on isOpen prop
  const prevOpenRef = useRef(false);
  React.useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      bottomSheetRef.current?.present();
    } else if (!isOpen && prevOpenRef.current) {
      bottomSheetRef.current?.dismiss();
    }
    prevOpenRef.current = isOpen;
  }, [isOpen]);

  // Reset to defaults when sheet closes (not in edit mode)
  const handleDismiss = useCallback(() => {
    if (!isEditMode) {
      setText('');
      setGroup('');
      setEmoji('📦');
    }
    onClose();
  }, [isEditMode, onClose]);

  const handleTextChange = useCallback(
    (value: string) => {
      setText(value);
      // Only auto-suggest emoji in add mode
      if (!isEditMode) {
        setEmoji(getEmojiForText(value));
      }
    },
    [isEditMode],
  );

  const handleAdd = useCallback(() => {
    if (!text.trim()) return;

    if (isEditMode && onSave) {
      onSave({ text: text.trim(), emoji, group: group.trim() || undefined });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClose();
    } else {
      addItem(listType, text.trim(), emoji, group.trim() || undefined);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setText('');
      setGroup('');
      setEmoji('📦');
    }
  }, [listType, text, emoji, group, isEditMode, onSave, onClose, addItem]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    [],
  );

  const isDisabled = text.trim().length === 0;

  const colors = isDark
    ? {
        sheetBg: '#1a1a1a',
        inputBg: '#2a2a2a',
        text: '#ffffff',
        muted: '#6b7280',
        chipBg: '#2a2a2a',
        indicator: '#6b7280',
      }
    : {
        sheetBg: '#f0f0f0',
        inputBg: '#e5e7eb',
        text: '#111827',
        muted: '#6b7280',
        chipBg: '#e5e7eb',
        indicator: '#9ca3af',
      };

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      snapPoints={snapPoints}
      onDismiss={handleDismiss}
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: colors.sheetBg }}
      handleIndicatorStyle={{ backgroundColor: colors.indicator }}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
    >
      <BottomSheetView style={styles.content}>
        {/* Mode label */}
        <Text style={[styles.modeLabel, { color: colors.muted }]}>
          {isEditMode ? 'Edit Item' : 'Add Item'}
        </Text>

        {/* Emoji preview */}
        <View style={styles.emojiContainer}>
          <Text style={styles.emojiPreview}>{emoji}</Text>
        </View>

        {/* Item name input */}
        <BottomSheetTextInput
          style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text }]}
          placeholder="Item name..."
          placeholderTextColor={colors.muted}
          value={text}
          onChangeText={handleTextChange}
          autoFocus
        />

        {/* Group input */}
        <Text style={[styles.label, { color: colors.muted }]}>Group (optional)</Text>
        <BottomSheetTextInput
          style={[styles.input, styles.inputSecondary, { backgroundColor: colors.inputBg, color: colors.text }]}
          placeholder="e.g. Toiletries, Clothes..."
          placeholderTextColor={colors.muted}
          value={group}
          onChangeText={setGroup}
        />

        {/* Group suggestion chips */}
        {existingGroups.length > 0 && (
          <View style={styles.chipRow}>
            {existingGroups.map((g) => (
              <Pressable
                key={g}
                onPress={() => setGroup(g)}
                style={[
                  styles.chip,
                  { backgroundColor: group === g ? '#3b82f6' : colors.chipBg },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: group === g ? '#ffffff' : colors.muted },
                  ]}
                >
                  {g}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Submit button */}
        <Pressable
          onPress={handleAdd}
          disabled={isDisabled}
          style={[styles.addButton, isDisabled && styles.addButtonDisabled]}
        >
          <Text style={styles.addButtonText}>
            {isEditMode ? 'Save Changes' : 'Add Item'}
          </Text>
        </Pressable>
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  modeLabel: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  emojiContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  emojiPreview: {
    fontSize: 48,
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 12,
  },
  inputSecondary: {
    fontSize: 15,
  },
  label: {
    fontSize: 13,
    marginBottom: 6,
    marginLeft: 4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipText: {
    fontSize: 13,
  },
  addButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  addButtonDisabled: {
    opacity: 0.5,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
