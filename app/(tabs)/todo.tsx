import { SafeAreaView } from 'react-native-safe-area-context';
import ChecklistScreen from '../../src/components/ChecklistScreen';

export default function TodoScreen() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-[#0a0a0a]" edges={['top']}>
      <ChecklistScreen listType="toDo" title="To Do" />
    </SafeAreaView>
  );
}
