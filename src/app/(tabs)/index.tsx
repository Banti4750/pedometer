import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityStats } from '../../../components/ActivityStats';
import { ProgressCircle } from '../../../components/ProgressCircle';
import { StatusBanner } from '../../../components/StatusBanner';
import { StepCounter } from '../../../components/StepCounter';
import { colors } from '../../../constants/palette';
import { useSteps } from '../../../hooks/StepCounterContext';


function formatDateKey(key: string): string {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    });
}

export default function HomeScreen() {
    const {
        status,
        today,
        steps,
        settings,
        percent,
        progress,
        distance,
        calories,
        remaining,
        retry,
        openSystemSettings,
    } = useSteps();
    const { width } = useWindowDimensions();
    const ringSize = Math.min(width - 64, 320);



    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                <View>
                    <Text style={styles.title}>Today</Text>
                    <Text style={styles.date}>{formatDateKey(today)}</Text>
                </View>

                <StatusBanner
                    status={status}
                    onRetry={retry}
                    onOpenSettings={openSystemSettings}
                />

                <View style={styles.ring}>
                    <ProgressCircle progress={progress} size={ringSize}>
                        <StepCounter steps={steps} goal={settings.dailyGoal} percent={percent} />
                    </ProgressCircle>
                </View>

                {/* <AccelerometerTest /> */}

                <ActivityStats
                    distanceKm={distance}
                    calories={calories}
                    remaining={remaining}
                />
            </ScrollView>
        </SafeAreaView>
    );
}





const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, gap: 24, paddingBottom: 40 },
    title: { color: colors.text, fontSize: 30, fontWeight: '800' },
    date: { color: colors.textMuted, fontSize: 15, marginTop: 2 },
    ring: { alignItems: 'center' },
});