import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/palette';

interface Props {
    steps: number;
    goal: number;
    percent: number;
}

export function StepCounter({ steps, goal, percent }: Props) {
    const reached = percent >= 100;

    return (
        <View style={styles.container}>
            <Text
                style={styles.steps}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.5}
            >
                {steps.toLocaleString()}
            </Text>
            <Text style={styles.label}>steps</Text>
            <Text style={styles.goal}>of {goal.toLocaleString()}</Text>
            <Text style={[styles.percent, reached && styles.reached]}>
                {reached ? 'Goal reached' : `${percent}%`}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { alignItems: 'center', paddingHorizontal: 40 },
    steps: {
        color: colors.text,
        fontSize: 60,
        fontWeight: '800',
        letterSpacing: -1,
        maxWidth: '100%',
    },
    label: { color: colors.textMuted, fontSize: 16, marginTop: -4 },
    goal: { color: colors.textMuted, fontSize: 14, marginTop: 10 },
    percent: { color: colors.indigo, fontSize: 18, fontWeight: '700', marginTop: 4 },
    reached: { color: colors.orange },
});