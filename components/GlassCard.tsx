import { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '../constants/palette';

interface Props {
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
}

export function GlassCard({ children, style }: Props) {
    return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderColor: colors.surfaceBorder,
        borderWidth: 1,
        borderRadius: 20,
        padding: 16,
    },
});