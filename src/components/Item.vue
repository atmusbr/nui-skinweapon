<script setup>
import { useSettingsStore } from "@stores/settings";
import { formatNumber } from "@utils/formatNumber";
import Check from "@icons/Check.vue";
import Gemstone from "@icons/Gemstone.vue";
import { theme } from "@/stores/theme";

const props = defineProps({
  id: { type: Number, required: true },
  name: { type: String, required: true },
  skin: { type: Boolean, default: false },
  active: { type: Boolean, default: false },
  price: { type: Number, default: 0 },
});

const store = useSettingsStore();

const select = (id) => {
  if (props.skin) {
    store.skin_selected = id;
    store.selectSkin();
  } else {
    store.store_selected = id;
    store.selectStore();
  }
};
</script>

<template>
  <div
    :class="[
      'flex items-center justify-between gap-2 overflow-hidden rounded px-6 h-14 min-h-14 max-h-14 transition-colors',
      (skin ? id === store.skin_selected : id === store.store_selected)
        ? theme.grayscale
          ? 'bg-white text-black'
          : 'bg-main text-mainText'
        : 'bg-from/40 text-white/50 hover:bg-from/70 cursor-pointer',
    ]"
    @click="select(id)"
  >
    <p class="truncate">{{ name }}</p>
    <template v-if="skin">
      <Check
        v-if="active"
        :class="[
          'w-4 h-4 transition-colors',
          id === store.skin_selected
            ? theme.grayscale
              ? 'text-black/30'
              : 'text-white'
            : theme.grayscale
              ? 'text-white/30'
              : 'text-main',
        ]"
      />
    </template>
    <div v-else class="flex items-center gap-2">
      <Gemstone
        :class="[
          'w-4 h-4 transition-colors',
          id === store.store_selected
            ? theme.grayscale
              ? 'text-black/30'
              : 'text-white'
            : theme.grayscale
              ? 'text-white/30'
              : 'text-main',
        ]"
      />
      <span class="font-bold">{{ formatNumber(price) }}</span>
    </div>
  </div>
</template>
