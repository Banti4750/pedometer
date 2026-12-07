import { createContext, ReactNode, useContext } from 'react';
import { StepCounterState, useStepCounter } from './useStepCounter';

const StepCounterContext = createContext<StepCounterState | null>(null);

export function StepCounterProvider({ children }: { children: ReactNode }) {
    const value = useStepCounter();
    return (
        <StepCounterContext.Provider value={value}>
            {children}
        </StepCounterContext.Provider>
    );
}

export function useSteps(): StepCounterState {
    const value = useContext(StepCounterContext);
    if (!value) throw new Error('useSteps must be used inside <StepCounterProvider>');
    return value;
}