<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

interface Heading {
  depth: number;
  slug: string;
  text: string;
}

const props = defineProps<{
  headings: Heading[];
}>();

const active = ref("");
const open = ref(false);
const activeOffset = 100;

function updateActive() {
  let current = props.headings[0]?.slug ?? "";

  for (const heading of props.headings) {
    const element = document.getElementById(heading.slug);
    if (element && element.getBoundingClientRect().top <= activeOffset) {
      current = heading.slug;
    }
  }

  active.value = current;
}

function closeOnFocusLeave(event: FocusEvent) {
  const currentTarget = event.currentTarget;

  if (
    currentTarget instanceof HTMLElement &&
    event.relatedTarget instanceof Node &&
    currentTarget.contains(event.relatedTarget)
  ) {
    return;
  }

  open.value = false;
}

function navigate(event: MouseEvent, slug: string) {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  event.preventDefault();
  open.value = false;

  const heading = document.getElementById(slug);
  if (!heading) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  heading.scrollIntoView({
    block: "start",
    behavior: reduceMotion ? "instant" : "smooth",
  });
  history.pushState(null, "", `#${encodeURIComponent(slug)}`);
  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
  active.value = slug;
}

function markerWidth(depth: number) {
  return `calc(var(--spacing) * ${Math.max(1, 6 - (depth - 1))})`;
}

function headingIndent(depth: number) {
  return `calc(var(--spacing) * ${Math.max(depth - 1, 0) * 3})`;
}

onMounted(() => {
  window.addEventListener("scroll", updateActive, { passive: true });
  updateActive();
});

onUnmounted(() => {
  window.removeEventListener("scroll", updateActive);
});
</script>

<template>
  <div
    v-if="props.headings.length"
    class="toc"
    @mouseenter="open = true"
    @mouseleave="open = false"
    @focusin="open = true"
    @focusout="closeOnFocusLeave"
    @keydown.esc.stop.prevent="open = false"
  >
    <nav class="trigger" aria-label="Page section markers">
      <a
        v-for="heading in props.headings"
        :key="heading.slug"
        class="marker-link"
        :href="`#${heading.slug}`"
        :aria-label="heading.text"
        :aria-current="active === heading.slug ? 'location' : undefined"
        @click="navigate($event, heading.slug)"
      >
        <span
          :class="['marker', { 'is-active': active === heading.slug }]"
          :style="{ width: markerWidth(heading.depth) }"
        />
      </a>
    </nav>
    <Transition
      enter-active-class="panel-enter-active"
      enter-from-class="panel-enter-from"
      leave-active-class="panel-leave-active"
      leave-to-class="panel-leave-to"
    >
      <div v-if="open" class="panel">
        <nav class="links" aria-label="On this page">
          <a
            v-for="heading in props.headings"
            :key="heading.slug"
            :href="`#${heading.slug}`"
            :aria-current="active === heading.slug ? 'location' : undefined"
            :style="{ paddingInlineStart: headingIndent(heading.depth) }"
            @click="navigate($event, heading.slug)"
          >
            {{ heading.text }}
          </a>
        </nav>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.toc {
  position: fixed;
  inset-inline-end: calc(var(--spacing) * 2);
  top: 50%;
  translate: 0 -50%;
  z-index: 10;
}

.trigger {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0;
  inline-size: calc(var(--spacing) * 12);
  box-sizing: border-box;
  padding-block: calc(var(--spacing) * 1);
  max-block-size: 70vh;
  overflow-y: auto;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
}

.marker-link {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  inline-size: calc(var(--spacing) * 12);
  block-size: calc(var(--spacing) * 4);
  padding-inline: calc(var(--spacing) * 3);
  box-sizing: border-box;
}

.marker-link:focus-visible {
  border-radius: var(--radius-sm);
  outline-offset: -2px;
}

.marker {
  display: block;
  flex-shrink: 0;
  block-size: calc(var(--spacing) * 0.5);
  background: var(--color-bg-4);
}

.marker.is-active {
  block-size: calc(var(--spacing) * 0.5);
  background: var(--color-fg);
}

.panel {
  position: absolute;
  inset-inline-end: 0;
  top: 50%;
  translate: 0 -50%;
  inline-size: 16rem;
  max-block-size: 70vh;
  overflow-y: auto;
  border: 1px solid var(--border-color);
  background-clip: padding-box;
  border-radius: var(--radius-lg);
  background-color: var(--color-bg);
  box-shadow: var(--shadow);
}

.panel-enter-active,
.panel-leave-active {
  transition:
    translate 150ms ease-out,
    opacity 150ms ease-out;
}

.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  translate: calc(var(--spacing) * 2) -50%;
}

.panel-leave-active {
  pointer-events: none;
}

.links {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 2);
  padding: calc(var(--spacing) * 3);
}

.links a {
  border-radius: var(--radius-sm);
  color: var(--color-fg-3);
  font-size: 0.875rem;
  line-height: 1.5;
  text-decoration: none;
  text-underline-offset: 0.2em;
}

.links a:hover {
  color: var(--color-fg-2);
  text-decoration: underline;
}

.links a[aria-current] {
  color: var(--color-fg);
  font-weight: var(--font-weight-medium);
}

@media (max-width: 64rem) {
  .toc {
    display: none;
  }
}
</style>
