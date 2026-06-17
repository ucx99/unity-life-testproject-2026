<script setup lang="ts">
import type { Phase } from './types'

const props = defineProps<{
  phase: Phase   // 'victory' | 'gameover'
  tries: number
  maxTries: number
  timeLeft: number
}>()

defineEmits<{ restart: []; quit: [] }>()
</script>

<template>
  <!-- Victory -->
  <div v-if="phase === 'victory'" class="panel panel--center">
    <button class="btn-back" @click="$emit('quit')">← Zurück zum Start</button>
    <div class="outcome-icon outcome-icon--win">✓</div>
    <h2 class="title">Aufgabe erledigt!</h2>
    <div class="stats-row">
      <div class="stat">
        <span class="stat__label">Versuche</span>
        <span class="stat__value">{{ tries + 1 }}</span>
      </div>
      <div class="stat">
        <span class="stat__label">Restzeit</span>
        <span class="stat__value">{{ timeLeft.toFixed(1) }}s</span>
      </div>
    </div>
    <button class="btn btn--green" @click="$emit('restart')">Nochmal spielen</button>
  </div>

  <!-- Game over -->
  <div v-else class="panel panel--center">
    <button class="btn-back" @click="$emit('quit')">← Zurück zur Konfiguration</button>
    <div class="outcome-icon outcome-icon--lose">✗</div>
    <h2 class="title">Aufgabe fehlgeschlagen</h2>
    <p class="subtitle">
      {{ timeLeft <= 0 ? 'Die Zeit ist abgelaufen!' : 'Zu viele Fehlversuche!' }}
    </p>
    <div class="stats-row">
      <div class="stat">
        <span class="stat__label">Fehlversuche</span>
        <span class="stat__value">{{ tries }}/{{ maxTries }}</span>
      </div>
    </div>
    <button class="btn btn--red" @click="$emit('restart')">Neu starten</button>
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

.panel--center { align-items: center; text-align: center; }

.title {
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -0.5px;
  color: #e6edf3;
  margin: 0;
  line-height: 1.1;
}

.subtitle { font-size: 16px; line-height: 1.7; color: #8b949e; }

.outcome-icon {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 44px;
  font-weight: 900;
}

.outcome-icon--win {
  background: rgba(46,160,67,0.15);
  color: #2ea043;
  border: 2px solid #2ea043;
  animation: glow-win 2s ease-in-out infinite alternate;
}

.outcome-icon--lose {
  background: rgba(248,81,73,0.1);
  color: #f85149;
  border: 2px solid rgba(248,81,73,0.5);
  box-shadow: 0 0 20px rgba(248,81,73,0.25);
}

@keyframes glow-win {
  from { box-shadow: 0 0 20px rgba(46,160,67,0.4); }
  to   { box-shadow: 0 0 44px rgba(46,160,67,0.85); }
}

.stats-row {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 12px;
  padding: 18px 24px;
  min-width: 120px;
}

.stat__label { font-size: 13px; font-weight: 500; letter-spacing: 0.3px; color: #8b949e; }
.stat__value { font-size: 36px; font-weight: 800; color: #e6edf3; font-variant-numeric: tabular-nums; }

.btn {
  padding: 16px 32px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.3px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  color: #fff;
  transition: transform 0.1s, box-shadow 0.15s;
  width: 100%;
  max-width: 340px;
}

.btn--green { background: linear-gradient(135deg, #238636, #2ea043); box-shadow: 0 0 20px rgba(46,160,67,0.4); }
.btn--green:hover { transform: translateY(-2px); box-shadow: 0 0 30px rgba(46,160,67,0.65); }
.btn--red { background: linear-gradient(135deg, #b91c1c, #dc2626); box-shadow: 0 0 20px rgba(220,38,38,0.4); }
.btn--red:hover { transform: translateY(-2px); box-shadow: 0 0 30px rgba(220,38,38,0.65); }
.btn:active { transform: translateY(0); }

.btn-back {
  background: none;
  border: none;
  font-size: 14px;
  font-weight: 500;
  color: #8b949e;
  cursor: pointer;
  padding: 0;
  align-self: flex-start;
  transition: color 0.15s;
}

.btn-back:hover { color: #e6edf3; }

@media (max-width: 520px) {
  .panel { padding: 28px 20px; }
  .title { font-size: 28px; }
  .outcome-icon { width: 80px; height: 80px; font-size: 36px; }
  .stat__value { font-size: 28px; }
}
</style>
