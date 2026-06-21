<script setup>
import { useSettingsStore } from "@stores/settings";
import { formatNumber } from "@utils/formatNumber";
import Check from "@icons/Check.vue";
import Gemstone from "@icons/Gemstone.vue";

const props = defineProps({
  id: { type: Number, required: true },
  name: { type: String, required: true },
  skin: { type: Boolean, default: false },
  active: { type: Boolean, default: false },
  price: { type: Number, default: 0 },
});

const settings = useSettingsStore();

const select = (id) => {
  if (props.skin) {
    settings.skin_selected = id;
    settings.selectSkin();
  } else {
    settings.store_selected = id;
    settings.selectStore();
  }
};
</script>

<template>
  <div
    :class="[
      'flex items-center justify-between gap-2 overflow-hidden rounded px-6 h-14 min-h-14 max-h-14 transition-colors',
      (skin ? id === settings.skin_selected : id === settings.store_selected)
        ? settings.grayscale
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
          id === settings.skin_selected
            ? settings.grayscale
              ? 'text-black/30'
              : 'text-white'
            : settings.grayscale
              ? 'text-white/30'
              : 'text-main',
        ]"
      />
    </template>
    <div v-else class="flex items-center gap-2">
      <Gemstone
        :class="[
          'w-4 h-4 transition-colors',
          id === settings.store_selected
            ? settings.grayscale
              ? 'text-black/30'
              : 'text-white'
            : settings.grayscale
              ? 'text-white/30'
              : 'text-main',
        ]"
      />
      <span class="font-bold">{{ formatNumber(price) }}</span>
    </div>
  </div>
</template>
