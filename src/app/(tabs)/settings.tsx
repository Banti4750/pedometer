import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../../constants/palette';

export default function Screen() {
    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.text}>History</Text>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
    text: { color: colors.text, fontSize: 20 },
});