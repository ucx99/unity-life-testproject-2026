<script setup lang="ts">
import { computed } from 'vue'
import type { Phase, SwipeResult } from './types'
import CardReader from './CardReader.vue'

const props = defineProps<{
  phase: Phase
  tries: number
  maxTries: number
  triesLeft: number
  timeLeft: number
  maxPlayTime: number
  timerPaused: boolean
  swipeResult: SwipeResult
  resultLabel: string
  greenZoneStyle: { left: string; width: string }
  needleStyle: Record<string, string>
  resetKey: number
}>()

defineEmits<{ swipeComplete: [elapsedMs: number]; quit: [] }>()

const timeLeftPct = computed(() => (props.timeLeft / props.maxPlayTime) * 100)
</script>

<template>
  <div class="panel">

    <!-- ── Topbar ─────────────────────────────────────────────────── -->
    <div class="topbar">
      <button class="btn-abort" @click="$emit('quit')">← Abbrechen</button>
    </div>

    <!-- ── Status bar ──────────────────────────────────────────────── -->
    <div class="status-bar">
      <div class="status-block">
        <span class="status-block__label">Versuche</span>
        <div class="tries-row">
          <span
            v-for="i in Math.min(maxTries, 12)"
            :key="i"
            class="try-dot"
            :class="{ 'try-dot--used': i <= tries }"
          />
          <span v-if="maxTries > 12" class="tries-overflow">+{{ maxTries - 12 }}</span>
        </div>
        <span class="status-block__value">{{ triesLeft }} übrig</span>
      </div>

      <div class="status-block status-block--right">
        <span class="status-block__label">
          Zeit
          <span v-if="timerPaused" class="pause-badge">Pause</span>
        </span>
        <span
          class="status-block__value status-block__value--timer"
          :class="{ 'is-warn': timeLeft < 10 && !timerPaused }"
        >
          {{ timeLeft.toFixed(1) }}s
        </span>
      </div>
    </div>

    <!-- ── Time progress ───────────────────────────────────────────── -->
    <div class="time-track">
      <div
        class="time-fill"
        :style="{ width: timeLeftPct + '%' }"
        :class="{ 'time-fill--warn': timeLeft < 10 }"
      />
    </div>

    <!-- ── Speed guide ─────────────────────────────────────────────── -->
    <div class="speed-section">
      <div class="speed-header">
        <span class="speed-side-label">Langsam</span>
        <span class="speed-center-label">Geschwindigkeit</span>
        <span class="speed-side-label">Schnell</span>
      </div>
      <div class="speed-bar">
        <div class="speed-zone" :style="greenZoneStyle" />
        <div
          class="speed-needle"
          :style="needleStyle"
          :class="{ 'speed-needle--fail': swipeResult === 'too_fast' || swipeResult === 'too_slow' }"
        />
      </div>
    </div>

    <!-- ── Card reader ─────────────────────────────────────────────── -->
    <CardReader
      :swipe-result="swipeResult"
      :reset-key="resetKey"
      @swipe-complete="$emit('swipeComplete', $event)"
    />

    <!-- ── Feedback ────────────────────────────────────────────────── -->
    <div class="feedback-area">
      <p v-if="swipeResult === 'none'" class="instruction">
        <span class="instruction__arrow">&#9654;</span>
        Karte klicken &amp; in die <strong>grüne Zone</strong> schieben
      </p>
      <div
        v-else
        class="result-banner"
        :class="{
          'result-banner--success': swipeResult === 'success',
          'result-banner--fail': swipeResult !== 'success',
        }"
      >
        <span class="result-banner__icon">{{ swipeResult === 'success' ? '✓' : '✗' }}</span>
        <div class="result-banner__body">
          <span class="result-banner__text">{{ resultLabel }}</span>
          <span v-if="swipeResult !== 'success'" class="result-banner__sub">
            {{ triesLeft }} Versuch{{ triesLeft !== 1 ? 'e' : '' }} verbleibend
          </span>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.panel {
  width: 100%;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 20px;
  padding: 36px 32px;
  display: flex;
  flex-direction: column;
  gap: 28px;
  box-shadow: 0 12px 40px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04) inset;
}

/* Topbar */
.topbar {
  display: flex;
  align-items: center;
  padding-bottom: 4px;
  border-bottom: 1px solid #21262d;
}

.btn-abort {
  background: none;
  border: none;
  font-size: 14px;
  font-weight: 500;
  color: #8b949e;
  cursor: pointer;
  padding: 4px 0;
  transition: color 0.15s;
}

.btn-abort:hover { color: #f85149; }

/* Status bar */
.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.status-block { display: flex; flex-direction: column; gap: 8px; }
.status-block--right { align-items: flex-end; }

.status-block__label {
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.3px;
  color: #8b949e;
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-block__value {
  font-size: 34px;
  font-weight: 800;
  color: #e6edf3;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.status-block__value--timer { font-size: 38px; }

.status-block__value.is-warn {
  color: #f85149;
  animation: pulse 0.6s ease-in-out infinite alternate;
}

@keyframes pulse {
  from { opacity: 1; }
  to   { opacity: 0.45; }
}

.pause-badge {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
  color: #f0a040;
  background: rgba(240,160,64,0.12);
  border: 1px solid rgba(240,160,64,0.3);
  border-radius: 4px;
  padding: 2px 7px;
}

.tries-row {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
  max-width: 220px;
  align-items: center;
}

.try-dot {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #2ea043;
  box-shadow: 0 0 6px rgba(46,160,67,0.7);
  transition: background 0.3s, box-shadow 0.3s;
  flex-shrink: 0;
}

.try-dot--used { background: #3a1f22; box-shadow: 0 0 4px rgba(248,81,73,0.25); }
.tries-overflow { font-size: 13px; color: #8b949e; }

/* Time track */
.time-track {
  height: 6px;
  background: #21262d;
  border-radius: 3px;
  overflow: hidden;
}

.time-fill {
  height: 100%;
  background: #2ea043;
  border-radius: 3px;
  transition: width 0.1s linear, background 0.3s;
}

.time-fill--warn { background: #f85149; }

/* Speed guide */
.speed-section { display: flex; flex-direction: column; gap: 10px; }

.speed-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.speed-side-label { font-size: 12px; font-weight: 500; letter-spacing: 0.3px; color: #8b949e; }
.speed-center-label { font-size: 12px; font-weight: 600; letter-spacing: 0.3px; color: #58a6ff; }

.speed-bar {
  position: relative;
  height: 44px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 22px;
  overflow: hidden;
}

.speed-zone {
  position: absolute;
  top: 0;
  height: 100%;
  background: linear-gradient(90deg, rgba(46,160,67,0.15), rgba(46,160,67,0.55), rgba(46,160,67,0.15));
  border-left: 2px solid #2ea043;
  border-right: 2px solid #2ea043;
  box-shadow: 0 0 16px rgba(46,160,67,0.35) inset;
  transition: left 0.4s ease, width 0.4s ease;
}

.speed-needle {
  position: absolute;
  top: 6px;
  bottom: 6px;
  width: 4px;
  background: #58a6ff;
  transform: translateX(-50%);
  border-radius: 2px;
  box-shadow: 0 0 10px #58a6ff;
  transition: left 0.15s ease;
}

.speed-needle--fail { background: #f85149; box-shadow: 0 0 10px #f85149; }

/* Feedback */
.feedback-area {
  min-height: 108px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.instruction { font-size: 17px; color: #8b949e; text-align: center; line-height: 1.5; }
.instruction__arrow { margin-right: 10px; color: #58a6ff; }

.result-banner {
  width: 100%;
  padding: 18px 22px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  animation: banner-in 0.2s ease;
}

@keyframes banner-in {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

.result-banner--success { background: rgba(46,160,67,0.15); border: 1px solid #2ea043; }
.result-banner--fail    { background: rgba(248,81,73,0.1); border: 1px solid rgba(248,81,73,0.45); }

.result-banner__icon { font-size: 32px; font-weight: 900; flex-shrink: 0; }
.result-banner--success .result-banner__icon { color: #2ea043; }
.result-banner--fail   .result-banner__icon { color: #f85149; }

.result-banner__body { display: flex; flex-direction: column; gap: 4px; }

.result-banner__text { font-size: 24px; font-weight: 800; letter-spacing: 0; }
.result-banner--success .result-banner__text { color: #2ea043; }
.result-banner--fail   .result-banner__text { color: #f85149; }

.result-banner__sub { font-size: 15px; color: #8b949e; }

@media (max-width: 520px) {
  .panel { padding: 28px 20px; gap: 22px; border-radius: 16px; }
  .status-block__value { font-size: 28px; }
  .status-block__value--timer { font-size: 32px; }
  .status-block__label { font-size: 11px; }
  .speed-bar { height: 36px; }
  .instruction { font-size: 15px; }
  .result-banner__text { font-size: 20px; }
  .result-banner__icon { font-size: 26px; }
}
</style>
