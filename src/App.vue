<script setup lang="ts">
import CardSwipeGame from './components/CardSwipeGame/index.vue'
</script>

<template>
  <div class="app">
    <CardSwipeGame />
  </div>
</template>

<style scoped>
.app {
  width: 100%;
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: radial-gradient(ellipse at 50% 40%, #161b22 0%, #0d1117 70%);
}

@media (max-width: 520px) {
  .app { padding: 12px; }
}
</style>
