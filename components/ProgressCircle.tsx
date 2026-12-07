import { colors } from '../constants/palette';
import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
    /** 0 to 1. Values outside the range are clamped. */
    progress: number;
    size?: number;
    strokeWidth?: number;
    children?: ReactNode;
}

export function ProgressCircle({
    progress,
    size = 280,
    strokeWidth = 18,
    children,
}: Props) {
    const clamped = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const center = size / 2;

    const anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(anim, {
            toValue: clamped,
            duration: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false, // SVG props can't use the native driver
        }).start();
    }, [clamped, anim]);

    const strokeDashoffset = anim.interpolate({
        inputRange: [0, 1],
        outputRange: [circumference, 0],
    });

    return (
        <View style={{ width: size, height: size }}>
            <Svg width={size} height={size}>
                <Defs>
                    <LinearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0" stopColor={colors.indigo} />
                        <Stop offset="1" stopColor={colors.orange} />
                    </LinearGradient>
                </Defs>

                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={colors.track}
                    strokeWidth={strokeWidth}
                    fill="none"
                />

                {clamped > 0 && (
                    <AnimatedCircle
                        cx={center}
                        cy={center}
                        r={radius}
                        stroke="url(#ring)"
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray={`${circumference} ${circumference}`}
                        strokeDashoffset={strokeDashoffset}
                        rotation={-90}
                        origin={`${center}, ${center}`}
                    />
                )}
            </Svg>
            <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
        </View>
    );
}

const styles = StyleSheet.create({
    center: { alignItems: 'center', justifyContent: 'center' },
});