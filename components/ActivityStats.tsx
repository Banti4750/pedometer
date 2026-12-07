import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/palette';
import { GlassCard } from './GlassCard';

type IconName = 'distance' | 'calories' | 'remaining';

const iconGlyphs: Record<IconName, string> = {
    distance: '↗',
    calories: '♨',
    remaining: '⚑',
};

interface Props {
    distanceKm: number;
    calories: number;
    remaining: number;
}

function Stat({
    icon,
    value,
    unit,
    tint,
}: {
    icon: IconName;
    value: string;
    unit: string;
    tint: string;
}) {
    return (
        <GlassCard style={styles.tile}>
            <Text style={[styles.icon, { color: tint }]}>{iconGlyphs[icon]}</Text>
            <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
                {value}
            </Text>
            <Text style={styles.unit}>{unit}</Text>
        </GlassCard>
    );
}

export function ActivityStats({ distanceKm, calories, remaining }: Props) {
    return (
        <View style={styles.row}>
            <Stat
                icon="distance"
                value={distanceKm.toFixed(2)}
                unit="km"
                tint={colors.indigo}
            />
            <Stat
                icon="calories"
                value={Math.round(calories).toLocaleString()}
                unit="kcal"
                tint={colors.orange}
            />
            <Stat
                icon="remaining"
                value={remaining.toLocaleString()}
                unit="steps left"
                tint={colors.indigo}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', gap: 12 },
    tile: { flex: 1, alignItems: 'center', paddingHorizontal: 8, gap: 4 },
    icon: { fontSize: 22 },
    value: { color: colors.text, fontSize: 22, fontWeight: '700', marginTop: 6 },
    unit: { color: colors.textMuted, fontSize: 12 },
});