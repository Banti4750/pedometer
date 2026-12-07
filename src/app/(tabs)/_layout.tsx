import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors } from '../../../constants/palette';

function icon(name: 'home' | 'bar-chart' | 'settings') {
    const glyphs = { home: '⌂', 'bar-chart': '▥', settings: '⚙' };
    return ({ color, size }: { color: string; size: number; focused: boolean }) => (
        <Text style={{ color, fontSize: size }}>{glyphs[name]}</Text>
    );
}

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                sceneStyle: { backgroundColor: colors.background },
                tabBarActiveTintColor: colors.indigo,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: {
                    backgroundColor: 'rgba(12, 12, 18, 0.96)',
                    borderTopColor: colors.surfaceBorder,
                    borderTopWidth: 1,
                },
                tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
            }}
        >
            <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home') }} />
            <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: icon('bar-chart') }} />
            <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon('settings') }} />
        </Tabs>
    );
}