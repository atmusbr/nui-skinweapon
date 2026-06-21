import { createApp } from "vue";
import { createPinia } from "pinia";
import "./style.css";
import App from "./App.vue";
import isBrowser from "@utils/isBrowser";

async function bootstrap() {
  // Só em dev e fora do CEF: carrega o mock antes do mount (patch do axios ativo
  // antes do registerTheme/onMounted). Em produção o branch é removido e o mock
  // nem entra no grafo do bundle.
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser");
  }
  createApp(App).use(createPinia()).mount("#app");
}

bootstrap();
