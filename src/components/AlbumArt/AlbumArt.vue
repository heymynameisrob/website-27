<script setup lang="ts">
import { computed } from "vue";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@ui-sdk/vue/hover-card";
import headphones from "../../icons/headphones.svg?raw";
import type { Track } from "../../lib/activity.types";
import { useActivity } from "../../lib/useActivity";

const props = defineProps<{
  initialTrack: Track | null;
}>();

const { data } = useActivity();

const track = computed(() => {
  const activity = data.value;
  if (activity) return activity.latestTrack?.track ?? null;
  return props.initialTrack;
});
const artworkUrl = computed(() => track.value?.artwork ?? "");
const album = computed(() => track.value?.album ?? "");
const artworkLabel = computed(() =>
  album.value ? `Album art for ${album.value}` : "Album art"
);
</script>

<template>
  <HoverCard v-if="artworkUrl" :delay="300" :close-delay="150">
    <HoverCardTrigger>
      <template #render="{ props }">
        <button
          v-bind="props"
          type="button"
          class="artwork-trigger"
          :aria-label="artworkLabel"
        >
          <img
            :src="artworkUrl"
            alt=""
            loading="lazy"
            class="artwork"
          />
        </button>
      </template>
    </HoverCardTrigger>
    <HoverCardContent side="bottom" align="end" :side-offset="10" class="card">
      <div class="sleeve">
        <img :src="artworkUrl" alt="" aria-hidden="true" class="cover" />
        <div class="disc" aria-hidden="true">
          <img :src="artworkUrl" alt="" class="label" />
          <div class="hole" />
        </div>
      </div>
    </HoverCardContent>
  </HoverCard>
  <span v-else class="fallback" aria-hidden="true" v-html="headphones"></span>
</template>

<style scoped>
.artwork-trigger {
  display: block;
  inline-size: 1rem;
  block-size: 1rem;
  padding: 0;
  border: 0;
  border-radius: var(--radius-xs);
  overflow: hidden;
  background: var(--color-bg-2);
  cursor: default;
}

.artwork {
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}

.fallback {
  display: inline-flex;
  color: var(--color-fg-4);
  font-size: 1rem;
  line-height: 1;
}

.card {
  inline-size: 12rem;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  overflow: visible;
  transform-origin: var(--transform-origin);
  transition:
    opacity 150ms ease,
    scale 150ms ease;
}

.card:is([data-starting-style], [data-ending-style]) {
  opacity: 0;
  scale: 0.96;
}

.sleeve {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 1;
}

.cover {
  position: absolute;
  inset: 0;
  z-index: 10;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  border-radius: var(--radius-md);
}

.disc {
  position: absolute;
  inset: 0;
  aspect-ratio: 1;
  inline-size: 100%;
  border-radius: 50%;
  background-color: oklch(20% 0 0);
  background-image: repeating-radial-gradient(
    circle,
    oklch(100% 0 0 / 0.12) 0 1px,
    transparent 1px 10px
  );
  box-shadow:
    inset 0 0 18px oklch(100% 0 0 / 0.08),
    inset 0 0 36px oklch(0% 0 0 / 0.55),
    0 10px 24px oklch(0% 0 0 / 0.25);
  translate: 0;
  rotate: 0deg;
  animation:
    disc-slide 450ms cubic-bezier(0.22, 1, 0.36, 1) forwards,
    disc-spin 3s linear infinite;
}

.label {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  aspect-ratio: 1;
  inline-size: 34%;
  translate: -50% -50%;
  border-radius: 50%;
  object-fit: cover;
}

.hole {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  aspect-ratio: 1;
  inline-size: 5%;
  translate: -50% -50%;
  border-radius: 50%;
  background: var(--color-bg);
}

@keyframes disc-slide {
  to {
    translate: 5rem 0;
  }
}

@keyframes disc-spin {
  to {
    rotate: 360deg;
  }
}
</style>
