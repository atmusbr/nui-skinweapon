<script setup>
defineProps({
  show: { type: Boolean, required: true },
});
defineEmits(["close"]);
</script>

<template>
  <Transition name="dialog">
    <div
      v-if="show"
      class="fixed top-0 left-0 w-full h-full flex items-center justify-center p-8 z-[9999] bg-full bg-opacity-80"
    >
      <Transition name="bounce" appear mode="out-in">
        <div
          v-if="show"
          class="bg-from/80 p-7 rounded shadow-sm flex flex-col w-[35rem]"
        >
          <slot />
        </div>
      </Transition>
    </div>
  </Transition>
</template>

<style scoped>
.bounce-enter-active {
  animation: bounce-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
@keyframes bounce-in {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  50% {
    opacity: 1;
    transform: scale(1.05);
  }
  70% {
    transform: scale(0.9);
  }
  to {
    transform: scale(1);
  }
}
.bounce-leave-active {
  animation: bounce-in 0.3s cubic-bezier(0.4, 0, 0.2, 1) reverse;
}
.dialog-enter-active,
.dialog-leave-active {
  transition-property: all;
  transition-duration: 0.15s;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}
.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}
</style>
