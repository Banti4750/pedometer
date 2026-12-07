import { StyleSheet, View } from 'react-native';
import Svg, {
    Defs,
    Line,
    LinearGradient,
    Rect,
    Stop,
    Text as SvgText,
} from 'react-native-svg';
import { colors } from '../constants/palette';
import { DailyRecord } from '../types';

interface Props {
    records: DailyRecord[]; // oldest first
    goal: number;
    today: string;
    width: number;
    height?: number;
}

const LABEL_AREA = 24;
const TOP_PADDING = 8;
const BAR_RADIUS = 8;

function weekdayLabel(key: string): string {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short' });
}

export function WeeklyChart({ records, goal, today, width, height = 190 }: Props) {
    const count = records.length;
    if (count === 0 || width <= 0) return <View style={{ width, height }} />;

    const plotHeight = height - LABEL_AREA - TOP_PADDING;
    const maxSteps = Math.max(goal, ...records.map((r) => r.steps), 1);
    const scaleMax = maxSteps * 1.1;

    const slot = width / count;
    const barWidth = Math.min(32, slot * 0.6);
    const baseY = TOP_PADDING + plotHeight;
    const goalY = baseY - (goal / scaleMax) * plotHeight;

    return (
        <View style={styles.wrap}>
            <Svg width={width} height={height}>
                <Defs>
                    <LinearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={colors.orange} />
                        <Stop offset="1" stopColor={colors.indigo} />
                    </LinearGradient>
                </Defs>

                {records.map((r, i) => {
                    const x = i * slot + (slot - barWidth) / 2;
                    const barHeight = (Math.min(r.steps, scaleMax) / scaleMax) * plotHeight;
                    const isToday = r.date === today;

                    return (
                        <View key={r.date}>
                            <Rect
                                x={x}
                                y={TOP_PADDING}
                                width={barWidth}
                                height={plotHeight}
                                rx={BAR_RADIUS}
                                fill={colors.track}
                            />
                            {barHeight > 0 && (
                                <Rect
                                    x={x}
                                    y={baseY - Math.max(barHeight, BAR_RADIUS)}
                                    width={barWidth}
                                    height={Math.max(barHeight, BAR_RADIUS)}
                                    rx={BAR_RADIUS}
                                    fill="url(#bar)"
                                    opacity={isToday ? 1 : 0.75}
                                />
                            )}
                            <SvgText
                                x={x + barWidth / 2}
                                y={height - 6}
                                fontSize={11}
                                fontWeight={isToday ? '700' : '400'}
                                fill={isToday ? colors.text : colors.textMuted}
                                textAnchor="middle"
                            >
                                {weekdayLabel(r.date)}
                            </SvgText>
                        </View>
                    );
                })}

                <Line
                    x1={0}
                    x2={width}
                    y1={goalY}
                    y2={goalY}
                    stroke={colors.textMuted}
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    opacity={0.7}
                />
            </Svg>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { alignItems: 'center' },
});