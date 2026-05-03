import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useChecklist } from '../store/useChecklist';
import { useSettings } from '../store/useSettings';
import { useTheme } from '../hooks/useTheme';
import type { Template } from '../types';
import { exportChecklist, importChecklist } from '../utils';

const MUTED = '#6b7280';
const ACCENT = '#3b82f6';
const DANGER = '#ef4444';

function SectionHeader({ title }: { title: string }) {
  return (
    <Text className="text-muted text-xs font-semibold uppercase tracking-wider mt-2 mb-2">
      {title}
    </Text>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function SettingsScreen() {
  const { templates, saveAsTemplate, loadTemplate, deleteTemplate } = useChecklist();
  const { settings, updateTheme } = useSettings();
  const { isDark } = useTheme();

  const [showTemplates, setShowTemplates] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [showAboutModal, setShowAboutModal] = useState(false);

  async function handleExport() {
    const result = await exportChecklist();
    if (!result.success) {
      Alert.alert('Export Failed', result.error ?? 'Something went wrong.');
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  function handleImport() {
    Alert.alert('Import Checklist', 'This will replace your current lists. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Import',
        onPress: async () => {
          const result = await importChecklist();
          if (result.success) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Import Complete', 'Your checklist has been updated.');
          } else if (!('canceled' in result)) {
            Alert.alert('Import Failed', result.error ?? 'Something went wrong.');
          }
        },
      },
    ]);
  }

  function handleSaveTemplate() {
    const name = templateName.trim();
    if (!name) return;
    saveAsTemplate(name);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTemplateName('');
    setShowNameModal(false);
  }

  function handleLoadTemplate(template: Template) {
    Alert.alert('Load Template', 'This will replace your current lists. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Load', onPress: () => loadTemplate(template.id) },
    ]);
  }

  function handleDeleteTemplate(template: Template) {
    Alert.alert('Delete Template', `Delete "${template.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTemplate(template.id) },
    ]);
  }

  return (
    <ScrollView
      className="flex-1 px-4"
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* ── TEMPLATES ─────────────────────────────────── */}
      <SectionHeader title="Templates" />
      <View className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-black/10 dark:border-white/10 overflow-hidden mb-2">
        {/* Save Current List */}
        <Pressable
          onPress={() => setShowNameModal(true)}
          className="flex-row items-center px-4 py-3.5 border-b border-black/5 dark:border-white/5"
        >
          <Ionicons name="add-circle-outline" size={22} color={MUTED} />
          <Text className="text-gray-900 dark:text-white text-base flex-1 ml-3">Save Current List as Template</Text>
          <Ionicons name="chevron-forward" size={18} color={MUTED} />
        </Pressable>

        {/* Saved Templates */}
        <Pressable
          onPress={() => setShowTemplates((v) => !v)}
          className="flex-row items-center px-4 py-3.5"
        >
          <Ionicons name="folder-outline" size={22} color={MUTED} />
          <Text className="text-gray-900 dark:text-white text-base flex-1 ml-3">Saved Templates</Text>
          {templates.length > 0 && (
            <View className="rounded-full bg-accent px-2 py-0.5 mr-2">
              <Text className="text-white text-xs">{templates.length}</Text>
            </View>
          )}
          <Ionicons name="chevron-forward" size={18} color={MUTED} />
        </Pressable>
      </View>

      {/* Inline template list */}
      {showTemplates && (
        <View className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-black/10 dark:border-white/10 overflow-hidden mb-6">
          {templates.length === 0 ? (
            <View className="px-4 py-5 items-center">
              <Text className="text-muted text-sm">No saved templates</Text>
            </View>
          ) : (
            templates.map((template, index) => (
              <View
                key={template.id}
                className={`px-4 py-3.5 flex-row items-center${index < templates.length - 1 ? ' border-b border-black/5 dark:border-white/5' : ''}`}
              >
                <View className="flex-1">
                  <Text className="text-gray-900 dark:text-white text-base font-medium">{template.name}</Text>
                  <Text className="text-muted text-xs mt-0.5">{formatDate(template.createdAt)}</Text>
                </View>
                <Pressable onPress={() => handleLoadTemplate(template)} className="px-3 py-1">
                  <Text className="text-accent text-sm font-medium">Load</Text>
                </Pressable>
                <Pressable onPress={() => handleDeleteTemplate(template)} className="px-3 py-1">
                  <Text className="text-danger text-sm font-medium">Delete</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      )}

      {/* spacing after templates section when list is not expanded */}
      {!showTemplates && <View className="mb-6" />}

      {/* ── DATA ──────────────────────────────────────── */}
      <SectionHeader title="Data" />
      <View className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-black/10 dark:border-white/10 overflow-hidden mb-6">
        <Pressable
          onPress={handleImport}
          className="flex-row items-center px-4 py-3.5 border-b border-black/5 dark:border-white/5"
        >
          <Ionicons name="cloud-upload-outline" size={22} color={MUTED} />
          <Text className="text-gray-900 dark:text-white text-base flex-1 ml-3">Import Checklist</Text>
          <Ionicons name="chevron-forward" size={18} color={MUTED} />
        </Pressable>
        <Pressable
          onPress={handleExport}
          className="flex-row items-center px-4 py-3.5"
        >
          <Ionicons name="cloud-download-outline" size={22} color={MUTED} />
          <Text className="text-gray-900 dark:text-white text-base flex-1 ml-3">Export Checklist</Text>
          <Ionicons name="chevron-forward" size={18} color={MUTED} />
        </Pressable>
      </View>

      {/* ── APPEARANCE ────────────────────────────────── */}
      <SectionHeader title="Appearance" />
      <View className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-black/10 dark:border-white/10 overflow-hidden mb-6">
        <View className="flex-row items-center px-4 py-3.5">
          <Ionicons name="moon-outline" size={22} color={MUTED} />
          <Text className="text-gray-900 dark:text-white text-base flex-1 ml-3">Dark Mode</Text>
          <Switch
            value={isDark}
            onValueChange={(val) => updateTheme(val ? 'dark' : 'light')}
            trackColor={{ false: isDark ? '#3a3a3a' : '#d1d5db', true: ACCENT }}
            thumbColor="#ffffff"
          />
        </View>
      </View>

      {/* ── ABOUT ─────────────────────────────────────── */}
      <SectionHeader title="About" />
      <View className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-black/10 dark:border-white/10 overflow-hidden mb-6">
        <Pressable
          onPress={() => setShowAboutModal(true)}
          className="flex-row items-center px-4 py-3.5"
        >
          <Ionicons name="information-circle-outline" size={22} color={MUTED} />
          <Text className="text-gray-900 dark:text-white text-base flex-1 ml-3">About Packed</Text>
          <Ionicons name="chevron-forward" size={18} color={MUTED} />
        </Pressable>
      </View>

      {/* ── Template Name Modal ───────────────────────── */}
      <Modal
        visible={showNameModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNameModal(false)}
      >
        <Pressable
          className={`flex-1 bg-black/60 items-center justify-center px-8 ${isDark ? 'dark' : ''}`}
          onPress={() => setShowNameModal(false)}
        >
          <Pressable
            className="bg-gray-100 dark:bg-[#2a2a2a] w-full rounded-2xl p-6"
            onPress={() => {}}
          >
            <Text className="text-gray-900 dark:text-white text-lg font-bold mb-1">Save as Template</Text>
            <Text className="text-muted text-sm mb-4">Give this template a name</Text>
            <TextInput
              className="bg-gray-200 dark:bg-[#0a0a0a] text-gray-900 dark:text-white text-base px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 mb-4"
              placeholder="e.g. Beach Trip"
              placeholderTextColor={MUTED}
              value={templateName}
              onChangeText={setTemplateName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSaveTemplate}
            />
            <View className="flex-row gap-3">
              <Pressable
                onPress={() => {
                  setTemplateName('');
                  setShowNameModal(false);
                }}
                className="flex-1 py-3 rounded-xl bg-gray-200 dark:bg-[#0a0a0a] items-center"
              >
                <Text className="text-muted text-base font-medium">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveTemplate}
                className="flex-1 py-3 rounded-xl bg-accent items-center"
              >
                <Text className="text-white text-base font-semibold">Save</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── About Modal ───────────────────────────────── */}
      <Modal
        visible={showAboutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAboutModal(false)}
      >
        <Pressable
          className={`flex-1 bg-black/60 items-center justify-center px-8 ${isDark ? 'dark' : ''}`}
          onPress={() => setShowAboutModal(false)}
        >
          <View className="bg-gray-100 dark:bg-[#2a2a2a] w-full rounded-2xl p-6 items-center">
            <Text className="text-gray-900 dark:text-white text-2xl font-bold mb-1">Packed</Text>
            <Text className="text-muted text-sm mb-4">Version 0.1.0</Text>
            <Text className="text-gray-900 dark:text-white text-base text-center mb-2 italic">
              "Nothing left behind."
            </Text>
            <Text className="text-muted text-sm">Made by Daniel Miller</Text>
            <Pressable
              onPress={() => setShowAboutModal(false)}
              className="mt-6 px-8 py-3 rounded-xl bg-gray-200 dark:bg-[#0a0a0a]"
            >
              <Text className="text-gray-900 dark:text-white text-base font-medium">Close</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}
