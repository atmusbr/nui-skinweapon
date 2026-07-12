<script setup>
import { theme } from "@/stores/theme";
import { useSettingsStore } from "@stores/settings";

defineProps({
  icon: { required: true },
  title: { type: String, required: true },
  percentage: { type: Number, required: true },
});

const store = useSettingsStore();
</script>

<template>
  <div class="space-y-2 rounded bg-from/40 p-6 w-full">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <component
          :is="icon"
          :class="[
            'w-4 h-4 text-main',
            theme.grayscale ? 'text-white/30' : 'text-main',
          ]"
        />
        <span class="font-semibold">{{ title }}</span>
      </div>
      <p class="font-bold">{{ percentage }}</p>
    </div>
    <div class="bg-white/5 rounded-full h-1.5 w-full">
      <div
        :class="[
          'rounded-full h-full',
          theme.grayscale ? 'bg-white' : 'bg-main',
        ]"
        :style="{ width: store.adjustPercent(percentage) + '%' }"
      ></div>
    </div>
  </div>
</template>
