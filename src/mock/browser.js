/**
 * Mock de ambiente NUI (FiveM) para rodar a interface no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://<resource>/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  const RESOURCE = "skinweapon";

  // 1) Stub do resource name (usado por fetchNui/registerTheme).
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  // 2) Intercepta as chamadas NUI (https://<resource>/<callback>).
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  const callbacks = {
    Theme: () => getTheme(),
    // Ações: só logam e confirmam (equip/unequip esperam um valor "truthy").
    Page: (b) => (console.log("[mock] Page", b), {}),
    Selected: (b) => (console.log("[mock] Selected", b), {}),
    Mouse: () => ({}),
    Active: (b) => (console.log("[mock] Active (equipar)", b), true),
    Inactive: (b) => (console.log("[mock] Inactive (desequipar)", b), true),
    Buy: async (b) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("[mock] Buy", b);
      return {}
    },
    Transfer: async (b) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("[mock] Transfer", b);
      return {}
    },
    Close: () => (console.log("[mock] Close"), {}),
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:skinweapon|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    if (!handler) console.warn("[mock] callback não mapeado:", method, body);
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers para testar qualquer message pelo console (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  // Skins do jogador e itens da loja de exemplo (shape consumido por App.vue/Item.vue).
  const SKINS = [
    {
      id: 1,
      name: "Pistola Dourada",
      active: true,
      description: "Acabamento em ouro 24k com gravações personalizadas.",
      damage: 72,
      shot_rate: 60,
      mobility: 85,
      capacity: 50,
    },
    {
      id: 2,
      name: "Fuzil Carbono",
      active: false,
      description: "Fibra de carbono leve, alta mobilidade.",
      damage: 88,
      shot_rate: 90,
      mobility: 70,
      capacity: 90,
    },
  ];
  const STORE = [
    {
      id: 1,
      name: "SMG Neon",
      price: 12500,
      hide: false,
      description: "Edição limitada com detalhes em neon.",
      damage: 55,
      shot_rate: 95,
      mobility: 92,
      capacity: 60,
    },
    {
      id: 2,
      name: "Sniper Glacial",
      price: 48000,
      hide: false,
      description: "Pintura gelo com luneta de longo alcance.",
      damage: 99,
      shot_rate: 25,
      mobility: 40,
      capacity: 10,
    },
  ];

  window.nui = {
    send,
    notify: (type, title, text) =>
      send("Notify", { Type: type, Title: title, Message: text }),
    open: () => send("Open"),
    hide: () => send("Hide"),
    gemstone: (n) => send("Gemstone", n),
    skins: (arr) => send("Skins", arr ?? [SKINS]),
    store: (arr) => send("Store", arr ?? [STORE]),
  };

  const seed = () => {
    // Ordem: Open primeiro (zera estado), depois popular saldo/listas.
    send("Open");
    send("Gemstone", 75000);
    send("Skins", SKINS);
    send("Store", STORE);

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.notify('verde', 'Título', 'Mensagem')         // toast verde",
        "  nui.notify('vermelho', 'Erro', 'Algo deu errado') // toast vermelho",
        "  nui.notify('amarelo', 'Aviso', 'Atenção')         // toast amarelo",
        "  nui.open()                                        // abre a NUI",
        "  nui.hide()                                        // fecha",
        "  nui.gemstone(100000)                              // define saldo de gemas",
        "  nui.skins([...])                                  // popula minhas skins (default: exemplo)",
        "  nui.store([...])                                  // popula a loja (default: exemplo)",
        "  nui.send('Acao', { ... })                         // dispara qualquer message",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (App.vue registra os listeners no onMounted).
  setTimeout(seed, 50);
}
