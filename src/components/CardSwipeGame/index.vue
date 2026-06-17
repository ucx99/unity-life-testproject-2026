<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import { useTimer } from './useTimer'
import { useGameState } from './useGameState'
import ScreenIdle from './ScreenIdle.vue'
import ScreenPlay from './ScreenPlay.vue'
import ScreenResult from './ScreenResult.vue'

// Props define the initial values; config is mutable during the idle screen.
const props = withDefaults(
  defineProps<{
    difficulty?: number
    maxTries?: number
    maxPlayTime?: number
  }>(),
  {
    difficulty: 5,
    maxTries: 10,
    maxPlayTime: 30,
  },
)

const emit = defineEmits<{ win: []; lose: [] }>()

// ---------------------------------------------------------------------------
// Internal mutable config — edited on the start screen before each game
// ---------------------------------------------------------------------------
const difficulty  = ref(props.difficulty)
const maxTries    = ref(props.maxTries)
const maxPlayTime = ref(props.maxPlayTime)

// ---------------------------------------------------------------------------
// Composables
// ---------------------------------------------------------------------------
const timer = useTimer()

const game = useGameState(
  () => difficulty.value,
  () => maxTries.value,
  () => maxPlayTime.value,
  timer,
  (event) => emit(event),
)

// ---------------------------------------------------------------------------
// Signal CardReader to snap back after a failed attempt
// ---------------------------------------------------------------------------
const resetKey = ref(0)

watch(game.phase, (newPhase, oldPhase) => {
  if (oldPhase === 'feedback' && newPhase === 'playing') {
    resetKey.value++
  }
})

onUnmounted(timer.stop)
</script>

<template>
  <div class="game-root">

    <ScreenIdle
      v-if="game.phase.value === 'idle'"
      v-model:difficulty="difficulty"
      v-model:max-tries="maxTries"
      v-model:max-play-time="maxPlayTime"
      @start="game.startGame"
    />

    <ScreenPlay
      v-else-if="game.phase.value === 'playing' || game.phase.value === 'feedback'"
      :phase="game.phase.value"
      :tries="game.tries.value"
      :max-tries="maxTries"
      :tries-left="game.triesLeft.value"
      :time-left="timer.timeLeft.value"
      :max-play-time="maxPlayTime"
      :timer-paused="timer.timerPaused.value"
      :swipe-result="game.swipeResult.value"
      :result-label="game.resultLabel.value"
      :green-zone-style="game.greenZoneStyle.value"
      :needle-style="game.needleStyle.value"
      :reset-key="resetKey"
      @swipe-complete="game.onSwipeComplete"
      @quit="game.quitGame"
    />

    <ScreenResult
      v-else
      :phase="game.phase.value"
      :tries="game.tries.value"
      :max-tries="maxTries"
      :time-left="timer.timeLeft.value"
      @restart="game.startGame"
      @quit="game.quitGame"
    />

  </div>
</template>

<style scoped>
.game-root {
  width: 100%;
  max-width: 620px;
}
</style>
