import { SafeAreaView } from 'react-native-safe-area-context';
import ChecklistScreen from '../../src/components/ChecklistScreen';

export default function ToPackScreen() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-[#0a0a0a]" edges={['top']}>
      <ChecklistScreen listType="toPack" title="To Pack" />
    </SafeAreaView>
  );
}
