<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { vMaska } from "maska/vue";
import { formatNumber as money } from "@utils/formatNumber";
import { useSettingsStore } from "@stores/settings";
import registerTheme from "@utils/registerTheme";
import Item from "@components/Item.vue";
import Status from "@components/Status.vue";
import Dialog from "@components/Dialog.vue";
import Logo from "@icons/Logo.vue";
import Gemstone from "@icons/Gemstone.vue";
import Spinner from "@icons/Spinner.vue";
import Damage from "@icons/Damage.vue";
import ShotDistance from "@icons/ShotDistance.vue";
import Mobility from "@icons/Mobility.vue";
import Capacity from "@icons/Capacity.vue";
import Gift from "@icons/Gift.vue";
import Dollar from "@icons/Dollar.vue";
import Close from "@icons/Close.vue";

const settings = useSettingsStore();

const passport = ref("");
const buyShow = ref(false);
const giftShow = ref(false);

// Cópia antes de ordenar: `.sort()` muta in-place; ordenar o ref do store no
// template re-ordenaria a fonte a cada render. Mesma ordem (id desc), zero visual.
const sortedSkins = computed(() =>
  [...settings.skins].sort((a, b) => b.id - a.id),
);
const sortedStore = computed(() =>
  [...settings.storeActive].sort((a, b) => b.id - a.id),
);

const openBuy = (value) => {
  if (settings.store_selected) buyShow.value = value;
};
const openGift = (value) => {
  if (settings.skin_selected) {
    if (value) passport.value = "";
    giftShow.value = value;
  }
};
const changePage = (page) => {
  if (settings.page !== page) {
    settings.page = page;
    settings.openPage(page);
  }
};
const confirmBuy = () => {
  settings.buy();
  openBuy(false);
};
const confirmGift = () => {
  if (!settings.skin_selected || !passport.value || passport.value <= 0) return;
  settings.transfer(passport.value);
  passport.value = "";
  openGift(false);
};

let startX = 0;
let startY = 0;
const mouseup = () => {
  settings.is_pressing = false;
};
const mousemove = (e) => {
  if (settings.is_pressing) {
    settings.x = startX - e.pageX;
    settings.y = startY - e.pageY;
    settings.mouseMovement();
  }
};
const mousedown = (e) => {
  if (
    ("Skins" == settings.page && !settings.skin_selected) ||
    ("Store" == settings.page && !settings.store_selected)
  )
    return;
  startX = e.pageX;
  startY = e.pageY;
  settings.is_pressing = true;
};

onMounted(() => {
  window.addEventListener("mouseup", mouseup);
  window.addEventListener("mousemove", mousemove);
  registerTheme();
  document.addEventListener("keydown", (e) => {
    if (settings.display && "Escape" === e.key) settings.close();
  });
  window.addEventListener("message", (e) => {
    const message = e.data;
    switch (message.Action) {
      case "Open":
        settings.display = true;
        settings.skin_selected = null;
        settings.store_selected = null;
        settings.page = "Skins";
        break;
      case "Hide":
        settings.close();
        break;
      case "Gemstone":
        settings.gemstone = message.Payload;
        break;
      case "Skins":
        settings.skins = message.Payload;
        if (settings.skins.length > 0)
          settings.skin_selected = message.Payload[0].id;
        break;
      case "Store":
        settings.store = message.Payload;
        if (settings.storeActive.length > 0)
          settings.store_selected = settings.storeActive[0].id;
    }
  });
});
onUnmounted(() => {
  window.removeEventListener("mouseup", mouseup);
  window.removeEventListener("mousemove", mousemove);
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="settings.display"
      :class="[
        'flex items-center justify-between h-full p-16',
        { 'bg-default': settings.shadow },
      ]"
      :style="settings.styles"
    >
      <div
        v-if="settings.shadow"
        class="absolute top-0 left-0 w-full h-full z-0 pointer-events-none opacity-50"
      >
        <Logo
          :class="[
            'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
            settings.grayscale ? 'text-white' : 'text-main',
          ]"
        />
        <div
          :class="[
            'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
            settings.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]"
        ></div>
        <Logo
          :class="[
            'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
            settings.grayscale ? 'text-white opacity-50' : 'text-main',
          ]"
        />
        <div
          :class="[
            'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
            settings.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]"
        ></div>
        <Logo
          :class="[
            'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
            settings.grayscale ? 'text-white' : 'text-main',
          ]"
        />
        <div
          :class="[
            'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
            settings.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]"
        ></div>
        <Logo
          :class="[
            'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
            settings.grayscale ? 'text-white opacity-50' : 'text-main',
          ]"
        />
        <div
          :class="[
            'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
            settings.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]"
        ></div>
      </div>

      <div class="absolute top-16 right-16 flex items-center gap-3">
        <Gemstone
          :class="[
            'w-6 h-6',
            settings.grayscale ? 'text-white/30' : 'text-main',
          ]"
        />
        <span class="text-xl font-bold">{{ money(settings.gemstone) }}</span>
      </div>

      <div class="relative w-96 h-full flex flex-col items-stretch gap-8">
        <h1 class="font-extrabold text-4xl">LOJA DE SKINS</h1>
        <div class="flex-1 flex flex-col items-stretch gap-2">
          <div class="flex items-stretch w-full h-9 text-sm">
            <button
              :class="[
                'flex-1 transition-colors rounded-l flex items-center justify-center tracking-widest',
                'Skins' == settings.page
                  ? settings.grayscale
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
                'Store' == settings.page
                  ? settings.grayscale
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
                v-if="'Skins' == settings.page"
                class="absolute top-0 left-0 w-full h-full overflow-hidden overflow-y-auto scrollbar-hide space-y-2"
              >
                <div
                  v-if="settings.skins.length <= 0"
                  class="w-full h-full flex flex-col items-center justify-center gap-4 text-center text-white/30"
                >
                  <Spinner class="w-5 h-5" />
                  <p>Você não possui skins</p>
                </div>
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
                v-if="'Store' == settings.page"
                class="absolute top-0 left-0 w-full h-full overflow-hidden overflow-y-auto scrollbar-hide space-y-2"
              >
                <div
                  v-if="settings.store.length <= 0"
                  class="w-full h-full flex flex-col items-center justify-center gap-4 text-center text-white/30"
                >
                  <Spinner class="w-5 h-5" />
                  <p>Nenhuma skin para exibir</p>
                </div>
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

      <div
        class="flex-1 h-full relative"
        @mousedown="mousedown"
        @mousemove="mousemove"
        @mouseup="mouseup"
      ></div>

      <div
        class="relative h-full min-w-96 flex flex-col items-end justify-end gap-8"
      >
        <Transition name="fade">
          <div
            v-if="settings.skinSelected && 'Skins' == settings.page"
            class="absolute bottom-0 right-0 flex flex-col items-end"
          >
            <h1
              class="mb-1 text-right font-extrabold text-2xl whitespace-nowrap"
            >
              {{ settings.skinSelected.name }}
            </h1>
            <p
              v-if="settings.skinSelected.description"
              class="w-96 mb-4 text-white/50 text-right"
            >
              {{ settings.skinSelected.description }}
            </p>
            <div class="w-96 flex flex-col gap-2 mb-8">
              <Status
                :icon="Damage"
                title="Dano"
                :percentage="settings.skinSelected.damage"
              />
              <Status
                :icon="ShotDistance"
                title="Distância de disparos"
                :percentage="settings.skinSelected.shot_rate"
              />
              <Status
                :icon="Mobility"
                title="Mobilidade"
                :percentage="settings.skinSelected.mobility"
              />
              <Status
                :icon="Capacity"
                title="Capacidade"
                :percentage="settings.skinSelected.capacity"
              />
            </div>
            <div class="h-10"></div>
            <div class="flex items-center gap-4 mt-4">
              <button
                class="bg-from/60 transition-colors hover:bg-from/80 rounded py-3 px-10 text-xl tracking-widest font-medium"
                @click="
                  settings.skinSelected.active
                    ? settings.unequip()
                    : settings.equip()
                "
              >
                {{ settings.skinSelected.active ? "Desequipar" : "Equipar" }}
              </button>
              <button
                :class="[
                  'rounded py-3 px-10 text-xl tracking-widest font-medium transition-colors',
                  settings.grayscale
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
        <Transition name="fade">
          <div
            v-if="settings.storeSelected && 'Store' == settings.page"
            class="absolute bottom-0 right-0 flex flex-col items-end"
          >
            <h1 class="mb-1 text-right font-extrabold text-2xl">
              {{ settings.storeSelected.name }}
            </h1>
            <p
              v-if="settings.storeSelected.description"
              class="mb-4 text-white/50 text-right"
            >
              {{ settings.storeSelected.description }}
            </p>
            <div class="w-96 flex flex-col gap-2 mb-8">
              <Status
                :icon="Damage"
                title="Dano"
                :percentage="settings.storeSelected.damage"
              />
              <Status
                :icon="ShotDistance"
                title="Distância de disparos"
                :percentage="settings.storeSelected.shot_rate"
              />
              <Status
                :icon="Mobility"
                title="Mobilidade"
                :percentage="settings.storeSelected.mobility"
              />
              <Status
                :icon="Capacity"
                title="Capacidade"
                :percentage="settings.storeSelected.capacity"
              />
            </div>
            <div class="flex items-center gap-2 h-10">
              <Gemstone class="w-6 h-6 text-main" />
              <span class="text-3xl font-bold">{{
                money(settings.storeSelected.price)
              }}</span>
            </div>
            <button
              :class="[
                'mt-4 rounded py-3 px-10 text-xl tracking-widest font-medium transition-colors',
                settings.grayscale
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

      <Dialog :show="giftShow">
        <div
          class="p-5 px-7 flex items-center justify-between rounded bg-white/[0.025] border border-white/5"
        >
          <div class="flex items-center gap-4">
            <Gift
              :class="[
                'w-5 h-5 min-w-max',
                settings.grayscale ? 'text-white/30' : 'text-main',
              ]"
            />
            <p class="font-semibold text-lg">Presentear</p>
          </div>
          <Close
            class="w-5 h-5 text-white/20 min-w-max transition-colors hover:text-white/50 cursor-pointer"
            @click="openGift(false)"
          />
        </div>
        <div class="w-full flex flex-col items-center text-center mt-8">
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
          <button
            :class="[
              'mt-8 rounded py-3 px-16 transition-colors',
              settings.grayscale
                ? 'bg-white text-black hover:bg-neutral-300'
                : 'bg-main text-mainText hover:bg-mainHover',
            ]"
            @click="confirmGift"
          >
            Presentear
          </button>
        </div>
      </Dialog>

      <Dialog :show="buyShow">
        <div
          class="p-5 px-7 flex items-center justify-between rounded bg-white/[0.025] border border-white/5"
        >
          <div class="flex items-center gap-4">
            <Dollar
              :class="[
                'w-5 h-5 min-w-max',
                settings.grayscale ? 'text-white/30' : 'text-main',
              ]"
            />
            <p class="font-semibold text-lg">Comprar</p>
          </div>
          <Close
            class="w-5 h-5 text-white/20 min-w-max transition-colors hover:text-white/50 cursor-pointer"
            @click="openBuy(false)"
          />
        </div>
        <div class="w-full flex flex-col items-center text-center mt-8">
          <div class="text-white/30">
            Deseja realmente comprar esta skin por
            <Gemstone
              :class="[
                'inline-block w-4 h-4 -mt-1 ml-0.5 mr-1',
                settings.grayscale ? 'text-white/30' : 'text-main',
              ]"
            />
            <span class="font-extrabold text-white">{{
              money(settings.storeSelected.price)
            }}</span
            >?
          </div>
          <button
            :class="[
              'mt-8 rounded py-3 px-16 transition-colors',
              settings.grayscale
                ? 'bg-white text-black hover:bg-neutral-300'
                : 'bg-main text-mainText hover:bg-mainHover',
            ]"
            @click="confirmBuy"
          >
            Comprar
          </button>
        </div>
      </Dialog>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
