import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/palette';
import { TrackerStatus } from '../types';
import { GlassCard } from './GlassCard';

interface Props {
    status: TrackerStatus;
    onRetry: () => void;
    onOpenSettings: () => void;
}

export function StatusBanner({ status, onRetry, onOpenSettings }: Props) {
    if (status === 'tracking' || status === 'loading') return null;

    const denied = status === 'permission-denied';

    return (
        <GlassCard style={styles.card}>
            <Text style={styles.title}>
                {denied ? 'Step tracking is off' : 'Step sensor unavailable'}
            </Text>
            <Text style={styles.body}>
                {denied
                    ? 'Allow physical activity access so the app can count your steps. If the prompt no longer appears, enable it in system settings.'
                    : 'This device or environment does not report a step counter, so steps cannot be tracked here.'}
            </Text>
            <View style={styles.actions}>
                <Pressable
                    style={[styles.button, styles.primary]}
                    onPress={onRetry}
                    accessibilityRole="button"
                >
                    <Text style={styles.primaryText}>Try again</Text>
                </Pressable>
                {denied && (
                    <Pressable
                        style={[styles.button, styles.secondary]}
                        onPress={onOpenSettings}
                        accessibilityRole="button"
                    >
                        <Text style={styles.secondaryText}>Open settings</Text>
                    </Pressable>
                )}
            </View>
        </GlassCard>
    );
}

const styles = StyleSheet.create({
    card: { borderColor: colors.orange, gap: 8 },
    title: { color: colors.text, fontSize: 16, fontWeight: '700' },
    body: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
    actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
    button: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 },
    primary: { backgroundColor: colors.indigo },
    primaryText: { color: '#fff', fontWeight: '700' },
    secondary: { borderColor: colors.surfaceBorder, borderWidth: 1 },
    secondaryText: { color: colors.text, fontWeight: '600' },
});