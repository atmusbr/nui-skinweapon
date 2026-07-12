<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { vMaska } from "maska/vue";

import { notify } from "@stores/notifications";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";

import fetchNui from "@utils/fetchNui";
import { formatNumber as money } from "@utils/formatNumber";
import registerTheme from "@utils/registerTheme";

import Item from "@components/Item.vue";
import Status from "@components/Status.vue";
import Dialog from "@components/Dialog.vue";
import Toasts from "@components/Toasts.vue";

import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";

import Scribble from "@icons/Scribble.vue";
import Gemstone from "@icons/Gemstone.vue";
import Damage from "@icons/Damage.vue";
import ShotDistance from "@icons/ShotDistance.vue";
import Mobility from "@icons/Mobility.vue";
import Capacity from "@icons/Capacity.vue";
import Gift from "@icons/Gift.vue";
import Dollar from "@icons/Dollar.vue";
import Empty from "./components/Empty.vue";

const store = useSettingsStore();

const passport = ref("");
const buyShow = ref(false);
const giftShow = ref(false);
const requesting = ref(false);

const sortedSkins = computed(() =>
  [...store.skins].sort((a, b) => b.id - a.id),
);

const sortedStore = computed(() =>
  [...store.storeActive].sort((a, b) => b.id - a.id),
);

const openBuy = (value) => {
  if (store.store_selected) buyShow.value = value;
};

const openGift = (value) => {
  if (store.skin_selected) {
    if (value) passport.value = "";
    giftShow.value = value;
  }
};

const changePage = (page) => {
  if (store.page !== page) {
    store.page = page;
    store.openPage(page);
  }
};

const confirmBuy = () => {
  if (requesting.value) return;

  if (store.gemstone < store.storeSelected.price) {
    notify({
      type: "amarelo",
      title: "Atenção",
      text: "Diamantes insuficientes.",
    })
    openBuy(false);
    return;
  }

  requesting.value = true;
  fetchNui("Buy", { Skin: store.store_selected })
    .then((res) => {
      if (!res) return;
      store.gemstone -= store.storeSelected.price;
    })
    .finally(() => {
      requesting.value = false;
      openBuy(false);
    });
};

const confirmGift = () => {
  if (requesting.value || !store.skin_selected || !passport.value || passport.value <= 0) return;

  requesting.value = true;
  fetchNui("Transfer", { Skin: store.skin_selected, Passport: passport.value })
    .then((res) => {
      if (!res) return;

      passport.value = "";
    })
    .finally(() => {
      requesting.value = false;
      openGift(false);
    });
};

let startX = 0;
let startY = 0;
const mouseup = () => {
  store.is_pressing = false;
};

const mousemove = (e) => {
  if (store.is_pressing) {
    store.x = startX - e.pageX;
    store.y = startY - e.pageY;
    store.mouseMovement();
  }
};

const mousedown = (e) => {
  if (
    ("Skins" == store.page && !store.skin_selected) ||
    ("Store" == store.page && !store.store_selected)
  )
    return;
  startX = e.pageX;
  startY = e.pageY;
  store.is_pressing = true;
};

useNuiEvent("Notify", (e) => {
  const { Title, Message, Type } = e;
  notify({ type: Type, title: Title, text: Message });
});

useNuiEvent("Open",() => {
  store.display = true;
  store.skin_selected = null;
  store.store_selected = null;
  store.page = "Skins";
})

useNuiEvent("Hide",() => {
  store.close();
})

useNuiEvent("Gemstone",(payload) => {
  store.gemstone = payload;
})

useNuiEvent("Skins",(payload) => {
  store.skins = payload;
  if (store.skins.length > 0)
    store.skin_selected = payload[0].id;
})

useNuiEvent("Store",(payload) => {
  store.store = payload;
  if (store.storeActive.length > 0)
    store.store_selected = store.storeActive[0].id;
})

useKeyboard("Escape",() => {
  if (store.display) store.close();
})

onMounted(() => {
  window.addEventListener("mouseup", mouseup);
  window.addEventListener("mousemove", mousemove);

  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      grayscaleCheck: true,
      hover: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    currency: { variable: "currency", default: "$" },
  });
});

onUnmounted(() => {
  window.removeEventListener("mouseup", mouseup);
  window.removeEventListener("mousemove", mousemove);
});
</script>

<template>
    <div class="size-full flex items-center justify-between p-16">
      <Transition name="fade">
        <div
          v-if="store.display"
          class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
        >
          <div class="opacity-50">
            <Scribble
              :class="[
                'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
                theme.grayscale ? 'text-white' : 'text-main',
              ]"
            />
            <div
              :class="[
                'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
                theme.grayscale
                  ? 'bg-shadow-circle-grayscale'
                  : 'bg-shadow-circle',
              ]"
            ></div>
            <Scribble
              :class="[
                'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
                theme.grayscale ? 'text-white opacity-50' : 'text-main',
              ]"
            />
            <div
              :class="[
                'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
                theme.grayscale
                  ? 'bg-shadow-circle-grayscale'
                  : 'bg-shadow-circle',
              ]"
            ></div>
            <Scribble
              :class="[
                'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
                theme.grayscale ? 'text-white' : 'text-main',
              ]"
            />
            <div
              :class="[
                'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
                theme.grayscale
                  ? 'bg-shadow-circle-grayscale'
                  : 'bg-shadow-circle',
              ]"
            ></div>
            <Scribble
              :class="[
                'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
                theme.grayscale ? 'text-white opacity-50' : 'text-main',
              ]"
            />
            <div
              :class="[
                'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
                theme.grayscale
                  ? 'bg-shadow-circle-grayscale'
                  : 'bg-shadow-circle',
              ]"
            ></div>
          </div>
        </div>
      </Transition>

      <Transition name="fade-left">
        <div
          v-if="store.display"
          class="relative w-96 h-full flex flex-col items-stretch gap-8">
          <h1 class="font-extrabold text-4xl">LOJA DE SKINS</h1>
          <div class="flex-1 flex flex-col items-stretch gap-2">
            <div class="flex items-stretch w-full h-9 text-sm">
              <button
                :class="[
                  'flex-1 transition-colors rounded-l flex items-center justify-center tracking-widest',
                  'Skins' == store.page
                    ? theme.grayscale
                      ? 'bg-white text-black'
                      : 'bg-main text-mainText'
                    : 'bg-from/40',
                ]"
                @click="changePage('Skins')"
              >
                MINHAS SKINS
              </button>
              <button
                :class="[
                  'flex-1 transition-colors rounded-r flex items-center justify-center tracking-widest',
                  'Store' == store.page
                    ? theme.grayscale
                      ? 'bg-white text-black'
                      : 'bg-main text-mainText'
                    : 'bg-from/40',
                ]"
                @click="changePage('Store')"
              >
                LOJA
              </button>
            </div>
            <div class="flex-1 overflow-hidden relative">
              <Transition name="fade">
                <div
                  v-if="'Skins' == store.page"
                  class="absolute top-0 left-0 w-full h-full overflow-hidden overflow-y-auto scrollbar-hide space-y-2"
                >
                  <Empty
                    v-if="store.skins.length <= 0"
                    text="Você não possui skins."
                  />
                  <template v-else>
                    <Item
                      v-for="skin in sortedSkins"
                      :id="skin.id"
                      :name="skin.name"
                      :active="skin.active"
                      :skin="true"
                      :key="skin.id"
                    />
                  </template>
                </div>
              </Transition>
              <Transition name="fade">
                <div
                  v-if="'Store' == store.page"
                  class="absolute top-0 left-0 w-full h-full overflow-hidden overflow-y-auto scrollbar-hide space-y-2"
                >
                  <Empty
                    v-if="store.store.length <= 0"
                    text="Nenhuma skin para exibir."
                  />
                  <template v-else>
                    <Item
                      v-for="item in sortedStore"
                      :id="item.id"
                      :name="item.name"
                      :active="item.active"
                      :price="item.price"
                      :key="item.id"
                    />
                  </template>
                </div>
              </Transition>
            </div>
          </div>
        </div>
      </Transition>

      <div
        class="flex-1 h-full relative"
        @mousedown="mousedown"
        @mousemove="mousemove"
        @mouseup="mouseup"
      ></div>

      <Transition name="fade-right">
        <div
          v-if="store.display"
          class="relative h-full min-w-96 flex flex-col items-end justify-end gap-8"
        >
        <div class="absolute top-0 right-0 flex items-center gap-3">
          <Gemstone
            :class="[
              'w-6 h-6',
              theme.grayscale ? 'text-white/30' : 'text-main',
            ]"
          />
          <span class="text-xl font-bold">{{ money(store.gemstone) }}</span>
        </div>
          <Transition name="fade-right">
            <div
              v-if="store.skinSelected && 'Skins' == store.page"
              class="absolute bottom-0 right-0 flex flex-col items-end"
            >
              <h1
                class="mb-1 text-right font-extrabold text-2xl whitespace-nowrap"
              >
                {{ store.skinSelected.name }}
              </h1>
              <p
                v-if="store.skinSelected.description"
                class="w-96 mb-4 text-white/50 text-right"
              >
                {{ store.skinSelected.description }}
              </p>
              <div class="w-96 flex flex-col gap-2 mb-8">
                <Status
                  :icon="Damage"
                  title="Dano"
                  :percentage="store.skinSelected.damage"
                />
                <Status
                  :icon="ShotDistance"
                  title="Distância de disparos"
                  :percentage="store.skinSelected.shot_rate"
                />
                <Status
                  :icon="Mobility"
                  title="Mobilidade"
                  :percentage="store.skinSelected.mobility"
                />
                <Status
                  :icon="Capacity"
                  title="Capacidade"
                  :percentage="store.skinSelected.capacity"
                />
              </div>
              <div class="h-10"></div>
              <div class="flex items-center gap-4 mt-4">
                <button
                  class="bg-from/60 transition-colors hover:bg-from/80 rounded py-3 px-10 text-xl tracking-widest font-medium"
                  @click="
                    store.skinSelected.active
                      ? store.unequip()
                      : store.equip()
                  "
                >
                  {{ store.skinSelected.active ? "Desequipar" : "Equipar" }}
                </button>
                <button
                  :class="[
                    'rounded py-3 px-10 text-xl tracking-widest font-medium transition-colors',
                    theme.grayscale
                      ? 'bg-white text-black hover:bg-neutral-300'
                      : 'bg-main text-mainText hover:bg-mainHover',
                  ]"
                  @click="openGift(true)"
                >
                  Presentear
                </button>
              </div>
            </div>
          </Transition>
          <Transition name="fade-right">
            <div
              v-if="store.storeSelected && 'Store' == store.page"
              class="absolute bottom-0 right-0 flex flex-col items-end"
            >
              <h1 class="mb-1 text-right font-extrabold text-2xl">
                {{ store.storeSelected.name }}
              </h1>
              <p
                v-if="store.storeSelected.description"
                class="mb-4 text-white/50 text-right"
              >
                {{ store.storeSelected.description }}
              </p>
              <div class="w-96 flex flex-col gap-2 mb-8">
                <Status
                  :icon="Damage"
                  title="Dano"
                  :percentage="store.storeSelected.damage"
                />
                <Status
                  :icon="ShotDistance"
                  title="Distância de disparos"
                  :percentage="store.storeSelected.shot_rate"
                />
                <Status
                  :icon="Mobility"
                  title="Mobilidade"
                  :percentage="store.storeSelected.mobility"
                />
                <Status
                  :icon="Capacity"
                  title="Capacidade"
                  :percentage="store.storeSelected.capacity"
                />
              </div>
              <div class="flex items-center gap-2 h-10">
                <Gemstone class="w-6 h-6 text-main" />
                <span class="text-3xl font-bold">{{
                  money(store.storeSelected.price)
                }}</span>
              </div>
              <button
                :class="[
                  'mt-4 rounded py-3 px-10 text-xl tracking-widest font-medium transition-colors',
                  theme.grayscale
                    ? 'bg-white text-black hover:bg-neutral-300'
                    : 'bg-main text-mainText hover:bg-mainHover',
                ]"
                @click="openBuy(true)"
              >
                Comprar
              </button>
            </div>
          </Transition>
        </div>
      </Transition>

      <Dialog
        :show="giftShow"
        @close="openGift(false)"
        @confirm="confirmGift"
        :icon="Gift"
        title="Presentear"
        confirm-text="Presentear"
        :loading="requesting"
      >
        <div class="w-full flex flex-col items-center text-center">
          <label for="passport">Insira o passaporte do amigo:</label>
          <input
            id="passport"
            v-maska
            type="text"
            class="mt-2 w-full rounded bg-white/[0.025] border border-white/5 text-center py-2 px-4 placeholder:text-white/30"
            placeholder="1000"
            data-maska="#######################"
            v-model="passport"
          />
        </div>
      </Dialog>

      <Dialog
        :show="buyShow"
        @close="openBuy(false)"
        @confirm="confirmBuy"
        :icon="Dollar"
        title="Comprar"
        confirm-text="Comprar"
        :loading="requesting"
      >
        <div class="w-full flex flex-col items-center text-center">
          <div class="text-white/30">
            Deseja realmente comprar esta skin por
            <Gemstone
              :class="[
                'inline-block w-4 h-4 -mt-1 ml-0.5 mr-1',
                theme.grayscale ? 'text-white/30' : 'text-main',
              ]"
            />
            <span class="font-extrabold text-white">{{
              money(store.storeSelected.price)
            }}</span
            >?
          </div>
        </div>
      </Dialog>

      <Toasts />
    </div>
</template>
