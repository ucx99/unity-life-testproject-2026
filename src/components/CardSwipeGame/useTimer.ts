import { ref } from 'vue'

export function useTimer() {
  const timeLeft = ref(0)
  const timerPaused = ref(false)

  let timerId: number | null = null
  let timerOrigin = 0
  let elapsedBeforePause = 0
  let maxDuration = 0
  let onExpire: (() => void) | null = null

  function start(seconds: number, expireCallback: () => void) {
    _clearInterval()
    maxDuration = seconds
    onExpire = expireCallback
    timeLeft.value = seconds
    elapsedBeforePause = 0
    timerPaused.value = false
    timerOrigin = Date.now()
    _tick()
  }

  function pause() {
    elapsedBeforePause += (Date.now() - timerOrigin) / 1000
    _clearInterval()
    timerPaused.value = true
  }

  function resume() {
    timerPaused.value = false
    timerOrigin = Date.now()
    _tick()
  }

  function stop() {
    _clearInterval()
    timerPaused.value = false
  }

  function _clearInterval() {
    if (timerId !== null) {
      clearInterval(timerId)
      timerId = null
    }
  }

  function _tick() {
    timerId = window.setInterval(() => {
      const elapsed = elapsedBeforePause + (Date.now() - timerOrigin) / 1000
      timeLeft.value = Math.max(0, maxDuration - elapsed)
      if (timeLeft.value <= 0) onExpire?.()
    }, 50)
  }

  return { timeLeft, timerPaused, start, pause, resume, stop }
}
