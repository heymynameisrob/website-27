<script setup lang="ts">
import { ref } from "vue";

const { initialCount = 0 } = defineProps<{ initialCount?: number }>();

const count = ref(initialCount);
</script>

<template>
  <div class="counter">
    <button type="button" aria-label="Decrease count" @click="count--">−</button>
    <output aria-live="polite">{{ count }}</output>
    <button type="button" aria-label="Increase count" @click="count++">+</button>
  </div>
</template>

<style scoped>
.counter {
  display: inline-flex;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem;
  border: 1px solid #e5e5e5;
  border-radius: 0.75rem;
}

button {
  inline-size: 2.5rem;
  block-size: 2.5rem;
  border: 0;
  border-radius: 0.5rem;
  background: #f5f5f5;
  font-size: 1.125rem;
}

button:hover {
  background: #e5e5e5;
}

output {
  min-inline-size: 2rem;
  text-align: center;
  font-size: 1.125rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
</style>
