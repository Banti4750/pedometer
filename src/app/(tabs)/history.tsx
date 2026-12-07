import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '../../../components/GlassCard';
import { WeeklyChart } from '../../../components/WeeklyChart';
import { colors } from '../../../constants/palette';
import { useSteps } from '../../../hooks/StepCounterContext';
import { getRecentRecords } from '../../../services/storage';
import { DailyRecord } from '../../../types';

const DAYS = 7;

function dayLabel(key: string, today: string): string {
    if (key === today) return 'Today';
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });
}

export default function HistoryScreen() {
    const { today, steps, distance, calories, settings } = useSteps();
    const { width } = useWindowDimensions();
    const [stored, setStored] = useState<DailyRecord[] | null>(null);

    // Reload whenever the tab is focused or the date changes.
    useFocusEffect(
        useCallback(() => {
            let cancelled = false;
            getRecentRecords(DAYS).then((r) => {
                if (!cancelled) setStored(r);
            });
            return () => {
                cancelled = true;
            };
        }, [today])
    );

    // Overlay the live count on today's (possibly lagging) stored record.
    const records = useMemo<DailyRecord[]>(
        () =>
            (stored ?? []).map((r) =>
                r.date === today
                    ? {
                        ...r,
                        steps,
                        distance: Number(distance.toFixed(2)),
                        calories: Math.round(calories),
                    }
                    : r
            ),
        [stored, today, steps, distance, calories]
    );

    const summary = useMemo(() => {
        const active = records.filter((r) => r.steps > 0);
        const total = active.reduce((sum, r) => sum + r.steps, 0);
        return {
            average: active.length ? Math.round(total / active.length) : 0,
            best: active.length ? Math.max(...active.map((r) => r.steps)) : 0,
            goalDays: records.filter((r) => r.steps >= settings.dailyGoal).length,
        };
    }, [records, settings.dailyGoal]);

    const chartWidth = width - 40 - 34; // screen padding + card padding and border

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                <View>
                    <Text style={styles.title}>History</Text>
                    <Text style={styles.subtitle}>Last {DAYS} days</Text>
                </View>

                <View style={styles.row}>
                    <GlassCard style={styles.tile}>
                        <Text style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>
                            {summary.average.toLocaleString()}
                        </Text>
                        <Text style={styles.tileLabel}>daily average</Text>
                    </GlassCard>
                    <GlassCard style={styles.tile}>
                        <Text style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>
                            {summary.best.toLocaleString()}
                        </Text>
                        <Text style={styles.tileLabel}>best day</Text>
                    </GlassCard>
                    <GlassCard style={styles.tile}>
                        <Text style={styles.tileValue}>
                            {summary.goalDays}/{DAYS}
                        </Text>
                        <Text style={styles.tileLabel}>goals hit</Text>
                    </GlassCard>
                </View>

                <GlassCard>
                    <Text style={styles.sectionTitle}>Weekly trend</Text>
                    <WeeklyChart
                        records={records}
                        goal={settings.dailyGoal}
                        today={today}
                        width={chartWidth}
                    />
                </GlassCard>

                <GlassCard style={styles.list}>
                    {[...records].reverse().map((r, i, arr) => {
                        const hit = r.steps >= settings.dailyGoal;
                        return (
                            <View
                                key={r.date}
                                style={[styles.item, i < arr.length - 1 && styles.itemBorder]}
                            >
                                <View style={styles.itemMain}>
                                    <Text style={styles.itemDay}>{dayLabel(r.date, today)}</Text>
                                    <Text style={styles.itemMeta}>
                                        {r.distance.toFixed(2)} km · {r.calories} kcal
                                    </Text>
                                </View>
                                <Text style={styles.itemSteps}>{r.steps.toLocaleString()}</Text>
                                <Text
                                    style={[
                                        styles.itemIcon,
                                        { color: hit ? colors.orange : colors.textMuted },
                                    ]}
                                    accessibilityLabel={hit ? 'Goal reached' : 'Goal not reached'}
                                >
                                    {hit ? '✓' : '○'}
                                </Text>
                            </View>
                        );
                    })}
                </GlassCard>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, gap: 20, paddingBottom: 40 },
    title: { color: colors.text, fontSize: 30, fontWeight: '800' },
    subtitle: { color: colors.textMuted, fontSize: 15, marginTop: 2 },
    row: { flexDirection: 'row', gap: 12 },
    tile: { flex: 1, alignItems: 'center', paddingHorizontal: 8, gap: 4 },
    tileValue: { color: colors.text, fontSize: 22, fontWeight: '700' },
    tileLabel: { color: colors.textMuted, fontSize: 12 },
    sectionTitle: {
        color: colors.text,
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 12,
    },
    list: { paddingVertical: 4 },
    item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    itemBorder: { borderBottomColor: colors.surfaceBorder, borderBottomWidth: 1 },
    itemMain: { flex: 1 },
    itemDay: { color: colors.text, fontSize: 15, fontWeight: '600' },
    itemMeta: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
    itemSteps: { color: colors.text, fontSize: 17, fontWeight: '700' },
    itemIcon: { marginLeft: 10, fontSize: 20, fontWeight: '700' },
});