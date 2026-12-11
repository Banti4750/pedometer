package expo.modules.stepsensor

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Handler
import android.os.Looper
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.atomic.AtomicBoolean

class StepSensorModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("StepSensor")

    Function("isAvailable") {
      sensorManager()?.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null
    }

    AsyncFunction("getTotalSteps") { promise: Promise ->
      readOnce(promise)
    }
  }

  private fun sensorManager(): SensorManager? =
    appContext.reactContext?.getSystemService(Context.SENSOR_SERVICE) as? SensorManager

  /** Reads the cumulative step count since boot once, then stops listening. */
  private fun readOnce(promise: Promise) {
    val manager = sensorManager()
    if (manager == null) {
      promise.reject("E_NO_CONTEXT", "Sensor service is not available", null)
      return
    }
    val sensor = manager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER)
    if (sensor == null) {
      promise.reject("E_UNAVAILABLE", "This device has no step counter sensor", null)
      return
    }

    val handler = Handler(Looper.getMainLooper())
    val done = AtomicBoolean(false)
    lateinit var listener: SensorEventListener

    val timeout = Runnable {
      if (done.compareAndSet(false, true)) {
        manager.unregisterListener(listener)
        promise.reject("E_TIMEOUT", "No step counter reading received", null)
      }
    }

    listener = object : SensorEventListener {
      override fun onSensorChanged(event: SensorEvent) {
        if (done.compareAndSet(false, true)) {
          handler.removeCallbacks(timeout)
          manager.unregisterListener(this)
          promise.resolve(event.values[0].toDouble())
        }
      }

      override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
    }

    val registered = manager.registerListener(
      listener,
      sensor,
      SensorManager.SENSOR_DELAY_NORMAL,
      handler
    )
    if (!registered) {
      done.set(true)
      promise.reject(
        "E_REGISTER_FAILED",
        "Could not listen to the step counter. Is the activity permission granted?",
        null
      )
      return
    }
    handler.postDelayed(timeout, 3000)
  }
}