import { useColorScheme } from 'react-native';
import { useSettings } from '../store/useSettings';

export function useTheme() {
  const { settings } = useSettings();
  const systemScheme = useColorScheme();

  const resolvedTheme =
    settings.theme === 'system' ? (systemScheme ?? 'dark') : settings.theme;

  return { resolvedTheme, isDark: resolvedTheme === 'dark' };
}
