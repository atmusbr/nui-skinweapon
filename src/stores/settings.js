import { defineStore } from "pinia";
import fetchNui from "@utils/fetchNui";

export const useSettingsStore = defineStore("settings", {
  state: () => ({
    display: false,
    page: "Skins",
    is_pressing: false,
    x: 0,
    y: 0,
    gemstone: 0,
    skin_selected: null,
    skins: [],
    store_selected: null,
    store: [],
  }),
  getters: {
    skinSelected() {
      const i = this.skins.findIndex((s) => s.id === this.skin_selected);
      return this.skins[i] ? this.skins[i] : null;
    },
    storeSelected() {
      const i = this.store.findIndex((s) => s.id === this.store_selected);
      return this.store[i] ? this.store[i] : null;
    },
    storeActive() {
      return this.store.filter((s) => !s.hide);
    },
  },
  actions: {
    adjustPercent(value) {
      return value > 100 ? 100 : value < 0 ? 0 : value;
    },
    openPage(page) {
      this.skin_selected = 1;
      this.store_selected = 1;
      fetchNui("Page", { Page: page });
    },
    mouseMovement() {
      fetchNui("Mouse", { X: this.x, Y: this.y });
    },
    selectSkin() {
      fetchNui("Selected", { Skin: this.skin_selected });
    },
    selectStore() {
      fetchNui("Selected", { Skin: this.store_selected });
    },
    async equip() {
      if (await fetchNui("Active", { Skin: this.skin_selected })) {
        const i = this.skins.findIndex((s) => s.id === this.skin_selected);
        if (i > -1) this.skins[i].active = true;
      }
    },
    async unequip() {
      if (await fetchNui("Inactive", { Skin: this.skin_selected })) {
        const i = this.skins.findIndex((s) => s.id === this.skin_selected);
        if (i > -1) this.skins[i].active = false;
      }
    },
    close() {
      fetchNui("Close");
      this.display = false;
      this.skin_selected = null;
      this.store_selected = null;
    },
  },
});
