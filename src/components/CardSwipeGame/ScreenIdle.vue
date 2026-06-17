<script setup lang="ts">
import { computed } from 'vue'

const difficulty  = defineModel<number>('difficulty',  { required: true })
const maxTries    = defineModel<number>('maxTries',    { required: true })
const maxPlayTime = defineModel<number>('maxPlayTime', { required: true })

defineEmits<{ start: [] }>()

const difficultyLabel = computed(() =>
  ['Leicht', 'Normal', 'Schwer', 'Experte', 'Meister'][difficulty.value - 1],
)
</script>

<template>
  <div class="panel">

    <div class="header">
      <span class="badge">Sicherheits-System</span>
    </div>

    <div class="hero">
      <h1 class="title">Karten-Leser</h1>
      <p class="subtitle">
        Schiebe die Karte mit der richtigen Geschwindigkeit durch den Leser.
        Zu schnell oder zu langsam — du schaffst es nicht!
      </p>
    </div>

    <div class="config-box">
      <p class="config-box__heading">Spieloptionen</p>

      <!-- Difficulty -->
      <div class="cfg-row">
        <div class="cfg-row__info">
          <span class="cfg-row__label">Schwierigkeit</span>
          <span class="cfg-row__value">
            {{ difficulty }}/5
            <span class="cfg-row__tag">{{ difficultyLabel }}</span>
          </span>
        </div>
        <div class="difficulty-dots">
          <span
            v-for="n in 5"
            :key="n"
            class="diff-dot"
            :class="{ 'diff-dot--active': n <= difficulty }"
            @click="difficulty = n"
          />
        </div>
        <input v-model.number="difficulty" type="range" min="1" max="5" step="1" class="slider" />
      </div>

      <!-- Max tries -->
      <div class="cfg-row">
        <div class="cfg-row__info">
          <span class="cfg-row__label">Max. Versuche</span>
          <span class="cfg-row__value">{{ maxTries }}</span>
        </div>
        <input v-model.number="maxTries" type="range" min="1" max="20" step="1" class="slider" />
      </div>

      <!-- Play time -->
      <div class="cfg-row">
        <div class="cfg-row__info">
          <span class="cfg-row__label">Max. Spielzeit</span>
          <span class="cfg-row__value">{{ maxPlayTime }}s</span>
        </div>
        <input v-model.number="maxPlayTime" type="range" min="10" max="120" step="5" class="slider" />
      </div>
    </div>

    <button class="btn-start" @click="$emit('start')">Spiel starten</button>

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

.header { display: flex; }

.badge {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: #58a6ff;
  background: rgba(88,166,255,0.1);
  border: 1px solid rgba(88,166,255,0.3);
  border-radius: 20px;
  padding: 5px 14px;
}

.hero { display: flex; flex-direction: column; gap: 10px; }

.title {
  font-size: 36px;
  font-weight: 800;
  letter-spacing: -0.5px;
  color: #e6edf3;
  margin: 0;
  line-height: 1.1;
}

.subtitle {
  font-size: 15px;
  line-height: 1.7;
  color: #8b949e;
}

/* Config box */
.config-box {
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 14px;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.config-box__heading {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: #484f58;
  margin: 0 0 4px;
}

.cfg-row { display: flex; flex-direction: column; gap: 10px; }

.cfg-row__info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cfg-row__label {
  font-size: 15px;
  font-weight: 500;
  color: #8b949e;
}

.cfg-row__value {
  font-size: 20px;
  font-weight: 700;
  color: #e6edf3;
  display: flex;
  align-items: center;
  gap: 8px;
  font-variant-numeric: tabular-nums;
}

.cfg-row__tag {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
  color: #58a6ff;
  background: rgba(88,166,255,0.1);
  border: 1px solid rgba(88,166,255,0.2);
  border-radius: 6px;
  padding: 2px 8px;
}

/* Difficulty dots */
.difficulty-dots { display: flex; gap: 6px; }

.diff-dot {
  width: 28px;
  height: 8px;
  border-radius: 4px;
  background: #21262d;
  cursor: pointer;
  transition: background 0.2s, box-shadow 0.2s;
}

.diff-dot--active { background: #58a6ff; box-shadow: 0 0 8px rgba(88,166,255,0.5); }
.diff-dot:hover:not(.diff-dot--active) { background: #30363d; }

/* Slider */
.slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 5px;
  background: #21262d;
  border-radius: 3px;
  outline: none;
  cursor: pointer;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #58a6ff;
  box-shadow: 0 0 8px rgba(88,166,255,0.6);
  cursor: pointer;
  border: 3px solid #0d1117;
}

.slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #58a6ff;
  cursor: pointer;
  border: 3px solid #0d1117;
  box-shadow: 0 0 8px rgba(88,166,255,0.6);
}

/* Start button */
.btn-start {
  padding: 18px 32px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.3px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  color: #fff;
  background: linear-gradient(135deg, #238636, #2ea043);
  box-shadow: 0 0 24px rgba(46,160,67,0.4);
  transition: transform 0.1s, box-shadow 0.15s;
  width: 100%;
}

.btn-start:hover { transform: translateY(-2px); box-shadow: 0 0 36px rgba(46,160,67,0.65); }
.btn-start:active { transform: translateY(0); }

@media (max-width: 520px) {
  .panel { padding: 24px 18px; gap: 22px; }
  .title { font-size: 28px; }
}
</style>
