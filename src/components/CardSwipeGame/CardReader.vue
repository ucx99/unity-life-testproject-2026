<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { SwipeResult } from './types'

// Card dimensions (must match CSS)
const CARD_W = 108
const CARD_H = 68
const TRACK_PAD = 16

const props = defineProps<{
  swipeResult: SwipeResult
  resetKey: number
}>()

const emit = defineEmits<{
  swipeComplete: [elapsedMs: number]
}>()

const trackRef = ref<HTMLElement | null>(null)
const cardX = ref(0)
const isDragging = ref(false)

let pointerStartX = 0
let swipeStartTime = 0

const cardMaxX = computed(() => {
  const trackW = trackRef.value?.clientWidth ?? 480
  return trackW - CARD_W - TRACK_PAD * 2
})

const cardProgressPct = computed(() =>
  cardMaxX.value > 0 ? (cardX.value / cardMaxX.value) * 100 : 0,
)

const isSuccess = computed(() => props.swipeResult === 'success')
const isFail    = computed(() => props.swipeResult === 'too_fast' || props.swipeResult === 'too_slow')

const lightLabel = computed(() => {
  if (isSuccess.value) return 'OK'
  if (isFail.value)    return 'ERR'
  return 'RDY'
})

watch(() => props.resetKey, () => {
  cardX.value = 0
  isDragging.value = false
})

// ---------------------------------------------------------------------------
// Pointer events
// ---------------------------------------------------------------------------
function onPointerDown(event: PointerEvent) {
  if (props.swipeResult !== 'none') return
  event.preventDefault()
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  isDragging.value = true
  pointerStartX = event.clientX - cardX.value
  swipeStartTime = Date.now()
}

function onPointerMove(event: PointerEvent) {
  if (!isDragging.value) return
  const newX = event.clientX - pointerStartX
  cardX.value = Math.max(0, Math.min(newX, cardMaxX.value))
  if (cardX.value >= cardMaxX.value) completeSwipe()
}

function onPointerUp() {
  if (!isDragging.value) return
  isDragging.value = false
  if (cardX.value < cardMaxX.value - 4) cardX.value = 0
}

function completeSwipe() {
  if (!isDragging.value) return
  isDragging.value = false
  emit('swipeComplete', Date.now() - swipeStartTime)
}

// Expose for TypeScript — keeps CARD_H accessible to scoped styles via CSS var
const _ = CARD_H
</script>

<template>
  <div class="reader">

    <!-- Track / slot -->
    <div class="track" ref="trackRef">
      <!-- Guide rails -->
      <div class="track__rail track__rail--top" />
      <div class="track__rail track__rail--bottom" />

      <!-- Draggable keycard -->
      <div
        class="card"
        :class="{
          'card--dragging': isDragging,
          'card--success': isSuccess,
          'card--fail': isFail,
        }"
        :style="{ transform: `translateX(${cardX}px)` }"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
      >
        <!-- Left: photo placeholder -->
        <div class="card__photo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="8" r="4" fill="currentColor" opacity=".5"/>
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity=".4"/>
          </svg>
        </div>

        <!-- Center: text lines -->
        <div class="card__body">
          <div class="card__line card__line--name" />
          <div class="card__line card__line--id" />
          <div class="card__line card__line--dept" />
        </div>

        <!-- Right: chip -->
        <div class="card__chip">
          <div class="card__chip-contact card__chip-contact--h" />
          <div class="card__chip-contact card__chip-contact--v" />
        </div>
      </div>

      <!-- End sensor -->
      <div
        class="track__sensor"
        :class="{ 'track__sensor--success': isSuccess, 'track__sensor--fail': isFail }"
      />
    </div>

    <!-- Footer: progress bar + status light -->
    <div class="footer">
      <div class="progress-track">
        <div class="progress-fill" :style="{ width: cardProgressPct + '%' }" />
      </div>
      <div class="status-light-wrap">
        <div
          class="status-light"
          :class="{ 'status-light--ok': isSuccess, 'status-light--err': isFail }"
        />
        <span class="status-label">{{ lightLabel }}</span>
      </div>
    </div>

  </div>
</template>

<style scoped>
/* ------------------------------------------------------------------ */
/* Reader container                                                      */
/* ------------------------------------------------------------------ */
.reader {
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ------------------------------------------------------------------ */
/* Track / slot                                                          */
/* ------------------------------------------------------------------ */
.track {
  position: relative;
  height: 96px;
  background: #111620;
  border-radius: 10px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  overflow: visible;
}

/* Subtle horizontal guide rails that the card slides between */
.track__rail {
  position: absolute;
  left: 12px;
  right: 60px;             /* leave room for sensor */
  height: 1px;
  background: linear-gradient(90deg, transparent, #1e2533 30%, #1e2533 70%, transparent);
}

.track__rail--top    { top: calc(50% - 36px); }
.track__rail--bottom { top: calc(50% + 36px); }

/* End sensor — glows based on result */
.track__sensor {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 52px;
  border-radius: 3px;
  background: #1e2533;
  border: 1px solid #30363d;
  transition: background 0.25s, box-shadow 0.25s;
}

.track__sensor--success {
  background: #2ea043;
  border-color: #2ea043;
  box-shadow: 0 0 16px rgba(46, 160, 67, 0.8), 0 0 4px rgba(46, 160, 67, 0.6) inset;
}

.track__sensor--fail {
  background: #f85149;
  border-color: #f85149;
  box-shadow: 0 0 14px rgba(248, 81, 73, 0.8);
  animation: sensor-blink 0.28s ease 3;
}

@keyframes sensor-blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.1; }
}

/* ------------------------------------------------------------------ */
/* Card                                                                  */
/* ------------------------------------------------------------------ */
.card {
  /* Position pinned to left side of track */
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);

  width: 108px;
  height: 68px;
  border-radius: 7px;
  background: linear-gradient(135deg, #1b2f56 0%, #162345 60%, #1a2d55 100%);
  border: 1px solid #2c4278;

  display: grid;
  grid-template-columns: 32px 1fr 30px;
  align-items: center;
  gap: 0;
  padding: 10px 10px 10px 10px;

  cursor: grab;
  user-select: none;
  touch-action: none;
  z-index: 2;

  /* Subtle top sheen */
  box-shadow:
    0 3px 10px rgba(0, 0, 0, 0.6),
    0 1px 0 rgba(255, 255, 255, 0.06) inset;

  transition: box-shadow 0.2s, border-color 0.2s;
}

.card:hover:not(.card--dragging):not(.card--success):not(.card--fail) {
  box-shadow: 0 3px 10px rgba(0,0,0,0.6), 0 0 14px rgba(88,166,255,0.2);
  border-color: #3a5a9a;
}

.card--dragging {
  cursor: grabbing;
  border-color: #58a6ff;
  box-shadow: 0 6px 20px rgba(0,0,0,0.7), 0 0 24px rgba(88,166,255,0.45);
}

.card--success {
  background: linear-gradient(135deg, #1a3d26, #163020, #1e4d2e);
  border-color: #2ea043;
  box-shadow: 0 0 28px rgba(46, 160, 67, 0.7);
  animation: card-win 0.45s ease;
}

.card--fail {
  background: linear-gradient(135deg, #3d1f22, #2e1417, #4e1c20);
  border-color: #f85149;
  box-shadow: 0 0 20px rgba(248, 81, 73, 0.5);
  animation: card-shake 0.42s ease;
}

@keyframes card-win {
  0%   { transform: translateY(-50%) scale(1); }
  35%  { transform: translateY(-50%) scale(1.08); }
  100% { transform: translateY(-50%) scale(1); }
}

@keyframes card-shake {
  0%   { margin-left: 0; }
  18%  { margin-left: -7px; }
  36%  { margin-left: 7px; }
  54%  { margin-left: -5px; }
  72%  { margin-left: 5px; }
  100% { margin-left: 0; }
}

/* ------------------------------------------------------------------ */
/* Card internals                                                        */
/* ------------------------------------------------------------------ */

/* Photo / avatar placeholder */
.card__photo {
  width: 28px;
  height: 34px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.3);
  flex-shrink: 0;
}

/* Text lines */
.card__body {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 0 8px;
}

.card__line {
  height: 3px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.18);
}

.card__line--name { width: 100%; }
.card__line--id   { width: 65%; opacity: 0.7; }
.card__line--dept { width: 80%; opacity: 0.5; }

/* Chip */
.card__chip {
  width: 22px;
  height: 17px;
  background: linear-gradient(145deg, #d4a832, #b8891e, #e0b43c);
  border-radius: 3px;
  position: relative;
  flex-shrink: 0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.4);
}

/* Contact pad lines on the chip */
.card__chip-contact {
  position: absolute;
  background: rgba(0, 0, 0, 0.25);
  border-radius: 1px;
}

.card__chip-contact--h {
  left: 3px; right: 3px;
  height: 1px;
  top: 50%;
  transform: translateY(-50%);
}

.card__chip-contact--v {
  top: 3px; bottom: 3px;
  width: 1px;
  left: 50%;
  transform: translateX(-50%);
}

/* ------------------------------------------------------------------ */
/* Footer                                                               */
/* ------------------------------------------------------------------ */
.footer {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-track {
  flex: 1;
  height: 4px;
  background: #1c2128;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #1f6feb, #58a6ff);
  border-radius: 2px;
  transition: width 0.05s linear;
}

.status-light-wrap {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
}

.status-light {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #1c2128;
  border: 1px solid #30363d;
  transition: background 0.2s, box-shadow 0.2s;
}

.status-light--ok  { background: #2ea043; box-shadow: 0 0 10px rgba(46,160,67,0.9); }
.status-light--err { background: #f85149; box-shadow: 0 0 10px rgba(248,81,73,0.9); animation: light-blink 0.28s ease 3; }

@keyframes light-blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.1; }
}

.status-label {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: #6e7681;
}
</style>
