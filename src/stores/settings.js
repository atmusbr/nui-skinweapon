import { defineStore } from "pinia";
import fetchNui from "@utils/fetchNui";

/** Estado da loja de skins de armas (skins do jogador, loja, seleção, tema). */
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
    grayscale: false,
    shadow: true,
    theme: {
      main: "88 101 242",
      mainText: "255 255 255",
      mainHover: "70 80 193",
      from: "2 3 18",
      to: "3 5 31",
    },
  }),
  getters: {
    /** Achata `theme` em variáveis CSS (`--main`, `--mainHover`…). */
    styles() {
      const flatten = (obj, prefix = "") => {
        const out = {};
        for (const key in obj) {
          if (!obj.hasOwnProperty(key)) continue;
          const name = prefix ? `${prefix}-${key}` : `--${key}`;
          if ("object" === typeof obj[key])
            Object.assign(out, flatten(obj[key], name));
          else out[name] = obj[key];
        }
        return out;
      };
      return flatten(this.theme);
    },
    /** Skin do jogador atualmente selecionada (ou null). */
    skinSelected() {
      const i = this.skins.findIndex((s) => s.id === this.skin_selected);
      return this.skins[i] ? this.skins[i] : null;
    },
    /** Item da loja atualmente selecionado (ou null). */
    storeSelected() {
      const i = this.store.findIndex((s) => s.id === this.store_selected);
      return this.store[i] ? this.store[i] : null;
    },
    /** Itens da loja visíveis (não ocultos). */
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
    transfer(passport) {
      fetchNui("Transfer", { Skin: this.skin_selected, Passport: passport });
    },
    buy() {
      fetchNui("Buy", { Skin: this.store_selected });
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
