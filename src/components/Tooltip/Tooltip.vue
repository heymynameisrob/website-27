<script setup lang="ts">
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/vue/tooltip";
import { useAttrs } from "vue";
import styles from "./Tooltip.module.css";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    content: string;
    tag?: "a" | "button";
  }>(),
  { tag: "button" }
);

const attrs = useAttrs();

function triggerAttrs(partProps: Record<string, unknown>) {
  return {
    ...(props.tag === "button" ? { type: "button" } : {}),
    ...partProps,
    ...attrs,
  };
}
</script>

<template>
  <Tooltip>
    <TooltipTrigger>
      <template #render="{ props: triggerProps }">
        <component :is="props.tag" v-bind="triggerAttrs(triggerProps)">
          <slot />
        </component>
      </template>
    </TooltipTrigger>
    <TooltipContent :class="styles.content" :side-offset="4">
      {{ content }}
    </TooltipContent>
  </Tooltip>
</template>
