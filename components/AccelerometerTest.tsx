
import { Accelerometer } from "expo-sensors";
import { useEffect, useRef, useState } from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function AccelerometerTest() {
    const [steps, setSteps] = useState(0);
    const [acceleration, setAcceleration] = useState(0);

    const gravity = useRef({ x: 0, y: 0, z: 0 });
    const armed = useRef(true);
    const lastStepTime = useRef(0);

    useEffect(() => {
        Accelerometer.setUpdateInterval(100);

        const subscription = Accelerometer.addListener((data) => {
            const { x, y, z } = data;

            // 1. Estimate gravity using a low-pass filter
            const alpha = 0.8;

            gravity.current.x =
                alpha * gravity.current.x + (1 - alpha) * x;

            gravity.current.y =
                alpha * gravity.current.y + (1 - alpha) * y;

            gravity.current.z =
                alpha * gravity.current.z + (1 - alpha) * z;

            // 2. Remove gravity from acceleration
            const lx = x - gravity.current.x;
            const ly = y - gravity.current.y;
            const lz = z - gravity.current.z;

            // 3. Calculate linear acceleration magnitude
            const magnitude = Math.sqrt(
                lx * lx + ly * ly + lz * lz
            );

            setAcceleration(magnitude);

            // 4. Step detection thresholds (in g)
            const STEP_THRESHOLD = 0.18;
            const RESET_THRESHOLD = 0.08;
            const MIN_STEP_INTERVAL = 300;

            const now = Date.now();

            // 5. Detect a step
            if (
                magnitude > STEP_THRESHOLD &&
                armed.current &&
                now - lastStepTime.current > MIN_STEP_INTERVAL
            ) {
                setSteps((prev) => prev + 1);

                lastStepTime.current = now;
                armed.current = false;
            }

            // 6. Rearm after acceleration settles
            if (magnitude < RESET_THRESHOLD) {
                armed.current = true;
            }
        });

        return () => subscription.remove();
    }, []);

    const resetSteps = () => {
        setSteps(0);
        lastStepTime.current = 0;
        armed.current = true;
    };

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Accelerometer Pedometer</Text>

            <Text style={styles.label}>Detected Steps</Text>
            <Text style={styles.steps}>{steps}</Text>

            <Text style={styles.label}>Linear Acceleration</Text>
            <Text style={styles.acceleration}>
                {acceleration.toFixed(3)} g
            </Text>

            <Pressable style={styles.button} onPress={resetSteps}>
                <Text style={styles.buttonText}>Reset Steps</Text>
            </Pressable>

            <Text style={styles.info}>
                Walk naturally while holding your phone to test step detection.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#10111A",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    heading: {
        fontSize: 24,
        color: "white",
        fontWeight: "bold",
        marginBottom: 40,
    },
    label: {
        color: "#A1A1AA",
        fontSize: 16,
        marginTop: 20,
    },
    steps: {
        fontSize: 76,
        fontWeight: "bold",
        color: "#818CF8",
    },
    acceleration: {
        fontSize: 30,
        color: "#F97316",
        marginTop: 10,
    },
    button: {
        backgroundColor: "#4F46E5",
        paddingHorizontal: 35,
        paddingVertical: 15,
        borderRadius: 12,
        marginTop: 35,
    },
    buttonText: {
        color: "white",
        fontWeight: "bold",
        fontSize: 16,
    },
    info: {
        color: "#A1A1AA",
        textAlign: "center",
        marginTop: 25,
    },
});
