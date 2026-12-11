import { useState } from 'react';
// import {
//     Alert,
//     Pressable,
//     ScrollView,
//     StyleSheet,
//     Text,
//     TextInput,
//     View,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { GlassCard } from '../../../components/GlassCard';
import { colors } from '../../../constants/palette';
// import { useSteps } from '../../../hooks/StepCounterContext';
// import { Settings } from '../../../types';

// type Key = keyof Settings;

// interface FieldSpec {
//     key: Key;
//     label: string;
//     unit: string;
//     min: number;
//     max: number;
//     integer: boolean;
//     error: string;
// }

// const FIELDS: FieldSpec[] = [
//     {
//         key: 'dailyGoal',
//         label: 'Daily step goal',
//         unit: 'steps',
//         min: 1000,
//         max: 100000,
//         integer: true,
//         error: 'Enter a whole number from 1,000 to 100,000.',
//     },
//     {
//         key: 'weight',
//         label: 'Weight',
//         unit: 'kg',
//         min: 20,
//         max: 300,
//         integer: false,
//         error: 'Enter a weight from 20 to 300 kg.',
//     },
//     {
//         key: 'strideLength',
//         label: 'Average stride length',
//         unit: 'm',
//         min: 0.3,
//         max: 1.5,
//         integer: false,
//         error: 'Enter a stride length from 0.3 to 1.5 m.',
//     },
// ];

// function parse(text: string, spec: FieldSpec): number | null {
//     const trimmed = text.trim();
//     if (trimmed === '') return null;
//     const n = Number(trimmed.replace(',', '.'));
//     if (!Number.isFinite(n)) return null;
//     if (spec.integer && !Number.isInteger(n)) return null;
//     if (n < spec.min || n > spec.max) return null;
//     return n;
// }

// function toDrafts(s: Settings): Record<Key, string> {
//     return {
//         dailyGoal: String(s.dailyGoal),
//         weight: String(s.weight),
//         strideLength: String(s.strideLength),
//     };
// }

// export default function SettingsScreen() {
//     const { settings, updateSettings, resetData } = useSteps();
//     const [drafts, setDrafts] = useState<Record<Key, string>>(() => toDrafts(settings));
//     const [saving, setSaving] = useState(false);
//     const [saved, setSaved] = useState(false);
//     const [saveError, setSaveError] = useState<string | null>(null);
//     const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

//     // Keep the fields in sync with stored settings (after save or reset).
//     useEffect(() => {
//         setDrafts(toDrafts(settings));
//     }, [settings]);

//     useEffect(
//         () => () => {
//             if (savedTimer.current) clearTimeout(savedTimer.current);
//         },
//         []
//     );

//     const parsed = useMemo(() => {
//         const out: Partial<Settings> = {};
//         for (const spec of FIELDS) {
//             const value = parse(drafts[spec.key], spec);
//             if (value === null) return null;
//             out[spec.key] = value;
//         }
//         return out as Settings;
//     }, [drafts]);

//     const dirty =
//         parsed !== null && FIELDS.some((f) => parsed[f.key] !== settings[f.key]);
//     const canSave = dirty && !saving;

//     const onChange = (key: Key, text: string) => {
//         setSaved(false);
//         setSaveError(null);
//         setDrafts((d) => ({ ...d, [key]: text }));
//     };

//     const onSave = async () => {
//         if (!parsed) return;
//         setSaving(true);
//         setSaveError(null);
//         try {
//             await updateSettings(parsed);
//             setSaved(true);
//             if (savedTimer.current) clearTimeout(savedTimer.current);
//             savedTimer.current = setTimeout(() => setSaved(false), 2000);
//         } catch (e) {
//             console.warn('[settings] Failed to save', e);
//             setSaveError('Could not save your settings. Please try again.');
//         } finally {
//             setSaving(false);
//         }
//     };

//     const onReset = () => {
//         Alert.alert(
//             'Reset all data?',
//             "This deletes your step history and restores the default settings. This can't be undone.",
//             [
//                 { text: 'Cancel', style: 'cancel' },
//                 {
//                     text: 'Reset',
//                     style: 'destructive',
//                     onPress: async () => {
//                         try {
//                             await resetData();
//                         } catch (e) {
//                             console.warn('[settings] Failed to reset', e);
//                             Alert.alert('Reset failed', 'Your data could not be cleared. Please try again.');
//                         }
//                     },
//                 },
//             ]
//         );
//     };

//     return (
//         <SafeAreaView style={styles.container} edges={['top']}>
//             <ScrollView
//                 contentContainerStyle={styles.content}
//                 keyboardShouldPersistTaps="handled"
//             >
//                 <Text style={styles.title}>Settings</Text>

//                 <GlassCard style={styles.card}>
//                     {FIELDS.map((spec) => {
//                         const text = drafts[spec.key];
//                         const invalid = text.trim() !== '' && parse(text, spec) === null;
//                         return (
//                             <View key={spec.key} style={styles.field}>
//                                 <Text style={styles.label}>{spec.label}</Text>
//                                 <View style={[styles.inputRow, invalid && styles.inputInvalid]}>
//                                     <TextInput
//                                         style={styles.input}
//                                         value={text}
//                                         onChangeText={(t) => onChange(spec.key, t)}
//                                         keyboardType={spec.integer ? 'number-pad' : 'decimal-pad'}
//                                         placeholderTextColor={colors.textMuted}
//                                         selectionColor={colors.indigo}
//                                         maxLength={8}
//                                         accessibilityLabel={spec.label}
//                                     />
//                                     <Text style={styles.unit}>{spec.unit}</Text>
//                                 </View>
//                                 {invalid && <Text style={styles.error}>{spec.error}</Text>}
//                             </View>
//                         );
//                     })}

//                     <Pressable
//                         onPress={onSave}
//                         disabled={!canSave}
//                         accessibilityRole="button"
//                         accessibilityState={{ disabled: !canSave }}
//                         style={[styles.saveButton, !canSave && styles.saveDisabled]}
//                     >
//                         <Text style={styles.saveText}>
//                             {saving ? 'Saving…' : saved ? 'Saved' : 'Save changes'}
//                         </Text>
//                     </Pressable>
//                     {saveError && <Text style={styles.error}>{saveError}</Text>}

//                     <Text style={styles.note}>
//                         New weight and stride values update today's distance and calories
//                         right away. Past days keep the values they were saved with.
//                     </Text>
//                 </GlassCard>

//                 <GlassCard style={styles.card}>
//                     <Text style={styles.sectionTitle}>About tracking</Text>
//                     <Text style={styles.body}>
//                         Steps are counted while the app is open or briefly in the
//                         background. Steps taken while the app is fully closed are not
//                         counted, and battery optimization on some phones can stop updates
//                         sooner. Distance and calories are estimates based on your stride
//                         length and weight.
//                     </Text>
//                 </GlassCard>

//                 <GlassCard style={styles.card}>
//                     <Text style={styles.sectionTitle}>Data</Text>
//                     <Text style={styles.body}>
//                         Everything is stored on this device only. Resetting removes your
//                         history and settings.
//                     </Text>
//                     <Pressable
//                         onPress={onReset}
//                         accessibilityRole="button"
//                         style={styles.resetButton}
//                     >
//                         <Text style={styles.resetText}>Reset all data</Text>
//                     </Pressable>
//                 </GlassCard>
//             </ScrollView>
//         </SafeAreaView>
//     );
// }

// const styles = StyleSheet.create({
//     container: { flex: 1, backgroundColor: colors.background },
//     content: { padding: 20, gap: 20, paddingBottom: 40 },
//     title: { color: colors.text, fontSize: 30, fontWeight: '800' },
//     card: { gap: 14 },
//     field: { gap: 6 },
//     label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
//     inputRow: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         borderRadius: 12,
//         borderWidth: 1,
//         borderColor: colors.surfaceBorder,
//         backgroundColor: 'rgba(255, 255, 255, 0.04)',
//         paddingHorizontal: 14,
//     },
//     inputInvalid: { borderColor: colors.orange },
//     input: { flex: 1, color: colors.text, fontSize: 18, fontWeight: '600', paddingVertical: 12 },
//     unit: { color: colors.textMuted, fontSize: 14, marginLeft: 8 },
//     error: { color: colors.orange, fontSize: 13 },
//     saveButton: {
//         backgroundColor: colors.indigo,
//         borderRadius: 12,
//         paddingVertical: 14,
//         alignItems: 'center',
//     },
//     saveDisabled: { opacity: 0.4 },
//     saveText: { color: '#fff', fontSize: 16, fontWeight: '700' },
//     note: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
//     sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
//     body: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
//     resetButton: {
//         borderRadius: 12,
//         borderWidth: 1,
//         borderColor: colors.orange,
//         paddingVertical: 12,
//         alignItems: 'center',
//     },
//     resetText: { color: colors.orange, fontSize: 15, fontWeight: '700' },
// });


import { useEffect, useMemo, useRef } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '../../../components/GlassCard';
import { useSteps } from '../../../hooks/StepCounterContext';
import { Settings } from '../../../types';

export { ErrorBoundary } from 'expo-router';

type Key = keyof Settings;

interface FieldSpec {
    key: Key;
    label: string;
    unit: string;
    min: number;
    max: number;
    integer: boolean;
    error: string;
}

const FIELDS: FieldSpec[] = [
    { key: 'dailyGoal', label: 'Daily step goal', unit: 'steps', min: 1000, max: 100000, integer: true, error: 'Enter a whole number from 1,000 to 100,000.' },
    { key: 'weight', label: 'Weight', unit: 'kg', min: 20, max: 300, integer: false, error: 'Enter a weight from 20 to 300 kg.' },
    { key: 'strideLength', label: 'Average stride length', unit: 'm', min: 0.3, max: 1.5, integer: false, error: 'Enter a stride length from 0.3 to 1.5 m.' },
];

function parse(text: string, spec: FieldSpec): number | null {
    const trimmed = text.trim();
    if (trimmed === '') return null;
    const n = Number(trimmed.replace(',', '.'));
    if (!Number.isFinite(n)) return null;
    if (spec.integer && !Number.isInteger(n)) return null;
    if (n < spec.min || n > spec.max) return null;
    return n;
}

function toDrafts(s: Settings): Record<Key, string> {
    return {
        dailyGoal: String(s.dailyGoal),
        weight: String(s.weight),
        strideLength: String(s.strideLength),
    };
}

// TEMPORARY: remove once the native module is proven.
function SensorDebug() {
    const [text, setText] = useState('Not read yet');

    const run = async () => {
        try {
            // require() inside the handler so a load failure shows as text, not a crash
            const StepSensor = require('../../../modules/step-sensor');
            const lines = [
                `module loaded: ${StepSensor.isNativeLoaded()}`,
                `sensor available: ${StepSensor.isSensorAvailable()}`,
            ];
            const granted = await StepSensor.requestPermission();
            lines.push(`permission: ${granted}`);
            if (granted) lines.push(`total since boot: ${await StepSensor.readTotalSteps()}`);
            setText(lines.join('\n'));
        } catch (e) {
            setText(`error: ${String(e)}`);
        }
    };

    return (
        <GlassCard style={{ gap: 10 }}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>Sensor debug</Text>
            <Text style={{ color: colors.textMuted }}>{text}</Text>
            <Pressable
                onPress={run}
                style={{ backgroundColor: colors.indigo, borderRadius: 12, padding: 12, alignItems: 'center' }}
            >
                <Text style={{ color: '#fff', fontWeight: '700' }}>Read sensor</Text>
            </Pressable>
        </GlassCard>
    );
}

export default function SettingsScreen() {
    const { settings, updateSettings, resetData } = useSteps();
    const [drafts, setDrafts] = useState<Record<Key, string>>(() => toDrafts(settings));
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        setDrafts(toDrafts(settings));
    }, [settings]);

    useEffect(
        () => () => {
            if (savedTimer.current) clearTimeout(savedTimer.current);
        },
        []
    );

    const parsed = useMemo(() => {
        const out: Partial<Settings> = {};
        for (const spec of FIELDS) {
            const value = parse(drafts[spec.key], spec);
            if (value === null) return null;
            out[spec.key] = value;
        }
        return out as Settings;
    }, [drafts]);

    const dirty = parsed !== null && FIELDS.some((f) => parsed[f.key] !== settings[f.key]);
    const canSave = dirty && !saving;

    const onChange = (key: Key, text: string) => {
        setSaved(false);
        setSaveError(null);
        setDrafts((d) => ({ ...d, [key]: text }));
    };

    const onSave = async () => {
        if (!parsed) return;
        setSaving(true);
        setSaveError(null);
        try {
            await updateSettings(parsed);
            setSaved(true);
            if (savedTimer.current) clearTimeout(savedTimer.current);
            savedTimer.current = setTimeout(() => setSaved(false), 2000);
        } catch (e) {
            console.warn('[settings] Failed to save', e);
            setSaveError('Could not save your settings. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const onReset = () => {
        Alert.alert(
            'Reset all data?',
            "This deletes your step history and restores the default settings. This can't be undone.",
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reset',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await resetData();
                        } catch (e) {
                            console.warn('[settings] Failed to reset', e);
                            Alert.alert('Reset failed', 'Your data could not be cleared. Please try again.');
                        }
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <Text style={styles.title}>Settings</Text>

                <GlassCard style={styles.card}>
                    {FIELDS.map((spec) => {
                        const text = drafts[spec.key];
                        const invalid = text.trim() !== '' && parse(text, spec) === null;
                        return (
                            <View key={spec.key} style={styles.field}>
                                <Text style={styles.label}>{spec.label}</Text>
                                <View style={[styles.inputRow, invalid && styles.inputInvalid]}>
                                    <TextInput
                                        style={styles.input}
                                        value={text}
                                        onChangeText={(t) => onChange(spec.key, t)}
                                        keyboardType={spec.integer ? 'number-pad' : 'decimal-pad'}
                                        placeholderTextColor={colors.textMuted}
                                        selectionColor={colors.indigo}
                                        maxLength={8}
                                        accessibilityLabel={spec.label}
                                    />
                                    <Text style={styles.unit}>{spec.unit}</Text>
                                </View>
                                {invalid && <Text style={styles.error}>{spec.error}</Text>}
                            </View>
                        );
                    })}

                    <Pressable
                        onPress={onSave}
                        disabled={!canSave}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: !canSave }}
                        style={[styles.saveButton, !canSave && styles.saveDisabled]}
                    >
                        <Text style={styles.saveText}>{saving ? 'Saving…' : saved ? 'Saved' : 'Save changes'}</Text>
                    </Pressable>
                    {saveError && <Text style={styles.error}>{saveError}</Text>}

                    <Text style={styles.note}>
                        New weight and stride values update today's distance and calories
                        right away. Past days keep the values they were saved with.
                    </Text>
                </GlassCard>

                <SensorDebug />

                <GlassCard style={styles.card}>
                    <Text style={styles.sectionTitle}>About tracking</Text>
                    <Text style={styles.body}>
                        Steps are counted while the app is open or briefly in the
                        background. Steps taken while the app is fully closed are not
                        counted, and battery optimization on some phones can stop updates
                        sooner. Distance and calories are estimates based on your stride
                        length and weight.
                    </Text>
                </GlassCard>

                <GlassCard style={styles.card}>
                    <Text style={styles.sectionTitle}>Data</Text>
                    <Text style={styles.body}>
                        Everything is stored on this device only. Resetting removes your
                        history and settings.
                    </Text>
                    <Pressable onPress={onReset} accessibilityRole="button" style={styles.resetButton}>
                        <Text style={styles.resetText}>Reset all data</Text>
                    </Pressable>
                </GlassCard>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, gap: 20, paddingBottom: 40 },
    title: { color: colors.text, fontSize: 30, fontWeight: '800' },
    card: { gap: 14 },
    field: { gap: 6 },
    label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.surfaceBorder,
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
        paddingHorizontal: 14,
    },
    inputInvalid: { borderColor: colors.orange },
    input: { flex: 1, color: colors.text, fontSize: 18, fontWeight: '600', paddingVertical: 12 },
    unit: { color: colors.textMuted, fontSize: 14, marginLeft: 8 },
    error: { color: colors.orange, fontSize: 13 },
    saveButton: { backgroundColor: colors.indigo, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
    saveDisabled: { opacity: 0.4 },
    saveText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    note: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
    sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
    body: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
    resetButton: { borderRadius: 12, borderWidth: 1, borderColor: colors.orange, paddingVertical: 12, alignItems: 'center' },
    resetText: { color: colors.orange, fontSize: 15, fontWeight: '700' },
});