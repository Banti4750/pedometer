import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../../constants/palette';
import { StepCounterProvider } from '../../hooks/StepCounterContext';

export default function RootLayout() {
  return (
    <StepCounterProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </StepCounterProvider>
  );
}