import { ref, computed } from 'vue'
import type { Phase, SwipeResult } from './types'
import { SPEED_MIN_S, SPEED_MAX_S } from './types'
import type { useTimer } from './useTimer'

export function useGameState(
  difficulty: () => number,
  maxTries: () => number,
  maxPlayTime: () => number,
  timer: ReturnType<typeof useTimer>,
  emit: (event: 'win' | 'lose') => void,
) {
  const phase = ref<Phase>('idle')
  const tries = ref(0)
  const swipeResult = ref<SwipeResult>('none')
  const timeWindow = ref({ min: 0, max: 0 })
  const lastSwipeMs = ref<number | null>(null)

  // ---------------------------------------------------------------------------
  // Computed
  // ---------------------------------------------------------------------------
  const triesLeft = computed(() => maxTries() - tries.value)

  const greenZoneStyle = computed(() => {
    const { min, max } = timeWindow.value
    const range = SPEED_MAX_S - SPEED_MIN_S
    const leftPct = ((SPEED_MAX_S - max) / range) * 100
    const rightPct = ((SPEED_MAX_S - min) / range) * 100
    return {
      left: `${Math.max(0, leftPct)}%`,
      width: `${Math.max(2, rightPct - leftPct)}%`,
    }
  })

  const needleStyle = computed(() => {
    if (lastSwipeMs.value === null) return { display: 'none' }
    const t = lastSwipeMs.value / 1000
    const range = SPEED_MAX_S - SPEED_MIN_S
    const pos = ((SPEED_MAX_S - t) / range) * 100
    return { display: 'block', left: `${Math.max(0, Math.min(100, pos))}%` }
  })

  const resultLabel = computed(() => {
    if (swipeResult.value === 'success') return 'Perfekt!'
    if (swipeResult.value === 'too_fast') return 'Zu schnell!'
    if (swipeResult.value === 'too_slow') return 'Zu langsam!'
    return ''
  })

  // ---------------------------------------------------------------------------
  // Time window generation
  // ---------------------------------------------------------------------------
  function generateTimeWindow() {
    const diff = Math.max(1, Math.min(5, Math.round(difficulty())))
    const sizes = [2.0, 1.3, 0.8, 0.45, 0.2]
    const size = sizes[diff - 1]
    const half = size / 2
    const centerMin = SPEED_MIN_S + half + 0.2
    const centerMax = SPEED_MAX_S - half - 0.2
    const center = centerMin + Math.random() * Math.max(0, centerMax - centerMin)
    return { min: center - half, max: center + half }
  }

  // ---------------------------------------------------------------------------
  // Game lifecycle
  // ---------------------------------------------------------------------------
  function startGame() {
    tries.value = 0
    swipeResult.value = 'none'
    lastSwipeMs.value = null
    timeWindow.value = generateTimeWindow()
    phase.value = 'playing'
    timer.start(maxPlayTime(), () => loseGame('time'))
  }

  function onSwipeComplete(elapsedMs: number) {
    const elapsedS = elapsedMs / 1000
    lastSwipeMs.value = elapsedMs

    if (elapsedS >= timeWindow.value.min && elapsedS <= timeWindow.value.max) {
      swipeResult.value = 'success'
      winGame()
    } else {
      swipeResult.value = elapsedS < timeWindow.value.min ? 'too_fast' : 'too_slow'
      failAttempt()
    }
  }

  function failAttempt() {
    tries.value++
    phase.value = 'feedback'
    timer.pause()

    setTimeout(() => {
      if (phase.value !== 'feedback') return
      if (tries.value >= maxTries()) {
        loseGame('tries')
      } else {
        swipeResult.value = 'none'
        lastSwipeMs.value = null
        phase.value = 'playing'
        timer.resume()
      }
    }, 2000)
  }

  function winGame() {
    timer.stop()
    phase.value = 'victory'
    emit('win')
  }

  function loseGame(_reason: 'time' | 'tries') {
    timer.stop()
    phase.value = 'gameover'
    emit('lose')
  }

  function quitGame() {
    timer.stop()
    phase.value = 'idle'
  }

  return {
    phase,
    tries,
    swipeResult,
    triesLeft,
    greenZoneStyle,
    needleStyle,
    resultLabel,
    startGame,
    onSwipeComplete,
    quitGame,
  }
}
