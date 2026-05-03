import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, View } from 'react-native';
import SettingsScreen from '../../src/components/SettingsScreen';

export default function SettingsTab() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-[#0a0a0a]" edges={['top']}>
      <View className="px-4 pt-4 pb-2">
        <Text className="text-gray-900 dark:text-white text-3xl font-bold">Settings</Text>
      </View>
      <SettingsScreen />
    </SafeAreaView>
  );
}
